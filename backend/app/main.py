import asyncio
import os
import time
from contextlib import asynccontextmanager, suppress
from pathlib import Path
from typing import Annotated, Literal
from urllib.parse import urlsplit
from uuid import UUID

from fastapi import FastAPI, File, Form, HTTPException, UploadFile, WebSocket, WebSocketDisconnect
from fastapi.responses import FileResponse, Response
from fastapi.staticfiles import StaticFiles
from PIL import UnidentifiedImageError, Image
from starlette.middleware.trustedhost import TrustedHostMiddleware

from .database import Database
from .detection import Detector, Encounters
from .models import ManualEvent, Settings
from .route_matching import GEOJSON, ROOT
from .simulation import Simulation


def create_app(directory=None):
    @asynccontextmanager
    async def lifespan(app):
        state.db = Database(directory or os.getenv("ROADSENSE_DATA", ROOT / "backend"))
        state.sim = Simulation(state.db)
        state.encounters = Encounters(state.sim)
        state.generation = 0
        state.detector = Detector()
        state.inference_lock = asyncio.Lock()
        state.db.log("system", "Vehicle network initialized")
        loader = asyncio.create_task(asyncio.to_thread(state.detector.load))

        async def tick():
            previous = time.monotonic()
            while True:
                await asyncio.sleep(.2)
                now = time.monotonic()
                state.sim.tick(min(now - previous, 1))
                state.encounters.prune(now)
                previous = now
        ticker = asyncio.create_task(tick())
        try:
            yield
        finally:
            ticker.cancel()
            with suppress(asyncio.CancelledError):
                await ticker
            await loader
            state.db.conn.close()

    app = FastAPI(title="RoadSense AI", version="1.0.0", lifespan=lifespan)
    app.add_middleware(TrustedHostMiddleware, allowed_hosts=["localhost", "127.0.0.1", "testserver"])
    state = app.state

    @app.get("/api/health")
    async def health():
        state.db.conn.execute("SELECT 1").fetchone()
        return {"backend": "online", "database": "online", "model": state.detector.info()}

    @app.get("/api/model/info")
    async def info():
        return state.detector.info()

    @app.post("/api/detect", summary="Infer boxes in original pixel coordinates; still images are preview only")
    async def detect(file: Annotated[UploadFile, File()], stream: Annotated[UUID, Form()],
                     source: Annotated[Literal["webcam", "video", "image"], Form()] = "image",
                     threshold: Annotated[float, Form(ge=.01, le=1)] = .35):
        if state.detector.model is None:
            raise HTTPException(503, state.detector.error or "Model loading")
        if state.inference_lock.locked():
            raise HTTPException(429, "Inference in progress")
        async with state.inference_lock:
            payload = await file.read(8 * 1024 * 1024 + 1)
            if len(payload) > 8 * 1024 * 1024:
                raise HTTPException(413, "Frame exceeds 8 MiB")
            generation = state.generation
            try:
                frame, boxes, ms = await asyncio.to_thread(state.detector.predict, payload, threshold)
            except (ValueError, UnidentifiedImageError, OSError, Image.DecompressionBombError) as exc:
                raise HTTPException(422, f"Invalid image: {exc}") from exc
            confirmed = []
            if source != "image" and generation == state.generation:
                confirmed = state.encounters.observe(frame, boxes, source, stream, time.monotonic())
            return dict(width=frame.shape[1], height=frame.shape[0], boxes=boxes,
                        latency_ms=round(ms, 1), confirmed=confirmed)

    @app.get("/api/routes")
    async def routes():
        return GEOJSON

    @app.get("/api/hazards")
    async def hazards():
        return state.db.hazards()

    @app.post("/api/hazards", summary="Register a labeled manual simulation event at Car A")
    async def manual(event: ManualEvent):
        return state.sim.manual(event.type)

    @app.delete("/api/hazards")
    async def clear():
        state.generation += 1
        state.db.clear()
        state.encounters = Encounters(state.sim)
        state.sim.tracked = None
        state.sim.distance = state.sim.eta = None
        state.db.log("system", "Operator cleared hazard database")
        return {"cleared": True}

    @app.get("/api/vehicles")
    async def vehicles():
        return state.sim.vehicles()

    @app.get("/api/events")
    async def events():
        return state.db.events()

    @app.post("/api/simulation/start")
    async def start():
        state.sim.running = True
        state.db.log("system", "Simulation started")
        return {"running": True}

    @app.post("/api/simulation/pause")
    async def pause():
        state.sim.running = False
        state.db.log("system", "Simulation paused")
        return {"running": False}

    @app.post("/api/simulation/reset")
    async def reset():
        state.generation += 1
        for key in list(state.encounters.tracks):
            state.encounters.forget(key)
        state.encounters = Encounters(state.sim)
        state.sim.reset()
        state.db.log("system", "Vehicle positions and clock reset")
        return {"running": False}

    @app.put("/api/settings")
    async def settings(value: Settings):
        state.sim.settings = value
        return value

    @app.get("/api/export")
    async def report():
        return Response(state.db.export(), media_type="text/csv",
                        headers={"Content-Disposition": 'attachment; filename="roadsense-hazards.csv"'})

    @app.get("/api/snapshots/{hazard_id}")
    async def snapshot(hazard_id: UUID):
        path = state.db.snapshots / (hazard_id.hex + ".jpg")
        if not path.is_file():
            raise HTTPException(404, "Snapshot unavailable")
        return FileResponse(path)

    @app.websocket("/ws")
    async def websocket(ws: WebSocket):
        origin = ws.headers.get("origin")
        if origin and urlsplit(origin).hostname not in {"localhost", "127.0.0.1"}:
            await ws.close(code=1008)
            return
        await ws.accept()
        try:
            while True:
                await ws.send_json(dict(running=state.sim.running, clock=state.sim.clock,
                                        vehicles=state.sim.vehicles(), hazards=state.db.hazards(),
                                        events=state.db.events(), settings=state.sim.settings.model_dump(),
                                        model=state.detector.info(), database="online"))
                try:
                    message = await asyncio.wait_for(ws.receive(), timeout=.4)
                    if message["type"] == "websocket.disconnect":
                        break
                except TimeoutError:
                    pass
        except (WebSocketDisconnect, OSError):
            pass

    dist = ROOT / "frontend/dist"
    if dist.is_dir():
        app.mount("/", StaticFiles(directory=dist, html=True), name="dashboard")
    return app


app = create_app()
