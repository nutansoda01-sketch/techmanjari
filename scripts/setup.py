"""Install RoadSense into the active project virtual environment."""
import os
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
os.chdir(ROOT)
sys.path.insert(0, str(ROOT))


def run(*args, cwd=ROOT):
    subprocess.run(args, cwd=cwd, check=True)


if __name__ == "__main__":
    if sys.prefix == sys.base_prefix or sys.version_info[:2] not in {(3,11), (3,12)}:
        raise SystemExit("Run setup with a Python 3.11 or 3.12 virtual environment.")
    npm = shutil.which("npm.cmd" if os.name == "nt" else "npm")
    node = shutil.which("node")
    if not node or not npm:
        raise SystemExit("Install Node.js 22 with npm and add it to PATH.")
    run(node, "--version")
    run(sys.executable, "-m", "pip", "install", "-r", "backend/requirements.txt")
    run(npm, "ci", "--no-audit", "--no-fund", cwd=ROOT/"frontend")
    run(npm, "run", "build", cwd=ROOT/"frontend")
    from scripts.download_model import download
    download()
    from backend.app.database import Database
    from backend.app.detection import Detector
    from dotenv import load_dotenv
    load_dotenv(ROOT/".env")
    db = Database(os.getenv("ROADSENSE_DATA", ROOT/"backend"))
    db.conn.close()
    detector = Detector()
    detector.load()
    if detector.error:
        raise SystemExit(detector.error)
    print("Installation verified.", detector.info())

