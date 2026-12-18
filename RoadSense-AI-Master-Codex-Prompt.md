# Build a Complete AI Road Hazard Detection & Connected Vehicle Simulation System

Act as a senior full-stack developer, computer vision engineer, AI engineer and UI/UX designer.

Build a fully functional college exhibition project called **RoadSense AI — Intelligent Road Hazard Detection & Connected Vehicle Safety System**.

For the initial build, I am starting with an empty project folder. I do not have any existing code, backend, frontend, database, trained model or datasets. On later sessions, resume the existing project using Section 0 instead of starting from scratch.

Create everything from scratch, using an existing open-source pretrained AI model rather than training a new model.

## 0. Mandatory Persistent Agent Memory & Development Tracking

Before writing any application code, create a file named `memory.md` in the root project directory.

This file must act as the project's persistent memory, development log, task tracker and agent handover document.

The purpose is to allow any coding agent to resume development after a context limit, token exhaustion, usage limit, session interruption or agent switch without losing progress or repeating completed work.

On the first session, create `memory.md` and `AGENTS.md` before application scaffolding. Save the complete project requirements from this prompt in `PROJECT_SPEC.md` so a future agent can recover the original scope without needing chat history. If these files already exist, read and preserve them rather than reinitializing the project.

### Required memory.md structure

Maintain the following sections:

1. **Project Overview** — objectives, requirements and intended functionality.
2. **Development Environment** — operating system, dependencies, versions and configuration.
3. **Architecture & Technical Decisions** — technology choices and reasons behind them.
4. **Master Task Checklist** — all development tasks marked as pending, in progress, completed or blocked.
5. **Overall Completion Percentage** — calculated from completed tasks, not estimated arbitrarily.
6. **Current Task** — exactly what is being implemented.
7. **Completed Work** — successfully implemented and verified features.
8. **Remaining Work** — unfinished features in priority order.
9. **Files Created or Modified** — file paths and their purposes.
10. **Commands Executed** — installation, build, migration and testing commands.
11. **AI Model Status** — model source, download status, file path, supported classes and actual inference results.
12. **Known Bugs and Blockers** — unresolved errors and attempted solutions.
13. **Testing Results** — passed, failed and pending tests.
14. **Next Steps** — exact actions and commands for the next coding agent.
15. **Resume Checkpoint** — the exact file, function or task where development should restart.
16. **Session History** — timestamped summaries of each development session.

### Mandatory agent rules

- Read `AGENTS.md`, `memory.md` and `PROJECT_SPEC.md` before beginning any subsequent development session.
- Update `memory.md` immediately after every completed task, significant file modification, technical decision or failed attempt.
- Save detailed checkpoints continuously. Do not wait until the end of the session or until token limits are approaching.
- Keep task IDs and acceptance criteria stable and the task checklist synchronized with actual implementation.
- Calculate completion as verified completed tasks divided by all tracked tasks, multiplied by 100. Count blocked and pending tasks as incomplete. Record the numerator and denominator, and document any changes to the task scope.
- Never mark a task as completed until its implementation has been verified.
- Distinguish implemented features from planned or partially implemented features.
- Record unresolved errors, relevant error messages and attempted fixes.
- Record the exact next action so another agent can continue without requiring the original conversation.
- Never store passwords, API keys, access tokens or other secrets in `memory.md`.
- Do not overwrite or delete previous useful project history.
- Verify existing files and Git status before resuming development.
- Do not repeat completed tasks unless verification or bug fixing requires it.
- Save an actionable resume checkpoint before starting a substantial task, and update it as soon as the task ends or a blocker is encountered.
- Keep progress and test evidence consistent with the actual files and commands. Never fabricate completion or success.

### Persistent agent instructions

Also create an `AGENTS.md` file in the project root containing permanent instructions for every coding agent working on this repository.

It must instruct future agents to:

1. Read `memory.md` and `PROJECT_SPEC.md` before modifying any files.
2. Inspect the current project state.
3. Resume from the latest incomplete checkpoint.
4. Preserve working functionality.
5. Update `memory.md` continuously.
6. Run relevant tests after changes.
7. Create meaningful local Git commits after verified development milestones, including the updated memory file.

Initialize a local Git repository if one does not already exist. Do not push to a remote repository without user authorization. Ignore secrets, virtual environments, node_modules, downloaded model weights, locally captured snapshots and generated databases in Git; record reproducible setup instructions and model sources instead.

### Interrupted session recovery

