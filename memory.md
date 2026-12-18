# RoadSense AI development memory

## 1. Project Overview
Local exhibition dashboard with genuine road-anomaly inference, simulated GPS and shared vehicle warnings. See PROJECT_SPEC.md for all requirements.
## 2. Development Environment
Windows host, PowerShell. Target macOS and Windows localhost.
## 3. Architecture & Technical Decisions
Use the current folder as project root. One authoritative FastAPI simulation, browser camera and presentation, persistent SQLite.
## 4. Master Task Checklist
- T01 completed — initialize recovery files, exact specification and local Git.
- T02 completed — pin, download, verify and inspect genuine model and upstream licensing.
- T03 completed — verify SQLite lifecycle, snapshots, history and CSV.
- T04 completed — verify real inference, encounter confirmation and suppression.
- T05 completed — verify route matching, vehicle movement, warnings and speed recovery.
- T06 completed — verify HTTP and WebSocket workflows including manual mode.
- T07 completed — build and check camera, upload and overlay interface.
- T08 pending — build and check live dashboard, map fallback, voice and controls.
- T09 completed — acquire six licensed test scenes and save genuine annotated results.
- T10 pending — install dependencies and verify local setup and launch.
- T11 pending — document architecture, demonstration, troubleshooting and handover.
## 5. Overall Completion Percentage
8/11 verified (72.7%).
## 6. Current Task
T08/T10 browser and launcher verification, then T11 documentation and handover.
## 7. Completed Work
Initial workspace inspected. Only source prompt present.
## 8. Remaining Work
Complete voice dispatch, launcher lifecycle and final handover checks.
## 9. Files Created or Modified
memory.md, AGENTS.md, PROJECT_SPEC.md are recovery documents.
## 10. Commands Executed
Get-ChildItem -Force, rg --files, Get-Content prompt.
## 11. AI Model Status
Pinned YOLOv8m checkpoint verified and loaded on CPU. IDs 5 and 6 enabled. See data/results/predictions.json for all eight scenes.
## 12. Known Bugs and Blockers
None recorded yet.
## 13. Testing Results
Pending.
## 14. Next Steps
Inspect upstream repository and local Python, Node and Git tooling.
## 15. Resume Checkpoint
Read latest chronological entry below and checklist before resuming.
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
