# RoadSense AI development memory

## 1. Project Overview

Local exhibition system for actual webcam or uploaded-file inference, encounter confirmation, simulated Bhavnagar coordinates, shared warnings and vehicle speed telemetry. PROJECT_SPEC.md preserves the original requirements verbatim.

## 2. Development Environment

Windows 10, PowerShell, project E:/techmanjari. Installed venv Python 3.12.14, Node 22.12.0, npm 10.9.0, CPU Torch 2.7.1, Ultralytics 8.3.203. Current system Python 3.15 is outside the supported versions. The bundled 3.12 interpreter was used to create .venv. On this machine Node lives under the user's node/node-v22.12.0-win-x64 directory. Only setup or rebuilding needs Node on PATH. All direct dependencies and the npm lockfile are in the repo. macOS launch scripts include Apple Silicon MPS selection and Intel-specific Torch pins.

## 3. Architecture & Technical Decisions

Use the existing workspace root. For exhibitions Uvicorn serves the compiled React console, HTTP API and WebSocket on one loopback socket. One authoritative process per data directory advances a software-only simulation. Single-frame uploads preview detections. Temporal webcam/video confirmation creates map hazards. Distinct manual events have null confidence. The default schematic works offline and street tiles are opt-in. Application code uses AGPL-3.0. Media retains each source license.

## 4. Master Task Checklist
- T01 completed — initialize recovery files, exact specification and local Git.
- T02 completed — pin, download, verify and inspect genuine model and upstream licensing.
- T03 completed — verify SQLite lifecycle, snapshots, history and CSV.
- T04 completed — verify real inference, encounter confirmation and suppression.
- T05 completed — verify route matching, vehicle movement, warnings and speed recovery.
- T06 completed — verify HTTP and WebSocket workflows including manual mode.
- T07 completed — build and check camera, upload and overlay interface.
- T08 completed — build and check live dashboard, map fallback, voice and controls.
- T09 completed — acquire six licensed test scenes and save genuine annotated results.
- T10 completed — install dependencies and verify local setup and launch.
- T11 completed — document architecture, demonstration, troubleshooting and handover.

## 5. Overall Completion Percentage

11 verified tasks / 11 tracked tasks = 100%. The denominator and original acceptance criteria stayed fixed. Eight supplemental/primary scenes plus three additional speed-hump trials yielded eleven licensed images, exceeding the six required scene categories.

## 6. Current Task

Implementation and local exhibition verification complete. Release checkpoint prepared on 2026-12-18.

## 7. Completed Work

Pinned model loading, real image/video/webcam pipeline, capture overlay, source labeling, persistent encounter lifecycle and snapshots, CSV, three-vehicle loop simulation, warning/clear speech dispatch, speed recovery, dashboards and controls, both map modes, setup and lifecycle commands. README.md and EXHIBITION_SCRIPT.md cover setup and the demonstration.

## 8. Remaining Work

No open implementation tasks. Physical webcam optics, audible output from the venue speakers and macOS/MPS execution require the exhibition hardware. The prompt permits a local camera procedure when hardware is unavailable.

## 9. Files Created or Modified

- AGENTS.md, PROJECT_SPEC.md and memory.md support agent handover.
- backend/app/main.py owns API, lifespan and WebSocket state. detection.py loads the verified model and confirms encounters. database.py persists evidence. models.py validates inputs. simulation.py and route_matching.py implement the vehicle network.
- backend/tests/test_network.py covers real inference and simulation. test_launcher.py exercises shutdown with an open client.
- frontend/src/main.tsx, types.ts, style.css and components implement the React console, image controls, map modes, charts, alerts and settings. frontend/package-lock.json locks the build.
- data/routes.geojson, data/sample-images/attribution.json, the eleven photographs and data/results contain recoverable inputs and output evidence.
- scripts/download_model.py, fetch_samples.py and evaluate.py reproduce acquisition and inference. setup.py and serve.py support installation, launch and stop. Shell and PowerShell entry points wrap them.
- README.md, EXHIBITION_SCRIPT.md, LICENSE, .env.example, .gitattributes and .gitignore document and package the exhibition.

