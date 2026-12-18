"""Retrieve only the pinned checkpoint requested in the project specification."""
import hashlib
import os
import shutil
import tempfile
import urllib.request
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WEIGHTS = ROOT / "backend/models/best.pt"
REVISION = "42b7be9169496a3d2e2904b047c16d7e0d3ea524"
URL = (f"https://raw.githubusercontent.com/collabdoor/road-anomaly-detection/{REVISION}/"
       "RoadDetectionModel/RoadModel_yolov8m.pt_rounds120_b9/weights/best.pt")
DIGEST = "0ba816b66b588b6e8e8223bc8d02ed3e3c3da2c21abc3542c5a79f462c105551"


def verify(path=WEIGHTS):
    with path.open("rb") as f:
        if hashlib.file_digest(f, "sha256").hexdigest() != DIGEST:
            raise ValueError("Checkpoint SHA-256 mismatch. Run setup to restore verified weights.")
    with zipfile.ZipFile(path) as archive:
        if not any(n.endswith("/data.pkl") for n in archive.namelist()):
            raise ValueError("Missing PyTorch archive data")


def download():
    WEIGHTS.parent.mkdir(parents=True, exist_ok=True)
    if WEIGHTS.exists():
        try:
            verify()
            return
        except ValueError:
            pass
    with tempfile.NamedTemporaryFile(dir=WEIGHTS.parent, delete=False) as tmp:
        path = Path(tmp.name)
    try:
        with urllib.request.urlopen(URL, timeout=120) as response, path.open("wb") as out:
            shutil.copyfileobj(response, out)
        verify(path)
        os.replace(path, WEIGHTS)
    finally:
        path.unlink(missing_ok=True)


if __name__ == "__main__":
    download()
    print("Verified", WEIGHTS, DIGEST)
