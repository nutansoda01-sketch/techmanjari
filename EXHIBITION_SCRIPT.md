# RoadSense AI · 90-second exhibition script

**0–20 seconds — Point to the map.** “These three cars are moving around simulated routes in Bhavnagar. Car A has a camera, Car B is following on the same road and Car C is nearby on a different road. We want to see whether an observation from one car can help the right driver in time.”

**20–45 seconds — Show the multi-pothole photo to the camera.** “This is a real pretrained vision model running on the laptop. The boxes show what it recognizes and the numbers are its confidence scores. We wait for several observations before registering a hazard. Keeping the photo in view should create just one encounter. The position comes from Car A on this map.”

**45–70 seconds — Point to Car B’s telemetry.** “Car B checks how far ahead the hazard is along its route. Watch its distance and estimated arrival time. As it approaches, the system issues a warning and its simulated speed gradually falls from 45 to 18 kilometres per hour. After passing, it accelerates again. Car C keeps its speed because the hazard is on the other route.”

**70–90 seconds — Open Event history.** “Here is the record, including the source, confidence and frame. Camera accuracy varies with the photograph and lighting. We can also insert a clearly labeled manual speed breaker to demonstrate the warning logic. Everything runs locally, including an offline schematic, and we can export the evidence for review.”

If the camera misses the photograph, show the saved multi-pothole image using **Test photo**, then use **Controls → Simulate pothole** for the driving demonstration. Identify the source as you switch.