## 10. Commands Executed

- git init, git hash-object backend/models/best.pt, Get-FileHash, local git add/commit and release tag.
- Python 3.12 -m venv .venv, project Python -m pip install -r backend/requirements.txt, python -m pip check.
- npm install, npm ci, npm run build (includes tsc --noEmit), Prettier formatting of newly authored frontend sources.
- Project Python scripts/download_model.py, scripts/fetch_samples.py, scripts/evaluate.py and scripts/setup.py.
- Project Python -m pytest -q backend/tests, scripts/serve.py, scripts/serve.py --no-browser and scripts/serve.py --stop.
- Chrome/Playwright isolated browser exercises, API probes, WebSocket clients, occupied-port startup, repeat launch, and bash -n checks for all three shell scripts.

## 11. AI Model Status

Downloaded and validated backend/models/best.pt, 52,022,354 bytes. Model source is collabdoor/road-anomaly-detection at 42b7be9169496a3d2e2904b047c16d7e0d3ea524. Git blob 799e9fba60c74a7e002a59917ec444a6ae121547. SHA-256 0ba816b66b588b6e8e8223bc8d02ed3e3c3da2c21abc3542c5a79f462c105551. Upstream repository license is Apache-2.0. The runtime reported Heavy-Vehicle, Light-Vehicle, Pedestrian, Crack, Crack-Severe, Pothole and Speed-Bump. Enable only class 5 and class 6. At 0.35 the multi-pothole scene returned five boxes (0.685 to 0.906) and Bloomington speedbump.jpg returned a correctly located speed breaker (0.758). Inspect all misses and the painted-bump false classification in data/results/predictions.json.

## 12. Known Bugs and Blockers

No known blocker to the local exhibition workflow. Headless Chrome reported 'Requested device not found' for a physical camera. A file-backed virtual camera tested MediaDevices and genuine backend inference. Recognition varies by photo, camera position and lighting. Temporal confirmation groups boxes by type per stream. Headless voice checks validate utterance dispatch, not speaker output. Vite emitted a chunk-size advisory. The test suite emitted a Starlette/AnyIO deprecation warning. Neither stopped verification.

## 13. Testing Results

- Five pytest tests passed, one third-party deprecation warning (12.06 s). Includes both real hazard classes, two synchronized clients, invalid images, snapshot/CSV/persistence, candidate expiry/rearm, wrong-route/segment/direction rejection, Car B 45 to 18 to 45, Car C 45, all manual operations and clean shutdown with an open WebSocket.
- Production tsc and Vite build passed, dependency check passed, full setup exited 0.
- Chrome verified built-in still preview and box alignment, upload of image and video, real inference through a virtual camera, single encounter while held, state transitions, CSV download, mobile layout without horizontal overflow, street map with 3 vehicle labels and automatic schematic fallback when tile requests failed.
- Hindi warning and clearance dispatched once each to browser speech API. Fullscreen, mute, simulation rate and camera-unavailable feedback checked. Browser workflow recorded zero uncaught page errors.
- Preferred port occupied: selected a free loopback port. Repeated launch reused the running instance. Verified release HTTP, real detection requests and WebSocket on port 8000. Release database contains zero test hazards; tests used isolated databases.
- Verified attribution/source entries and all eleven annotated files, local README links, source specification checksum and shell syntax.

## 14. Next Steps

Open http://127.0.0.1:8000 and follow README.md section Exhibition procedure. Start the simulation, try Test photo, or upload data/sample-images/speedbump.jpg. On the venue laptop test its physical camera and audio before presenting.

## 15. Resume Checkpoint

Release checkpoint is the local tag exhibition-v1. Resolve its exact commit with git rev-parse exhibition-v1 and inspect git status --short. No pending source modifications are intended after this checkpoint. Runtime artifacts, weights, environments, browser test media, captures and SQLite files are intentionally ignored. Previous verified milestone d26ef47.

