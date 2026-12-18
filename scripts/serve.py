"""Serve the built console and its API on one loopback socket."""
import argparse
import asyncio
import hashlib
import json
import os
import socket
import sys
import urllib.request
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
os.chdir(ROOT)
RUNTIME = ROOT / ".runtime"


def instance_marker(directory):
    key = hashlib.sha256(os.fsencode(Path(directory).resolve())).hexdigest()[:20]
    return RUNTIME / f"instance-{key}.json"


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


async def serve(open_browser, marker):
    import uvicorn
    from dotenv import load_dotenv
    load_dotenv(ROOT / ".env")
    if not (ROOT / "frontend/dist/index.html").is_file():
        raise SystemExit("Dashboard build missing. Run setup first.")
    RUNTIME.mkdir(exist_ok=True)
    sock = available(int(os.environ.get("ROADSENSE_PORT", 8000)))
    port = sock.getsockname()[1]
    url = f"http://127.0.0.1:{port}"
    marker.with_suffix(".stop").unlink(missing_ok=True)
    marker.write_text(json.dumps(dict(pid=os.getpid(), url=url)))
    server = uvicorn.Server(uvicorn.Config("backend.app.main:app", host="127.0.0.1", port=port,
                                            ws="wsproto", access_log=False, timeout_graceful_shutdown=5))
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
        from dotenv import load_dotenv
        from filelock import FileLock, Timeout
        load_dotenv(ROOT / ".env")
        directory = Path(os.getenv("ROADSENSE_DATA", ROOT / "backend")).resolve()
        RUNTIME.mkdir(exist_ok=True)
        marker = instance_marker(directory)
        try:
            with FileLock(str(marker.with_suffix(".lock")), timeout=0):
                asyncio.run(serve(not args.no_browser, marker))
        except Timeout:
            url = json.loads(marker.read_text())["url"] if marker.exists() else None
            print("RoadSense is already running at", url or "a port being selected")
            if url and not args.no_browser:
                webbrowser.open(url)

