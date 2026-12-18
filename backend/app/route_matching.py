import json
import math
from bisect import bisect_right
from itertools import accumulate
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
GEOJSON = json.loads((ROOT / "data/routes.geojson").read_text())


class Route:
    def __init__(self, feature):
        self.id = feature["properties"]["id"]
        self.points = feature["geometry"]["coordinates"]
        self.ends = [0.0]
        self.bearings = []
        lengths = []
        for a, b in zip(self.points, self.points[1:]):
            east = (b[0] - a[0]) * 111320 * math.cos(math.radians((a[1] + b[1]) / 2))
            north = (b[1] - a[1]) * 111320
            lengths.append(math.hypot(east, north))
            self.bearings.append(math.degrees(math.atan2(east, north)) % 360)
        self.ends.extend(accumulate(lengths))
        self.length = self.ends[-1]

    def locate(self, distance):
        offset = distance % self.length
        i = bisect_right(self.ends, offset) - 1
        t = (offset - self.ends[i]) / (self.ends[i + 1] - self.ends[i])
        a, b = self.points[i:i + 2]
        return dict(lng=a[0] + t * (b[0] - a[0]), lat=a[1] + t * (b[1] - a[1]),
                    bearing=self.bearings[i], segment=f"{self.id}/{i}", route=self.id,
                    direction="forward", offset=offset)

    def ahead(self, position, hazard):
        if (hazard["status"] != "confirmed" or hazard["route"] != self.id or
                hazard["direction"] != "forward" or
                self.locate(hazard["offset"])["segment"] != hazard["segment"]):
            return None
        return (hazard["offset"] - position) % self.length


ROUTES = {f["properties"]["id"]: Route(f) for f in GEOJSON["features"]}