In Windows PowerShell from the project root run ./.venv/Scripts/python.exe scripts/serve.py to open the app, or use scripts/serve.py --stop to stop. Validate changes with ./.venv/Scripts/python.exe -m pytest -q backend/tests and npm run build from frontend. On macOS use ./setup.sh then ./start.sh. No file or function is awaiting implementation. If physical camera results differ, begin with frontend/src/components/Camera.tsx, the documented camera procedure and backend/app/detection.py.

## 16. Session History
2026-12-18 — first session initialized from the IDE prompt. Entries below extend the sections above.

T01 verified by matching SHA-256 of specification and source. T02/T10 next: inspect weights and install a supported local runtime. System Python 3.15 is too new for pinned Torch. Node absent from PATH.
T02 source pinned to 42b7be9169496a3d2e2904b047c16d7e0d3ea524. Downloaded 52,022,354 bytes; git hash-object matches upstream blob 799e9fba60c74a7e002a59917ec444a6ae121547. SHA-256 pinned in downloader. Repository declares Apache-2.0. Created Python 3.12 venv and began pip / npm installs. Next build authoritative SQLite, encounter and loop-route engine (T03–T06).
Added requirements and package pins, atomic pinned checkpoint downloader and attributed Commons sample acquisition script. Next run downloader, inspect class names and validate six sample images.
npm prefix invocation looked for root package.json; retrying from frontend. Six Commons source entries requested. Static inspection of checkpoint pickle strings confirms Pothole and Speed-Bump labels; runtime inspection pending.
T03–T05 implementation checkpoint: database.py, models.py, route_matching.py, simulation.py, detection.py and data/routes.geojson written. Sample acquisition hit a Wikimedia request error for the sixth image; retrying canonical image URL. Next integrate FastAPI and exercise real inference and route tests.
T06 API written: serialized inference worker, state WebSocket, validated manual events, settings, reset, CRUD, snapshots and CSV. All six licensed sources retrieved with canonical URL retry. Frontend dependencies installed. Next implement dashboard, then integration-test against real checkpoint.
An early evaluate.py attempt during wheel installation returned DLL load failed importing _C. Wait for pip completion and recheck Torch before diagnosing runtime libraries.

T02/T09 verified: pip complete; torch 2.7.1+cpu imports, YOLO loads, six images evaluated at 0.35, all annotations saved to data/results with predictions.json. Multiple-potholes yielded 5 correct-class boxes (0.685–0.906). Painted bump returned one pothole; single pothole, clear road, unpainted bump and shadows returned no boxes. Built-in test photo uses the multi-pothole scene. Model performance limitations must be visible in README. T07/T08 camera and map implemented; next dashboard, tests and launch.
Frontend includes React console, camera/frame loop, still and video uploads, offline schematic, street tiles, fleet telemetry, controls and event history. Next verify tsc/Vite build, backend tests and browser workflow. Previous verified source/model commit b4870ae.

T03–T06 verified: python -m pytest backend/tests -q -> 4 passed (7.27s). Actual detect image/video, invalid inputs, SQLite reopen, candidate expiry, cooldown/rearm, snapshot, CSV, multi-client WS, manual start/pause/reset/clear, route mismatch, 45-to-18-to-45 with Car C at 45. pip check clean. TypeScript/Vite production build passed. Added local launcher and OS setup scripts; next verify clean setup, real browser interface, stop and relaunch. Windows PnP enumeration reported no present Camera/Image device.
Host PowerShell prohibits running .ps1 scripts. Use .venv/Scripts/python.exe scripts/setup.py and scripts/serve.py directly here, with installed Node 22 temporarily added to PATH for setup. No system policy change needed.
Testing two additional public-domain speed-hump photographs (rubber and asphalt) to identify an exhibit scene the model recognizes. Retain genuine outputs and original misses.
Improved street-map vehicle labels/bearings and repeated warning suppression when two nearby hazards exchange priority. Rebuild and rerun regression tests before final verification.

