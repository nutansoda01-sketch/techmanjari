from .models import Settings
from .route_matching import ROUTES


class Simulation:
    def __init__(self, db):
        self.db = db
        self.settings = Settings()
        self.reset()

    def reset(self):
        self.running = False
        self.clock = 0
        self.position = {"A": 245., "B": 80., "C": 150.}
        self.speed = {key: 45. for key in self.position}
        self.tracked = None
        self.warned_until = {}
        self.distance = None
        self.eta = None

    def location(self, key):
        return ROUTES["east" if key == "C" else "central"].locate(self.position[key])

    def vehicles(self):
        return [dict(id=k, speed=round(self.speed[k], 1), **self.location(k),
                     distance=self.distance if k == "B" else None, eta=self.eta if k == "B" else None,
                     warning=k == "B" and self.tracked is not None) for k in self.position]

    def manual(self, kind):
        if kind == "road clear":
            for row in self.db.hazards(active=True):
                row["status"] = "resolved"
                self.db.save(row)
            self.db.log("manual", "Operator marked road clear", "A")
            return {"status": "resolved"}
        row = self.db.add(kind, self.location("A"), "manual")
        self.db.log("manual", f"Manual {kind} registered", "A", row["id"])
        return row

    def tick(self, elapsed):
        if not self.running:
            return
        dt = elapsed * self.settings.rate
        self.clock += dt
        route = ROUTES["central"]
        for key, crossing in list(self.warned_until.items()):
            if self.position["B"] > crossing:
                del self.warned_until[key]
        ahead = []
        for hazard in self.db.hazards(active=True):
            distance = route.ahead(self.position["B"], hazard)
            if distance is not None:
                ahead.append((distance, hazard))
        distance, hazard = min(ahead, key=lambda pair: pair[0], default=(None, None))
        self.distance = round(distance, 1) if distance is not None else None
        self.eta = round(distance / (self.speed["B"] / 3.6), 1) if distance is not None else None
        target = None
        if hazard and (distance <= self.settings.warning_distance and
                       (self.eta <= self.settings.warning_seconds or self.tracked == hazard["id"])):
            target = hazard["id"]
        if self.tracked != target:
            if self.tracked and (self.tracked not in self.warned_until or
                                 not any(h["id"] == self.tracked for _, h in ahead)):
                self.db.log("cleared", "Road hazard cleared", "B", self.tracked)
            if target and target not in self.warned_until:
                self.db.log("warning", f"{hazard['type'].capitalize()} ahead", "B", target)
                self.warned_until[target] = self.position["B"] + distance
        self.tracked = target
        desired = 18 if target else 45
        change = min(abs(desired - self.speed["B"]), 5 * dt)
        self.speed["B"] += change if desired >= self.speed["B"] else -change
        for k in self.position:
            self.position[k] += self.speed[k] / 3.6 * dt
