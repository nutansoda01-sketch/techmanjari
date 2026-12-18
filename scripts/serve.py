"""Serve the built console and its API on one loopback socket."""
import argparse
import asyncio
import json
import os
import socket
import sys
import urllib.request
import uuid
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
os.chdir(ROOT)
RUNTIME = ROOT / ".runtime"


def available(start):
    sock = socket.socket()
    try:
        sock.bind(("127.0.0.1", start))
    except OSError:
        sock.close()
        sock = socket.socket()
        sock.bind(("127.0.0.1", 0))
    return sock


def stop():
    for marker in RUNTIME.glob("instance-*.json"):
        info = json.loads(marker.read_text())
        marker.with_suffix(".stop").touch()
        print("Stop requested for", info["url"])


async def serve(open_browser):
    import uvicorn
    from dotenv import load_dotenv
    load_dotenv(ROOT / ".env")
    if not (ROOT / "frontend/dist/index.html").is_file():
        raise SystemExit("Dashboard build missing. Run setup first.")
    RUNTIME.mkdir(exist_ok=True)
    sock = available(int(os.environ.get("ROADSENSE_PORT", 8000)))
    port = sock.getsockname()[1]
    url = f"http://127.0.0.1:{port}"
    marker = RUNTIME / f"instance-{uuid.uuid4().hex}.json"
    marker.write_text(json.dumps(dict(pid=os.getpid(), url=url)))
    server = uvicorn.Server(uvicorn.Config("backend.app.main:app", host="127.0.0.1", port=port,
                                            ws="wsproto", access_log=False))
    async def monitor():
        while not server.started:
            await asyncio.sleep(.1)
        def check():
            with urllib.request.urlopen(url + "/api/health", timeout=5) as res:
                return json.load(res)["database"] == "online"
        if await asyncio.to_thread(check):
            print("RoadSense AI is ready at", url, flush=True)
            if open_browser:
                await asyncio.to_thread(webbrowser.open, url)
        while not marker.with_suffix(".stop").exists():
            await asyncio.sleep(.3)
        server.should_exit = True
    watcher = asyncio.create_task(monitor())
    try:
        await server.serve(sockets=[sock])
    finally:
        watcher.cancel()
        await asyncio.gather(watcher, return_exceptions=True)
        sock.close()
        marker.unlink(missing_ok=True)
        marker.with_suffix(".stop").unlink(missing_ok=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--no-browser", action="store_true")
    parser.add_argument("--stop", action="store_true")
    args = parser.parse_args()
    if args.stop:
        stop()
    else:
        asyncio.run(serve(not args.no_browser))

