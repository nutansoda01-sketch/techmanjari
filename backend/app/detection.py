import io
import os
import time

import cv2
import numpy as np
from PIL import Image
from scripts.download_model import DIGEST, WEIGHTS, verify

ALLOWED = {"pothole": "pothole", "speed-bump": "speed breaker"}


class Detector:
    def __init__(self):
        self.model = None
        self.names = {}
        self.allowed = {}
        self.device = "cpu"
        self.error = None

    def load(self):
        try:
            verify()
            os.environ.setdefault("PYTORCH_ENABLE_MPS_FALLBACK", "1")
            import torch
            from ultralytics import YOLO
            torch.set_num_threads(min(4, os.cpu_count() or 1))
            self.device = "mps" if torch.backends.mps.is_available() else "cpu"
            model = YOLO(str(WEIGHTS), task="detect")
            self.names = model.names
            self.allowed = {i: ALLOWED[n.lower()] for i, n in self.names.items() if n.lower() in ALLOWED}
            if set(self.allowed.values()) != set(ALLOWED.values()):
                raise ValueError("Checkpoint missing required hazard classes")
            self.model = model
        except Exception as exc:
            self.error = str(exc)

    def info(self):
        return dict(ready=self.model is not None, name="RoadModel YOLOv8m", device=self.device,
                    classes=self.names, enabled=list(self.allowed.values()), error=self.error, sha256=DIGEST)

    def predict(self, payload, threshold):
        with Image.open(io.BytesIO(payload)) as image:
            if image.format not in {"JPEG", "PNG", "WEBP"} or image.width * image.height > 16000000:
                raise ValueError("Use a JPEG, PNG or WebP under 16 megapixels")
            frame = cv2.cvtColor(np.asarray(image.convert("RGB")), cv2.COLOR_RGB2BGR)
        start = time.perf_counter()
        result = self.model.predict(frame, conf=threshold, classes=list(self.allowed),
                                    device=self.device, imgsz=640, verbose=False)[0]
        latency = (time.perf_counter() - start) * 1000
        boxes = [dict(type=self.allowed[int(cls)], confidence=float(conf), xyxy=xyxy)
                 for xyxy, conf, cls in zip(result.boxes.xyxy.cpu().tolist(),
                                             result.boxes.conf.cpu().tolist(), result.boxes.cls.cpu().tolist())]
        return frame, boxes, latency


class Encounters:
    def __init__(self, sim):
        self.sim = sim
        self.tracks = {}
        self.recent = {}

    def forget(self, key):
        row = self.tracks.pop(key)["row"]
        if row["status"] == "candidate":
            row["status"] = "expired"
            self.sim.db.save(row)

    def observe(self, frame, boxes, source, stream, now):
        settings = self.sim.settings
        position = self.sim.location("A")
        changes = []
        for kind in ALLOWED.values():
            key = (stream, kind)
            track = self.tracks.get(key)
            hits = [b for b in boxes if b["type"] == kind]
            if not hits:
                if track:
                    if track["missing"] is None:
                        track["missing"] = now
                    if track["row"]["status"] == "candidate" or now - track["missing"] >= settings.absence:
                        self.forget(key)
                continue
            best = max(hits, key=lambda b: b["confidence"])
            if track and track["missing"] is not None and now - track["missing"] >= settings.absence:
                self.forget(key)
                track = None
            if track is None:
                if now - self.recent.get(key, -1e20) < settings.cooldown:
                    continue
                row = self.sim.db.add(kind, position, source, best["confidence"])
                self.tracks[key] = dict(row=row, missing=None, last=now)
                continue
            track.update(missing=None, last=now)
            row = track["row"]
            if row["status"] != "candidate":
                continue
            row["confirmations"] += 1
            row["confidence"] = best["confidence"]
            if row["confirmations"] >= settings.confirmations:
                row.update({k: v for k, v in position.items() if k != "bearing"})
                name = row["id"] + ".jpg"
                if not cv2.imwrite(str(self.sim.db.snapshots / name), frame):
                    raise OSError("Could not save hazard snapshot")
                row.update(status="confirmed", snapshot=name)
                self.recent[key] = now
                self.sim.db.log("detection", f"AI confirmed {kind}", "A", row["id"])
                changes.append(row["id"])
            self.sim.db.save(row)
        return changes

    def prune(self, now):
        for key, track in list(self.tracks.items()):
            if now - track["last"] > 120:
                self.forget(key)
        self.recent = {k: t for k, t in self.recent.items() if now - t < 120}
