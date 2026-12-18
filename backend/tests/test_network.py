import csv
import io
import time
from uuid import uuid4

import numpy as np
import pytest
from fastapi.testclient import TestClient

from backend.app.database import Database
from backend.app.detection import Encounters
from backend.app.main import create_app
from backend.app.route_matching import ROOT, ROUTES
from backend.app.simulation import Simulation


@pytest.fixture
def engine(tmp_path):
    db = Database(tmp_path)
    yield Simulation(db)
    db.conn.close()


def test_routes_segments_and_direction(engine):
    route = ROUTES["central"]
    row = engine.manual("pothole")
    assert route.ahead(80, row) == pytest.approx(165)
    assert route.ahead(246, row) > 1000
    assert ROUTES["east"].ahead(80, row) is None
    for mutation in [dict(direction="reverse"), dict(segment="central/999"), dict(status="candidate")]:
        assert route.ahead(80, {**row, **mutation}) is None
    assert route.locate(route.length + 80)["lat"] == pytest.approx(route.locate(80)["lat"])


def test_slowdown_clear_recovery_and_pause(engine):
    engine.manual("speed breaker")
    engine.running = True
    speeds = []
    for _ in range(250):
        engine.tick(.2)
        speeds.append(engine.speed["B"])
        assert engine.speed["C"] == 45 and engine.speed["A"] == 45
    assert min(speeds) == 18 and speeds[-1] == 45
    assert max(abs(a-b) for a,b in zip(speeds,speeds[1:])) <= 1
    assert sum(e["kind"] == "warning" for e in engine.db.events()) == 1
    assert sum(e["kind"] == "cleared" for e in engine.db.events()) == 1
    before = engine.position.copy()
    engine.running = False
    engine.tick(10)
    assert before == engine.position
    engine.manual("road clear")
    assert engine.db.hazards()[0]["status"] == "resolved"


def test_confirmation_expiry_cooldown_rearm_and_persistence(engine):
    enc = Encounters(engine)
    frame = np.zeros((16,16,3), dtype=np.uint8)
    box = [{"type":"pothole","confidence":.83,"xyxy":[1,1,10,10]}]
    def observe(now, present=True):
        return enc.observe(frame, box if present else [], "webcam", "stream", now)
    observe(0)
    observe(.2, False)
    assert engine.db.hazards()[0]["status"] == "expired"
    for t in (1, 1.2, 1.4, 2, 3, 4):
        observe(t)
    rows = engine.db.hazards(True)
    assert len(rows) == 1 and rows[0]["confirmations"] == 3
    assert (engine.db.snapshots / rows[0]["snapshot"]).is_file()
    observe(4.1,False)
    observe(5)
    assert len(engine.db.hazards(True)) == 1
    observe(6,False)
    observe(8.1,False)
    for t in (9,10,11):
        observe(t)
    assert len(engine.db.hazards(True)) == 2
    copy = Database(engine.db.directory)
    assert len(copy.hazards(True)) == 2
    assert len(list(csv.DictReader(io.StringIO(copy.export())))) == 3
    copy.conn.close()


def test_real_api_websocket_and_manual_workflow(tmp_path):
    app = create_app(tmp_path)
    with TestClient(app) as client:
        for _ in range(300):
            model = client.get("/api/model/info").json()
            if model["ready"] or model["error"]:
                break
            time.sleep(.1)
        assert model["ready"], model
        assert model["classes"]["5"] == "Pothole" and model["classes"]["6"] == "Speed-Bump"
        assert client.get("/api/health").json()["database"] == "online"
        image = (ROOT / "data/sample-images/multiple-potholes.jpg").read_bytes()
        data = dict(stream=str(uuid4()), threshold=".35", source="image")
        def detect(content=image):
            return client.post("/api/detect",files={"file":("frame.jpg",content,"image/jpeg")},data=data)
        assert detect(b"invalid").status_code == 422
        result = detect().json()
        assert result["boxes"] and result["latency_ms"] > 0
        speed_bump = (ROOT / "data/sample-images/speedbump.jpg").read_bytes()
        assert any(box["type"] == "speed breaker" for box in detect(speed_bump).json()["boxes"])
        assert client.get("/api/hazards").json() == []
        data["source"] = "video"
        for _ in range(4):
            assert detect().status_code == 200
        hazards = client.get("/api/hazards").json()
        assert len(hazards) == 1 and hazards[0]["status"] == "confirmed" and hazards[0]["source"] == "video"
        assert client.get("/api/snapshots/" + hazards[0]["id"]).headers["content-type"] == "image/jpeg"
        assert client.post("/api/hazards",json={"type":"speed breaker","source":"AI"}).status_code == 422
        row = client.post("/api/hazards",json={"type":"speed breaker"}).json()
        assert row["source"] == "manual" and row["confidence"] is None
        assert client.post("/api/simulation/start").json()["running"]
        with client.websocket_connect("/ws") as first, client.websocket_connect("/ws") as second:
            a,b = first.receive_json(), second.receive_json()
            assert a["running"] and b["running"]
            assert a["hazards"][0]["id"] == b["hazards"][0]["id"] == row["id"]
            assert first.receive_json()["clock"] > a["clock"]
        assert len(client.get("/api/vehicles").json()) == 3
        assert client.get("/api/events").json()
        assert client.put("/api/settings",json={"rate":9}).status_code == 422
        assert client.put("/api/settings",json={"rate":4}).json()["rate"] == 4
        assert not client.post("/api/simulation/pause").json()["running"]
        client.post("/api/hazards",json={"type":"road clear"})
        assert all(h["status"] == "resolved" for h in client.get("/api/hazards").json())
        assert "manual" in client.get("/api/export").text
        assert not client.post("/api/simulation/reset").json()["running"]
        assert client.delete("/api/hazards").json()["cleared"]
        assert not client.get("/api/hazards").json()
        assert not list((tmp_path/"snapshots").glob("*.jpg"))
