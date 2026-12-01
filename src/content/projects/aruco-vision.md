## the problem

GPS alone isn't accurate enough to land a drone on a small pad. Something on the ground has to tell the drone exactly where it is.

## what I built

A detection module for the IPB Robotic Club drone that spots ArUco markers in the camera feed and estimates the drone's position relative to them. The output feeds the flight controller for positioning and precision landing.

## where it's used

It runs as part of the vision pipeline on our VTOL drone, including YugenX for KRTI 2026.