If development is interrupted, the next coding agent must be able to resume using only the project files, `AGENTS.md`, `memory.md` and `PROJECT_SPEC.md`, without needing access to any previous chat history.

The final checkpoint must clearly state:

- What has been completed.
- The current completion percentage and task counts.
- What is currently incomplete.
- What is blocked and why.
- Which file or function needs attention next.
- Which commands should be executed next.
- How to launch and test the current application.
- The last verified Git commit and any known uncommitted changes.

Persistent memory management is a mandatory requirement throughout the entire project, not an optional documentation task.

Create `memory.md` and `AGENTS.md` first, then save the project specification and proceed with all remaining project requirements.

## 1. Project objective

The system should demonstrate how vehicles can detect potholes and speed breakers using computer vision, share their locations with a central server and warn other vehicles approaching the same road hazards.

For the exhibition, use my laptop's built-in webcam instead of a real vehicle dashcam.

When I manually show a printed photograph or a mobile phone displaying a pothole or speed breaker to the webcam, the AI should attempt to recognize it in real time.

A confirmed detection should automatically create a hazard on a simulated road map, warn an approaching virtual vehicle and reduce its simulated speed when appropriate.

## 2. Pretrained AI model

Use the following open-source repository as the primary model source:

https://github.com/collabdoor/road-anomaly-detection

Pretrained weights:

https://github.com/collabdoor/road-anomaly-detection/blob/main/RoadDetectionModel/RoadModel_yolov8m.pt_rounds120_b9/weights/best.pt

Use the actual pretrained YOLOv8 weights.

Requirements:

- Inspect the repository and verify the model license and compatibility.
- Download the actual trained weights programmatically during setup.
- Ensure the downloaded file is a valid PyTorch model, not a Git LFS pointer or HTML page.
- Inspect the model's actual class names.
- Enable pothole and speed breaker detection.
- Filter out unrelated object classes.
- Do not use standard COCO YOLO weights as a replacement for a pothole-trained model.
- Use configurable confidence thresholds, initially 0.35.
- Draw bounding boxes, class labels and confidence scores.
- Support CPU and Apple Silicon MPS acceleration where available.
- Load the model only once during backend initialization.
- Never generate fake AI detection results.
- Only load trusted, verified model checkpoints.
- If the primary model is unavailable or incompatible, investigate the alternative below and document the issue.

Alternative pretrained model:

https://github.com/chuanqi1997/SBP-YOLO

Do not train a model from scratch unless explicitly requested.

## 3. Technology stack

Use the following stack:

**Frontend**
- React
- TypeScript
- Vite
- Tailwind CSS
- Lucide icons
- MapLibre GL JS
- Recharts
- Web Speech API

**Backend**
- Python
- FastAPI
- Ultralytics YOLO
- OpenCV
- NumPy
- SQLite
- WebSockets
- Uvicorn

Use stable, compatible dependencies and pin their versions.

The entire project should run locally on macOS, including Apple Silicon Macs, without requiring paid cloud services or API keys.

## 4. Webcam detection system

Create a live webcam detection module using the browser's MediaDevices API.

Features:

- Start camera.
- Stop camera.
- Select available cameras.
- Switch between webcam and uploaded images or videos.
- Send webcam frames to the Python inference backend.
- Display actual AI bounding boxes over the camera feed.
- Show confidence scores.
- Show detection processing latency.
- Show inference FPS.
- Display AI model loading status.
- Display backend connection status.
- Allow confidence threshold adjustment.
- Handle camera permission errors.
- Handle unavailable cameras.
- Prevent overlapping inference requests.

Optimize the inference rate for the available hardware.

The demonstration should work when I manually show a realistic road hazard photograph to my webcam, subject to the model's actual recognition accuracy.

Include an image-upload testing option so the model can also be tested without webcam distortion.

## 5. Detection confirmation

Do not register a hazard based on a single low-confidence frame.

Implement:

- Multiple-frame detection confirmation.
- Configurable confidence threshold.
- Detection cooldown.
- Duplicate hazard prevention.
- Detection timestamps.
- Unique hazard IDs.
- Hazard confirmation state.
- Snapshot of the detected hazard.

When the same pothole photograph remains in front of the webcam, it should not generate hundreds of duplicate map markers.

Allow a new encounter after the object disappears for a configurable period.

## 6. Interactive Bhavnagar road map

Create an interactive road map centered on Bhavnagar, Gujarat, India.

Use MapLibre and OpenStreetMap-compatible map resources, with appropriate attribution.

The map should display:

- Car A: reporting vehicle.
- Car B: approaching vehicle.
- Car C: vehicle travelling on a different road.
- Simulated driving routes.
- Pothole locations.
- Speed breaker locations.
- Vehicle direction.
- Hazard warning zones.
- Vehicle movement animations.

Use predefined simulated routes and clearly label all generated coordinates as simulated.

When the webcam detects a pothole, register its position using Car A's current simulated GPS coordinates.

Do not claim that the webcam itself determines real-world GPS coordinates.

Include an offline schematic map fallback so the exhibition can continue without internet connectivity.

## 7. Connected vehicle simulation

Create three independently moving virtual vehicles.

**Car A — AI detection vehicle**

- Normal simulated driving speed: 45 km/h.
- Connected to the live webcam.
- Detects potholes and speed breakers.
- Uploads confirmed hazard events to the backend.
- Registers hazard locations on the shared map.

**Car B — Connected approaching vehicle**

- Normal simulated driving speed: 45 km/h.
- Receives road hazard information from the central backend.
- Checks whether a hazard is ahead on its own route.
- Displays distance to the upcoming hazard.
- Displays estimated time until reaching the hazard.
- Receives a voice warning.
- Gradually reduces its simulated speed to 18 km/h.
- Passes the hazard.
- Gradually returns to normal simulated speed.

**Car C — Unaffected vehicle**

- Travels on a different route.
- Does not slow down for hazards on unrelated roads.
- Demonstrates why route-aware hazard detection is better than simple radius-based alerts.

All vehicle controls must be software simulations only. Do not interface with actual vehicle braking, throttle or steering systems.

## 8. Intelligent hazard warning logic

Implement a route-aware hazard warning algorithm.

The system must evaluate:

- Vehicle's current route.
- Road segment ID.
- Hazard location.
- Distance ahead along the route.
- Direction of travel.
- Current simulated speed.
- Hazard confirmation status.
- Whether the hazard has already been passed.

Do not trigger alerts merely because a vehicle is geographically close to a hazard.

Include an adjustable warning distance and time-to-hazard threshold.

Prevent repeated warnings during the same encounter.

## 9. Voice warning system

Use browser-based text-to-speech.

Example messages:

- "Warning! Pothole detected ahead."
- "Speed breaker ahead. Reducing vehicle speed."
- "Road hazard cleared. Returning to normal speed."

Include English and Hindi language options, depending on available system voices.

Include mute and unmute controls.

## 10. Dashboard design

Create a premium, futuristic automotive dashboard inspired by modern autonomous vehicle interfaces.

Use:

- Dark navy and black background.
- Electric blue accents.
- Green indicators for safe conditions.
- Red indicators for hazards.
- Amber indicators for warnings.
- Clean typography.
- Smooth animations.
- Responsive layouts.
- Professional scientific and engineering presentation.

Avoid excessive gradients and unnecessary decorative elements.

The dashboard should contain:

- Project logo and title.
- Live webcam feed.
- AI detection overlay.
- Live road map.
- Car A, Car B and Car C status panels.
- Animated digital speedometers.
- Detected hazard counter.
- Pothole counter.
- Speed breaker counter.
- Distance to upcoming hazard.
- Recent detection history.
- Real-time system event logs.
- AI model information.
- Inference latency and FPS.
- Backend and database connection status.

Make the interface suitable for a large exhibition display.

## 11. Exhibition control panel

Add the following controls:

- Start simulation.
- Pause simulation.
- Reset simulation.
- Start webcam.
- Stop webcam.
- Upload test image.
- Upload test video.
- Clear hazard database.
- Change simulation speed.
- Adjust AI confidence.
- Enable or disable voice warnings.
- Toggle fullscreen mode.
- Download detection report.

Also include a separate manual simulation mode with:

- Simulate pothole.
- Simulate speed breaker.
- Simulate road clear.

Clearly distinguish manual simulation events from genuine AI detections. Never display manually injected events as actual AI predictions.

## 12. Database

Create a persistent SQLite database.

Store:

- Hazard ID.
- Hazard type.
- Latitude and longitude.
- Simulated road segment ID.
- Direction of travel.
- Confidence score.
- Detection time.
- Detection source.
- Snapshot path.
- Hazard status.
- Number of confirmations.
- Warning history.
- Vehicle events.

Support candidate, confirmed, resolved and expired hazard statuses.

Allow detection history to be exported as CSV.

## 13. Backend API

Implement documented API endpoints:

- GET /api/health
- GET /api/model/info
- POST /api/detect
- GET /api/hazards
- POST /api/hazards
- DELETE /api/hazards
- GET /api/vehicles
- GET /api/events
- POST /api/simulation/start
- POST /api/simulation/pause
- POST /api/simulation/reset
- GET /api/export
- WebSocket /ws

Use validated request schemas, proper error handling and structured JSON responses.

Restrict the default development server to local access.

Use WebSockets to synchronize detection events, hazard markers, vehicle movements and warning notifications across the dashboard.

## 14. Project structure

Organize the project professionally:

```text
roadsense-ai/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── detection.py
│   │   ├── database.py
│   │   ├── models.py
│   │   ├── simulation.py
│   │   ├── route_matching.py
│   │   └── websocket_manager.py
│   ├── models/
│   ├── snapshots/
│   ├── tests/
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── services/
│   │   └── types/
│   └── package.json
├── data/
│   ├── routes.geojson
│   └── sample-images/
├── scripts/
│   └── download_model.py
├── setup.sh
├── start.sh
├── stop.sh
├── memory.md
├── AGENTS.md
├── PROJECT_SPEC.md
├── .gitignore
├── .env.example
├── LICENSE
└── README.md
```

You may improve the structure if necessary.

## 15. Automatic installation

Create a setup.sh script that:

- Checks Python and Node.js availability.
- Creates a Python virtual environment.
- Installs all backend dependencies.
- Installs all frontend dependencies.
- Downloads and validates the pretrained model.
- Creates the required directories.
- Initializes the database.
- Verifies that the AI model loads successfully.
- Reports any installation errors clearly.

Create a start.sh script that:

- Starts the FastAPI backend.
- Starts the React frontend.
- Checks backend availability.
- Opens the application in the browser.
- Handles port conflicts.
- Stops child processes cleanly.

The user should ideally only need to execute:

```bash
chmod +x setup.sh start.sh stop.sh
./setup.sh
./start.sh
```

Do not require unnecessary manual configuration.

## 16. Test images

Download a small selection of publicly available, appropriately licensed pothole and speed breaker test images from the model's associated dataset or other suitable open datasets.

Include:

- Clear pothole image.
- Multiple potholes.
- Painted speed breaker.
- Unpainted speed breaker.
- Normal road without hazards.
- Road shadows or other confusing objects.

Document the image sources and licenses.

Test the real pretrained model on these images.

Save genuine annotated detection results for inspection.

## 17. Testing and verification

Before declaring the project complete:

- Verify that the pretrained model downloads successfully.
- Run actual inference on sample images.
- Confirm the supported hazard classes.
- Test the detection API.
- Test SQLite storage.
- Test WebSocket synchronization.
- Test duplicate prevention.
- Test route-aware warnings.
- Test simulated vehicle speed reduction and recovery.
- Confirm Car C remains unaffected.
- Run frontend type checking and production build.
- Fix runtime errors and broken imports.
- Test webcam functionality where hardware access is available.
- Test the complete manual simulation workflow.

If webcam hardware cannot be accessed in your environment, clearly report that limitation and provide a local webcam testing procedure.

Do not fabricate successful test results.

## 18. Documentation

Create a comprehensive README containing:

- Project introduction.
- System architecture diagram.
- Technology stack.
- Installation instructions.
- Model source and license.
- How real AI detection works.
- How simulated GPS works.
- Backend API documentation.
- Exhibition demonstration procedure.
- Troubleshooting guide.
- Current limitations.
- Future development possibilities.

Also create a short exhibition presentation script explaining the project to judges in approximately 90 seconds.

## 19. Final execution instructions

Do not just provide sample code, a plan, a mockup or instructions.

Use your terminal and file-editing capabilities to actually create the complete project, install the dependencies, obtain the pretrained model, implement all features, run the available tests and fix errors.

Prioritize a functional end-to-end minimum viable product before adding advanced visual features.

Make reasonable technical decisions independently. Do not repeatedly ask for confirmation for ordinary implementation decisions.

If an external resource is inaccessible, implement a documented fallback without pretending that the original feature works.

At the end, provide:

1. Completed project directory.
2. Installation status.
3. Actual AI model used.
4. Verified detection classes.
5. Actual test results.
6. Local application URL.
7. Exact commands to launch the project again.
8. Remaining limitations, if any.
9. Current verified completion percentage and task counts.
10. Latest memory.md checkpoint, including the exact next action if work remains.

Start building the project now. First complete the persistent memory initialization in Section 0; then proceed through the implementation tasks, updating the checkpoint continuously. Do not stop at scaffolding or a plan.
