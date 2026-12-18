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
- T03 pending — verify SQLite lifecycle, snapshots, history and CSV.
- T04 pending — verify real inference, encounter confirmation and suppression.
- T05 pending — verify route matching, vehicle movement, warnings and speed recovery.
- T06 pending — verify HTTP and WebSocket workflows including manual mode.
- T07 pending — build and check camera, upload and overlay interface.
- T08 pending — build and check live dashboard, map fallback, voice and controls.
- T09 completed — acquire six licensed test scenes and save genuine annotated results.
- T10 pending — install dependencies and verify local setup and launch.
- T11 pending — document architecture, demonstration, troubleshooting and handover.
## 5. Overall Completion Percentage
3/11 verified (27.3%).
## 6. Current Task
T01 initialize persistent tracking.
## 7. Completed Work
Initial workspace inspected. Only source prompt present.
## 8. Remaining Work
T01–T11 as listed.
## 9. Files Created or Modified
memory.md, AGENTS.md, PROJECT_SPEC.md are recovery documents.
## 10. Commands Executed
Get-ChildItem -Force, rg --files, Get-Content prompt.
## 11. AI Model Status
Pending source inspection.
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