T07 verified in desktop Chrome. Test photo showed five genuine boxes. A file-backed virtual MediaDevices camera held the multi-pothole scene and generated exactly one confirmed webcam record. Image upload stayed preview-only; WebM upload confirmed a video event. Manual workflow, two live routes, warning/recovery, export, mobile width and forced-offline fallback passed with zero uncaught page errors. First browser test harness used an incorrect SVG path count and async predicate; corrected test polling and reran successfully. Two extra public-domain speed-hump trials yielded no enabled boxes. Added visible manual/AI subtotals and distinct schematic hazard shapes. Next verify speech dispatch, online tiles, setup/stop/port conflicts and final docs.
Full scripts/setup.py succeeded with exit 0, pip/npm CI, compiled UI, initialized SQLite and validated model. Added single-instance data-directory locking and non-destructive port selection. Headless Chrome without a virtual device reported Requested device not found. Voice smoke test identified the wrapping Audio label obscured the button accessible name; gave it an explicit name. README and exhibition script drafted. Next rebuild, test voice/fullscreen/map and launch release.
Voice/fullscreen/map browser tests passed after accessible label fix. Genuine Hindi warning and clearance dispatched once each; headless audio not audibly verified. Street view loaded all three labels. Setup exited 0; bash syntax, pip check and repeat pytest passed. Occupied 8071 selected 51209, duplicate launcher reused its URL. Three extra photos yielded a Speed-Bump prediction (~0.76) in the Bloomington photograph. Added all trials and licenses and reran evaluation on eleven scenes. Next inspect box, verify stop and open normal release server.
Shutdown validation uncovered a WebSocket coroutine still waiting after its client disconnected under wsproto; older test process remained in Uvicorn graceful shutdown. Added explicit websocket.disconnect handling and a five-second shutdown bound. Restart and verify a live connected socket closes cleanly, then relaunch the final server.

2026-12-18 18:11 IST - Final validation. Added a subprocess regression for WebSocket shutdown, verified release serving and the two genuine demonstration scenes on port 8000. Local launch and clean-stop tests passed. Updated all recovery sections and exhibition documentation. Tag exhibition-v1 identifies the final verified source tree.

2026-12-24 17:19 IST - Started local server via scripts/serve.py (port 8000, verified /api/health and /api/model/info). Per user request, downloaded upstream model provenance pack from collabdoor/road-anomaly-detection@42b7be91 into gitignored model-reference/: train.ipynb (118 KB), visualize_annotations_data.py, UPSTREAM_README.md, UPSTREAM_LICENSE, training/ metrics and plots (args.yaml, results.csv, results.png, labels, curves, confusion matrices), and test_eval_val3/ metrics/sample batches, plus model-reference/README.md. Confirmed the merged 30,685-image dataset is not hosted in GitHub (no dataset/, no releases, no issues) and the upstream Google Doc returns 401 Unauthorized; documented the four constituent public datasets (RAD, Indian Roads, Humps/Bumps/Potholes, HighRPD) for manual retrieval. Added model-reference/ to .gitignore to keep third-party downloads outside Git.

2026-12-24 17:32 IST - Verified YOLOv8m checkpoint internals directly from backend/models/best.pt (25,860,373 parameters, 23 top-level blocks, depth 0.67 / width 0.75, 640x640x3; best val mAP@0.5 epoch 100 = 0.7345, best mAP@0.5:0.95 epoch 116 = 0.4431 from results.csv). Generated 7-page exhibition PDF report at RoadSense-AI-Project-Report.pdf (1.67 MB) via headless Chrome covering system overview, model provenance & dataset pipeline, YOLOv8m architecture diagram, upstream test-set metrics & plots, local 11-scene evaluation with annotated photos, and exhibition proposal/pitch/judge Q&A guide. Visually inspected all 7 pages; no overflow or clipping.
