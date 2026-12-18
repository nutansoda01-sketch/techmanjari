"""Run the real checkpoint on every licensed test photograph."""
import json
import sys
from pathlib import Path
import cv2

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from backend.app.detection import Detector

if __name__ == "__main__":
    model = Detector()
    model.load()
    if not model.model:
        raise SystemExit(model.error)
    out = ROOT / "data/results"
    out.mkdir(exist_ok=True)
    results = {}
    for path in sorted((ROOT / "data/sample-images").glob("*.jpg")):
        frame, boxes, latency = model.predict(path.read_bytes(), 0.35)
        for box in boxes:
            x, y, r, b = map(int, box["xyxy"])
            cv2.rectangle(frame, (x,y), (r,b), (30, 200, 255), 2)
            cv2.putText(frame, f"{box['type']} {box['confidence']:.2f}", (x, max(18, y-5)),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 70, 240), 2)
        if not cv2.imwrite(str(out / path.name), frame):
            raise OSError(path.name)
        results[path.name] = dict(boxes=boxes, latency_ms=round(latency,1))
        print(path.name, [(b["type"], round(b["confidence"], 3)) for b in boxes], flush=True)
    (out / "predictions.json").write_text(json.dumps(dict(model=model.info(), threshold=0.35, images=results), indent=2))

