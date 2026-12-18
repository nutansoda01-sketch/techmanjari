import json
import os
import subprocess
import sys
import time

from websockets.sync.client import connect

from scripts.serve import ROOT, instance_marker


def test_stop_while_dashboard_connected(tmp_path):
    env = dict(os.environ, ROADSENSE_DATA=str(tmp_path), ROADSENSE_PORT="0")
    process = subprocess.Popen([sys.executable, "scripts/serve.py", "--no-browser"], cwd=ROOT, env=env)
    marker = instance_marker(tmp_path)
    try:
        for _ in range(200):
            if marker.exists() and marker.stat().st_size:
                break
            time.sleep(.05)
        url = json.loads(marker.read_text())["url"]
        for _ in range(150):
            try:
                ws = connect(url.replace("http://", "ws://") + "/ws", open_timeout=1, proxy=None)
                break
            except OSError:
                time.sleep(.1)
        else:
            raise AssertionError("Server did not accept a WebSocket connection")
        with ws:
            assert len(json.loads(ws.recv(timeout=5))["vehicles"]) == 3
            marker.with_suffix(".stop").touch()
            assert process.wait(timeout=20) == 0
        assert not marker.exists()
    finally:
        if process.poll() is None:
            marker.with_suffix(".stop").touch()
            try:
                process.wait(timeout=10)
            except subprocess.TimeoutExpired:
                process.kill()
                process.wait()
