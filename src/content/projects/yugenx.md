## the mission

KRTI 2026, VTOL category. The drone has to take off vertically, fly to a target on its own, and drop an emergency-aid package exactly where it's supposed to go.

## what I worked on

- The autonomous navigation system, running on a Pixhawk Cube Orange flight controller paired with a Raspberry Pi 5 companion computer and a Hailo-8 NPU.
- A Python vision pipeline: camera capture → ArUco marker detection → pose estimation → MAVROS2. It tells the drone where the drop zone is and when to release the payload.
- The electrical wiring and flight-controller setup: GPS, ELRS receiver, optical flow, two rangefinders, and the gripper servo.

## testing

A big part of the work was field testing and calibration with the team.
