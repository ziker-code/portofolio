/** Isi halaman /tentang. Riwayat ditulis dari yang terbaru. */
export const about = {
  title: "tentang",
  lead: "teknologi, pertanian, dan rekayasa, dalam satu meja.",
  profile: [
    "Aku paling betah kerja berbasis proyek dan kompetisi: ada masalah nyata, ada tenggat, dan ada tim yang harus bergerak bareng. Di tim drone aku sering memegang peran koordinasi, menjembatani anak mekanik, elektronik, dan software.",
  ],
  spec: [
    ["kampus", "IPB University"],
    ["lokasi", "Bogor, Indonesia"],
    ["peran", "koordinator tim drone"],
    ["minat", "teknologi, pertanian, rekayasa"],
  ] as [string, string][],
  tools: [
    "C++",
    "Java",
    "JavaScript",
    "Three.js",
    "IoT & sensor",
    "drone & robotika",
    "koordinasi tim",
  ],
  /** terbaru di atas */
  history: [
    { title: "Persiapan KRTI 2027", meta: "" },
    { title: "Hackathon GDGoC ITB", meta: "" },
    { title: "Bogor Innovation Award: perangkat kualitas udara", meta: "" },
    { title: "Tim drone navigasi indoor otonom", meta: "" },
  ],
  /** TODO(ziker): isi path CV, mis. "/cv-ziker.pdf" (taruh file di folder public/) */
  cv: null as string | null,
};
