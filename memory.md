# RoadSense AI development memory

## 1. Project Overview
Local exhibition dashboard with genuine road-anomaly inference, simulated GPS and shared vehicle warnings. See PROJECT_SPEC.md for all requirements.
## 2. Development Environment
Windows host, PowerShell. Target macOS and Windows localhost.
## 3. Architecture & Technical Decisions
Use the current folder as project root. One authoritative FastAPI simulation, browser camera and presentation, persistent SQLite.
## 4. Master Task Checklist
- T01 completed — initialize recovery files, exact specification and local Git.
- T02 pending — pin, download, verify and inspect genuine model and upstream licensing.
- T03 pending — verify SQLite lifecycle, snapshots, history and CSV.
- T04 pending — verify real inference, encounter confirmation and suppression.
- T05 pending — verify route matching, vehicle movement, warnings and speed recovery.
- T06 pending — verify HTTP and WebSocket workflows including manual mode.
- T07 pending — build and check camera, upload and overlay interface.
- T08 pending — build and check live dashboard, map fallback, voice and controls.
- T09 pending — acquire six licensed test scenes and save genuine annotated results.
- T10 pending — install dependencies and verify local setup and launch.
- T11 pending — document architecture, demonstration, troubleshooting and handover.
## 5. Overall Completion Percentage
1/11 verified (9.1%).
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
