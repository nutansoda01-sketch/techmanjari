# RoadSense AI

RoadSense is a local exhibition system for demonstrating how a vehicle can share a road-hazard observation with an approaching vehicle. A browser captures Car A’s camera feed. A pretrained road-anomaly model returns bounding boxes. Once an encounter is confirmed, Car B receives a route-aware warning and gradually slows from 45 to 18 km/h. Car C runs on a separate circuit.

All positions, speeds and vehicle responses are simulated. The two predefined loops are centered on Bhavnagar, Gujarat. Camera images supply visual evidence. Car A’s position in the simulation supplies the coordinates.

## Start on this Windows installation

From the project directory in PowerShell, run the installed environment directly. The launcher opens the dashboard in your default browser. A second launch for the same data directory reports its existing address.

```powershell
.\.venv\Scripts\python.exe scripts/serve.py
```

The preferred URL is [the local dashboard](http://127.0.0.1:8000). If that port is occupied, the launcher selects a free loopback port and prints the address. Use Ctrl+C in the foreground terminal, or run this from another terminal to stop RoadSense instances launched from this checkout.

```powershell
.\.venv\Scripts\python.exe scripts/serve.py --stop
```

## Install from a fresh checkout

Use Python 3.11 or 3.12, Node.js 22 and npm. Setup needs internet access for the packages and 52 MB checkpoint. Allow several GB of free disk space for native dependencies. After setup, the console, samples, inference, database and schematic run offline.

**macOS**

```bash
chmod +x setup.sh start.sh stop.sh
./setup.sh
./start.sh
```

Use `./stop.sh` to stop the service. The detector selects MPS on supported Apple Silicon systems and CPU otherwise. Intel macOS has a separate Torch pin. Windows CPU was the verification platform for this build.

**Windows**

With Python and Node on PATH, use `setup.ps1` or the equivalent commands below. These commands also work when PowerShell script execution is disabled.

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe scripts/setup.py
.\.venv\Scripts\python.exe scripts/serve.py
```

Setup installs backend pins and the frontend lockfile, builds React, verifies the checkpoint digest, initializes SQLite and loads the model. The launcher serves the compiled frontend and API on a single origin. Use `--no-browser` for unattended operation. Optional `.env` values appear in [.env.example](.env.example). Use one backend worker per data directory.

## Architecture

```mermaid
flowchart LR
    Input[Webcam / video / still] --> Browser[React capture and overlay]
    Browser -->|JPEG and threshold| API[FastAPI]
    API -->|one frame at a time| YOLO[YOLOv8m on CPU or MPS]
    YOLO -->|boxes in source pixels| Browser
    YOLO --> Track[Encounter confirmation]
    Track -->|Car A simulated position| DB[(SQLite and snapshots)]
    Manual[Manual controls] -->|operator event| DB
    DB --> Sim[Route matching and simulation clock]
    Sim -->|WebSocket state| Map[Map and vehicle telemetry]
    Sim -->|warning and clearance events| Voice[Browser speech synthesis]
```

The frontend uses TypeScript, Vite, Tailwind CSS, Lucide icons, Recharts and MapLibre GL JS. The backend uses FastAPI, Uvicorn, PyTorch, Ultralytics, OpenCV, Pillow and NumPy. SQLite stores hazard records and vehicle events. The server advances the simulation independently of connected tabs and streams state approximately every 400 ms.

## Detection and confirmation

1. In **Overview**, choose **Test photo** for a genuine still-image prediction. **Image** and **Video** accept local files. **Enable camera** requests camera permission. **Camera settings** selects a device and adjusts confidence.
2. The client scales frames while preserving aspect ratio and waits for each result before submitting the next frame. The overlay uses returned pixel coordinates. The engine panel shows model latency and observed streaming FPS. An uploaded still yields one preview.
3. For video and webcam sources, the first accepted frame creates a candidate. By default, three qualifying observations of the same hazard type confirm the encounter. A missing observation expires an unconfirmed candidate. On confirmation, RoadSense records Car A’s current route position and saves the frame.
4. A continuously visible hazard stays latched. By default, an observed absence of two seconds and a four-second cooldown permit a new encounter. The tracker groups simultaneous boxes of one class into one reported encounter per stream. All accepted boxes remain visible in the overlay. Abandoned stream state is pruned after two minutes.
5. **Controls** adjusts the simulation rate, warning distance, time threshold, required confirmations, disappearance interval and cooldown. Settings apply to the current server session. **Event history** shows source, status, confidence, confirmation count and available snapshots.

## Model and sample results

The project downloads the requested `RoadModel_yolov8m.pt_rounds120_b9/weights/best.pt` from revision `42b7be9169496a3d2e2904b047c16d7e0d3ea524`. Both setup and backend startup verify SHA-256 `0ba816b66b588b6e8e8223bc8d02ed3e3c3da2c21abc3542c5a79f462c105551` and the PyTorch archive structure before deserialization. The upstream repository includes Apache-2.0 terms. The Ultralytics runtime uses AGPL-3.0 licensing for open-source use. This project's original application code uses the included AGPL-3.0 license. Third-party photographs retain their individual licenses. [Model repository](https://github.com/collabdoor/road-anomaly-detection) · [Upstream license](https://github.com/collabdoor/road-anomaly-detection/blob/42b7be9169496a3d2e2904b047c16d7e0d3ea524/LICENSE) · [Ultralytics terms](https://www.ultralytics.com/license) · [Application license](LICENSE)

Runtime class inspection returned seven names in order: `Heavy-Vehicle`, `Light-Vehicle`, `Pedestrian`, `Crack`, `Crack-Severe`, `Pothole`, `Speed-Bump`. Inference enables class 5 and class 6.

| Licensed sample | Observed result at confidence 0.35 |
| --- | --- |
| Multiple potholes | Five pothole boxes, confidence 0.685–0.906 |
| Single pothole | No enabled boxes |
| Painted checkerboard speed bump | One pothole prediction at 0.468, inconsistent with the scene |
| Bloomington speed bump | One speed-breaker box over the raised road surface, confidence 0.758 |
| Unpainted bump, rubber hump, asphalt hump, Dhaka and Road 16 | No enabled boxes on these five images |
| Straight road, road shadows | No enabled boxes on either image |

These eleven exhibition scenes provide spot checks. Use the multi-pothole scene for the first demonstration. For a speed-breaker demonstration, open the Bloomington photo with **Image** or show it to Car A’s camera. The saved annotation shows the box over the raised crossing. [Multi-pothole photograph](data/sample-images/multiple-potholes.jpg) · [Bloomington photograph](data/sample-images/speedbump.jpg) · [Speed-breaker result](data/results/speedbump.jpg)

The image manifest lists the title, photographer, source page, image URL and license for every sample. Evaluation renders boxes and scores onto copies, retaining the corresponding photograph's license. A copy with no boxes records an empty prediction. [Attribution manifest](data/sample-images/attribution.json) · [Annotated frames](data/results) · [Raw predictions](data/results/predictions.json)

## Exhibition procedure

1. Open **Overview**. Check **System online**, **SQLite online** and the inference engine's **Ready** state. The standby road photograph is labeled as a sample.
2. Start the simulation. Enable voice in **Controls**, choose English or Hindi and return to **Overview**. The browser uses installed voices and language support.
3. Click **Enable camera** and allow local camera access. Choose the laptop camera under **Camera settings**. Show the multi-pothole photograph on paper or a second screen. Fill the frame, avoid glare and hold it steady. Check that real confidence boxes appear, then look for one confirmed encounter in history.
4. Watch Car B’s distance, ETA and speed. The algorithm checks confirmed state, route, segment consistency and forward distance along the loop. It warns when both the distance and ETA thresholds are met. Once warned, Car B decelerates gradually. After passing, it accelerates back to 45 km/h. A later lap can create a new warning. Car C stays on its own route.
5. For a repeatable operator demonstration, reset vehicles, select **Simulate pothole** or **Simulate speed breaker**, then start. Manual events carry a manual source and an empty confidence field. **Simulate road clear** resolves active hazards. Reset rewinds vehicles and the clock. Clear database deletes records and local snapshots after confirmation.
6. Use **Event history → Export CSV** to save the records. Use the fullscreen control in the header for projection. The map starts in offline schematic mode. Click **Schematic** to switch to attributed OpenStreetMap tiles when online. If tiles or WebGL fail, the schematic resumes automatically.

See the [90-second presentation script](EXHIBITION_SCRIPT.md).

## Local API

Swagger UI is available at [/docs](http://127.0.0.1:8000/docs) on the launcher's selected port. The default server binds to loopback.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health`, `/api/model/info` | Database readiness and model state, classes, device, digest or load error |
| POST | `/api/detect` | Multipart fields `file`, `stream` UUID, `source` (image, video, webcam) and `threshold` |
| GET / POST / DELETE | `/api/hazards` | History, manual event creation, or clearing the hazard database |
| GET | `/api/routes`, `/api/vehicles`, `/api/events` | Route GeoJSON, current telemetry, latest 80 events |
| POST | `/api/simulation/start`, `/api/simulation/pause`, `/api/simulation/reset` | Clock and vehicle lifecycle |
| PUT | `/api/settings` | Validated simulation and encounter settings |
| GET | `/api/snapshots/{hazard_id}`, `/api/export` | Captured evidence and CSV hazard report |
| WebSocket | `/ws` | Current model, vehicles, settings, hazards, clock and event feed |

A manual POST takes a JSON body such as `{"type":"pothole"}`. Other accepted types are `speed breaker` and `road clear`. The server determines the source, timestamp, coordinates and ID. The detection endpoint returns boxes, dimensions, inference milliseconds and newly confirmed IDs. Invalid frames return 422, an oversized frame returns 413, concurrent inference returns 429, and an unavailable model returns 503. The dashboard keeps manual mode available during model loading or failure.

SQLite records candidate, confirmed, expired and resolved states. Event rows link vehicle warnings and clearance messages to hazard IDs. Production data defaults to `backend/roadsense.sqlite3` and `backend/snapshots/`. Model weights, runtime data and captured photographs are ignored by Git.

## Reproduce verification

Use the project virtual environment in the following commands. On Windows use `.\.venv\Scripts\python.exe` in place of `.venv/bin/python`.

```bash
.venv/bin/python -m pytest -q backend/tests
.venv/bin/python scripts/evaluate.py
(cd frontend && npm run build)
```

The backend tests exercise actual model inference, HTTP validation, two WebSocket clients, SQLite reopen, snapshots and exports, suppression and rearm, manual controls, route direction, segment matching, slowdown and recovery. The browser was separately exercised with a file-backed virtual camera and uploaded WebM. To check a physical webcam, follow step 3 above, remove the picture for the configured absence interval, then reintroduce it. Confirm one record per encounter and that **Stop** releases the camera.

For development, run `.venv/bin/python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000` and `npm run dev` from `frontend/` in a second terminal. Vite proxies API calls and WebSockets to port 8000. Rebuild before starting the exhibition launcher after frontend edits.

## Troubleshooting and limits

| Symptom | Action |
| --- | --- |
| Backend online, model unavailable | Read the error in Vision monitor or model info. Re-run setup for verified weights and compatible packages. |
| Camera denied or missing | Check the browser's localhost camera permission, OS privacy settings and selected device. Close other apps holding the camera. Use the test photo or a video while diagnosing. |
| Few or unexpected boxes | Test the original image directly. Compare it with the saved annotated results. Adjust confidence and account for glare, shadows and photos outside the training distribution. |
| Slower CPU inference | Inspect measured latency and FPS. Requests are serialized. The simulation clock and other tabs continue to update during inference. |
| No warning | Start the clock. Check for a confirmed hazard ahead on Car B's route, then inspect the distance and time thresholds. |
| No speech or missing Hindi voice | Enable voice after a browser interaction. Check the operating system's voices and output device. The warning history also records events. |
| Offline or unavailable map tiles | Use the included schematic and its zoom, pan and recenter controls. The base blocks are illustrative. |
| Address already in use | Use the URL printed by the launcher. Development Vite uses strict port 5173. |

Physical recognition accuracy depends on the scene and camera. The current confirmation rule groups by hazard type within a stream. Future work could evaluate a larger labeled local dataset, track each visible hazard separately and calibrate the model on exhibition-camera images. All vehicle actions remain within the software simulation.
