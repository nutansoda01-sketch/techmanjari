import csv
import io
import sqlite3
import uuid
from datetime import datetime, timezone
from pathlib import Path


def timestamp():
    return datetime.now(timezone.utc).isoformat(timespec="milliseconds")


class Database:
    def __init__(self, directory):
        self.directory = Path(directory)
        self.directory.mkdir(parents=True, exist_ok=True)
        self.snapshots = self.directory / "snapshots"
        self.snapshots.mkdir(exist_ok=True)
        self.conn = sqlite3.connect(self.directory / "roadsense.sqlite3", check_same_thread=False)
        self.conn.row_factory = sqlite3.Row
        self.conn.executescript("""
            PRAGMA journal_mode=WAL;
            CREATE TABLE IF NOT EXISTS hazards (
                id TEXT PRIMARY KEY, type TEXT NOT NULL, lat REAL, lng REAL, route TEXT,
                segment TEXT, direction TEXT, offset REAL, confidence REAL, time TEXT,
                source TEXT, snapshot TEXT, status TEXT, confirmations INTEGER);
            CREATE TABLE IF NOT EXISTS events (
                id INTEGER PRIMARY KEY AUTOINCREMENT, time TEXT, kind TEXT, message TEXT,
                vehicle TEXT, hazard_id TEXT);
            UPDATE hazards SET status='expired' WHERE status='candidate';
        """)

    def hazards(self, active=False):
        where = " WHERE status='confirmed'" if active else ""
        return [dict(r) for r in self.conn.execute("SELECT * FROM hazards" + where + " ORDER BY rowid DESC")]

    def events(self):
        return [dict(r) for r in self.conn.execute("SELECT * FROM events ORDER BY id DESC LIMIT 80")]

    def log(self, kind, message, vehicle=None, hazard_id=None):
        with self.conn:
            self.conn.execute("INSERT INTO events(time,kind,message,vehicle,hazard_id) VALUES(?,?,?,?,?)",
                              (timestamp(), kind, message, vehicle, hazard_id))

    def add(self, kind, position, source, confidence=None):
        row = dict(id=uuid.uuid4().hex, type=kind, confidence=confidence, time=timestamp(),
                   source=source, snapshot=None, status="candidate" if source != "manual" else "confirmed",
                   confirmations=1, **position)
        row.pop("bearing")
        with self.conn:
            self.conn.execute(f"INSERT INTO hazards ({','.join(row)}) VALUES ({','.join('?' for _ in row)})",
                              tuple(row.values()))
        return row

    def save(self, row):
        with self.conn:
            self.conn.execute("""UPDATE hazards SET status=:status, confirmations=:confirmations,
                confidence=:confidence, snapshot=:snapshot, lat=:lat,lng=:lng,segment=:segment,
                offset=:offset WHERE id=:id""", row)

    def clear(self):
        paths = [r["snapshot"] for r in self.hazards() if r["snapshot"]]
        with self.conn:
            self.conn.execute("DELETE FROM hazards")
            self.conn.execute("DELETE FROM events")
        for name in paths:
            (self.snapshots / Path(name).name).unlink(missing_ok=True)

    def export(self):
        rows = self.conn.execute("SELECT * FROM hazards ORDER BY time")
        out = io.StringIO(newline="")
        writer = csv.writer(out)
        writer.writerow([col[0] for col in rows.description])
        writer.writerows(rows)
        return out.getvalue()
