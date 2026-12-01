/** Isi halaman /about, disusun dari CV. Riwayat ditulis dari yang terbaru. */
export const about = {
  title: "about",
  lead: "Computer Science at IPB University, mostly drones and robotics.",
  profile: [
    "I'm a Computer Science student at IPB University, and robotics, drones in particular, is where most of my time goes. I've worked on autonomous navigation and sensor integration for VTOL drones, using ROS2 and ArUco markers for pose estimation and precision landing.",
    "I like the part where hardware and software meet: wiring a flight controller in the morning and debugging the vision code that runs on it in the afternoon. I pick things up fast and I'd rather break a problem down step by step than guess.",
  ],
  details: [
    ["name", "M. Azzikra Al Buchori"],
    ["study", "Computer Science, IPB University (2025 – now)"],
    ["based in", "Bogor, West Java, Indonesia"],
    ["focus", "UAV and drone systems"],
  ] as [string, string][],
  skills: [
    {
      group: "robotics & UAV",
      items: [
        "ROS2",
        "MAVROS2 / Pixhawk",
        "ArUco detection & pose estimation",
        "Raspberry Pi & Hailo-8 NPU",
        "ArduPilot / Mission Planner",
      ],
    },
    { group: "hard skills", items: ["UI/UX design", "graphic design", "sensor integration"] },
    {
      group: "soft skills",
      items: ["leadership", "communication", "problem-solving", "teamwork"],
    },
  ],
  /** terbaru di atas */
  history: [
    { title: "Junior Remote Pilot certificate, FASI UAV-Drone", meta: "Aug 2026" },
    { title: "YugenX autonomous VTOL drone, KRTI 2026 (VTOL category)", meta: "May – Aug 2026" },
    { title: "Won 10+ paper and essay competitions", meta: "2024 – 2026" },
    { title: "Started Computer Science at IPB University", meta: "2025" },
  ],
  /** Opsional: path CV PDF, mis. "/cv.pdf" (taruh filenya di folder public/) */
  cv: null as string | null,
};
