# PRD — Portofolio 3D Robot Arm (Ziker)

Dibuat 1 Des 2026 · ziker. Salinan dari PDF asli, ditambah **Revisi R1** di bawah. Bila ada yang bertentangan, Revisi R1 yang berlaku.

---

## Revisi R1 (1 Des 2026): stack dan arah visual

**Arah visual berubah.** `reference/prototype.html` sekarang **hanya acuan** perilaku, tata letak, dan konten, bukan target 1:1. Targetnya scene 3D yang **realistis** (bayangan lembut, pantulan studio, ambient occlusion, material fisik).

**Lengan robot mengikuti foto acuan** (`reference/arm-reference.png`, hanya lokal, tidak di-commit): lengan kolaboratif bergaya industri.

- Cangkang aluminium putih-perak satin (`--arm-shell #e4e6e8`), sambungan bulat menggembung, segmen membulat, bukan tabung lurus.
- Cincin sendi hitam (`--arm-joint #1b1c1f`) dengan alur halus, ada sendi offset (siku ke samping seperti foto).
- Base: flens silinder hitam di atas pelat persegi aluminium dengan lubang baut.
- Gripper hitam dua jari bergerigi pada pergelangan pendek.
- Desain lengan orisinal (terinspirasi gaya cobot), bukan salinan produk bermerek. LED status tetap ada di cincin base.
- Kinematika tetap: base yaw → bahu → siku → pergelangan pitch → twist → gripper. Panjang lengan atas 2,4, lengan bawah 2,3, ujung 0,62. Offset sendi hanya visual.

**Stack final** (menggantikan tabel Teknologi di bawah):

| Kebutuhan          | Pilihan                                                                    | Catatan                                                                                         |
| ------------------ | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Framework + router | React 19 + React Router 8 (framework mode, `ssr: false` + `prerender`)     | Menggantikan React 18 + vite-react-ssg. Prerender per route bawaan, satu layout root menjaga canvas tetap hidup |
| Build              | Vite 8, TypeScript 6                                                       | TS 6 (bukan 7) agar typescript-eslint kompatibel                                                |
| 3D                 | three r187 + @react-three/fiber 9 + @react-three/drei 10                   | Lampu memakai satuan fisik; intensitas disetel ulang, bukan disalin dari r128                    |
| Realisme           | @react-three/postprocessing (N8AO/SSAO, Bloom untuk LED, SMAA, ToneMapping AgX/ACES) | Dimatikan atau diturunkan otomatis oleh `PerformanceMonitor` di HP                    |
| Pencahayaan        | drei `Environment` + `Lightformer` (studio buatan, tanpa file HDR) + 1 spot bayangan | Pantulan logam realistis tanpa unduhan besar                                            |
| Bayangan           | Shadow map lembut (PCSS / `SoftShadows`) + `ContactShadows` di meja        |                                                                                                 |
| Material           | `MeshPhysicalMaterial`: cat putih dengan clearcoat, aluminium anisotropik, karet hitam | Tekstur detail (normal map baut, gerigi) di Tahap 4                                   |
| State              | zustand 5                                                                  |                                                                                                 |
| Font               | @fontsource-variable (Crimson Pro, JetBrains Mono), di-host sendiri        | Lebih cepat dan bisa di-preload, tanpa request ke Google                                         |
| Tes / lint         | Vitest 5, ESLint 10 + typescript-eslint, Prettier                          |                                                                                                 |
| Hosting            | Cloudflare Pages (output `build/client`)                                   | Vercel tetap opsi                                                                               |

Struktur folder mengikuti PRD dengan `src/` sebagai `appDirectory` React Router. Route ada di `src/routes.ts` dan `src/routes/*`.

**Dampak ke tahapan:** kriteria Tahap 1 menjadi "perilaku sama dengan prototipe, tampilan lebih realistis dan lengan bergaya foto acuan (masih geometri prosedural)". Model `.glb` final tetap di Tahap 4.

---

## Ringkasan dan tujuan

Website portofolio pribadi berbentuk scene 3D: meja kerja putih melayang di ruang hampa berbintang, dengan robotic arm yang mengikuti kursor dan menekan tombol menu. Saat tombol ditekan, kamera terbang menjauh dan halaman konten muncul di atas latar transparan; tombol kembali membawa kamera ke meja lagi.

**Masalah.** Portofolio berbentuk daftar biasa tidak menunjukkan kemampuan di robotika, 3D, dan web sekaligus. Situs ini sendiri harus menjadi bukti kemampuan itu.

**Tujuan**

- Dalam 10 detik pertama pengunjung paham bahwa Ziker membangun robot, drone, dan aplikasi.
- Interaksi lengan robot cukup berkesan untuk diingat dan dibagikan.
- Konten (proyek, profil, riwayat) bisa diubah lewat file data tanpa menyentuh kode 3D.
- Seluruh teknologi dan hosting gratis.

**Target keberhasilan**

| Ukuran                               | Target       |
| ------------------------------------ | ------------ |
| Frame rate di laptop kelas menengah  | 60 fps stabil |
| Frame rate di HP kelas menengah      | ≥ 30 fps     |
| LCP                                  | < 2,5 detik  |
| Unduhan awal (JS + model, gzip)      | < 2 MB       |
| Lighthouse Accessibility             | ≥ 90         |
| Biaya bulanan                        | Rp0          |

## Target pengguna

Semua konten harus bisa dicapai dalam dua klik dari meja. Versi mobile wajib nyaman.

| Pengunjung               | Yang dicari                     | Waktu   | Implikasi                                           |
| ------------------------ | ------------------------------- | ------- | --------------------------------------------------- |
| Recruiter / HR magang    | Skill, proyek, kontak           | 1–3 mnt | Halaman proyek dan kontak bisa dibuka lewat URL     |
| Juri / panitia lomba     | Bukti pengalaman tim dan teknis | 2–5 mnt | Detail proyek memuat peran, masalah, solusi, hasil  |
| Calon klien jasa aplikasi | Contoh aplikasi, cara menghubungi | 1–3 mnt | Kontak jelas, form berfungsi                     |
| Teman tim, dosen, komunitas | Pengalaman 3D-nya          | Bebas   | Interaksi lengan dan easter egg                     |

## Lingkup

| Fitur                                                | MVP | Fase 2 | Di luar lingkup |
| ---------------------------------------------------- | --- | ------ | --------------- |
| Scene ruang hampa, meja, aset meja                   | ✓   |        |                 |
| Lengan: ikuti kursor, tekan tombol, idle, tidur      | ✓   |        |                 |
| Transisi kamera jauh / dekat                         | ✓   |        |                 |
| Halaman home, proyek, tentang, kontak                | ✓   |        |                 |
| Halaman detail per proyek (foto, video, peran)       | ✓   |        |                 |
| URL per halaman yang bisa dibagikan                  | ✓   |        |                 |
| Form kontak terkirim ke email                        | ✓   |        |                 |
| Versi mobile dan fallback tanpa WebGL                | ✓   |        |                 |
| Model arm dan alat dari Blender (.glb)               | ✓   |        |                 |
| Efek suara dengan tombol mute                        |     | ✓      |                 |
| Halaman tulisan / blog                               |     | ✓      |                 |
| Pick and place                                       |     | ✓      |                 |
| Easter egg                                           |     | ✓      |                 |
| Dua bahasa                                           |     | ✓      |                 |
| CMS berbayar / backend sendiri                       |     |        | ✓               |
| Login, akun, komentar                                |     |        | ✓               |

## Alur pengalaman pengguna

1. **Masuk di `/`.** Layar pemuatan singkat (progres aset), scene muncul dengan kamera dekat meja. Petunjuk kecil di bawah: gerakkan kursor, klik tombol, diam untuk melihat tingkah robot.
2. **Menjelajah meja.** Ujung lengan mengikuti titik kursor di permukaan meja, dengan cincin penanda. Saat kursor di atas tombol, lengan bersiap di atasnya dan tombol menyala tipis.
3. **Menekan tombol** (klik tombol 3D, tombol HTML di bawah layar, atau Enter pada tombol yang fokus). Lengan bergerak, menekan, tombol amblas. Total ±0,85 s.
4. **Kamera menjauh** (±1,5 s, easing in-out, melengkung naik). Meja mengecil ke kanan layar dan menjadi latar. Lengan melambai sekali, lalu bertingkah sendiri.
5. **Halaman konten** muncul dengan latar transparan dan stagger naik. URL berubah (mis. `/proyek`). Scroll membuat kamera mundur sedikit lagi.
6. **Pindah halaman** lewat tab. Kamera tetap jauh; lengan di kejauhan ikut menekan tombol yang sesuai.
7. **Detail proyek** di `/proyek/<slug>`, layer yang sama.
8. **Kembali** lewat "← kembali ke meja", Esc, atau back browser ke `/`. Kamera mendekat, lengan "kaget" sebentar, lalu mengikuti kursor.
9. **Masuk langsung lewat URL halaman:** kamera mulai di posisi jauh dan halaman langsung tampil.

**Perilaku diam.** Diam 3 s memicu idle acak. Diam 20 s sejak kursor terakhir bergerak (40 s saat halaman terbuka) membuat lengan tidur. Gerakan kursor berikutnya membangunkannya.

## Spesifikasi scene 3D

Satuan: 1 unit ≈ 10 cm.

**Ruang hampa.** Latar `#08080a`, kabut eksponensial tipis (±0,012) yang tidak memengaruhi bintang. Bintang tiga lapis (±2.600 kecil, ±260 sedang, ±60 besar kebiruan) di radius 70–160, berputar pelan, lapis besar berkelip. Lantai `#2c2d30` di y = −4 dengan grid (tipis tiap 2 unit, tebal tiap 10) yang memudar radial. Spotlight putih atas-depan (bayangan utama), rim kebiruan belakang-kiri, fill lemah depan, hemisphere redup, environment map studio. Output sRGB, tone mapping filmik.

**Meja dan benda**

| Benda           | Posisi             | Detail                                                    | Interaksi                 |
| --------------- | ------------------ | --------------------------------------------------------- | ------------------------- |
| Meja putih      | pusat, 9,4 × 5,6, kaki 3,8 | Daun tipis, kaki ramping                          | Bidang target kursor      |
| Cutting pad hijau | tengah           | Grid kecil dan besar, garis diagonal 45°                  | –                         |
| 4 tombol menu   | depan, x = −2,4…2,4 | Keycap putih, label serif gelap, baki grafit             | Ditekan lengan; hover menyala |
| Robotic arm     | belakang tengah    | Lihat Revisi R1                                           | Inti interaksi            |
| Solder station  | belakang kiri      | Layar "350°" oranye, knob, LED hijau                      | –                         |
| Dudukan solder  | samping station    | Pegas spiral, spons kuning, solder, kabel                 | Asap tipis dari ujung     |
| Gulungan timah  | dekat station      | Spool logam                                               | –                         |
| PCB kecil       | kiri tengah        | Papan hijau, chip, header pin, kapasitor                  | Target idle "ngecek solderan" |
| Organizer box   | belakang kanan     | Wadah abu-abu bersekat; obeng berdiri, baut dan mur       | –                         |
| Obeng           | tersebar           | 4 warna, tergeletak                                       | –                         |
| Baut dan mur    | tersebar           | Beberapa di meja (InstancedMesh)                          | –                         |

**Robotic arm.** IK analitik dua sendi di bidang vertikal (hukum kosinus, siku di atas), yaw dari atan2, pergelangan menjaga gripper menghadap bawah plus offset pitch. Target dihaluskan lerp eksponensial, kecepatan per state. Area kursor x ∈ [−3,3; 3,3], z ∈ [−0,5; 2,0], tinggi melayang 0,75. Jarak minimum dari base 0,75. Saat hover tombol jari merapat seperti menunjuk; saat idle tertentu jari membuka-menutup.

**State machine:** follow ⇄ press (klik → selesai; lalu melambai jika halaman dibuka), follow → idle (diam 3 s; ganti animasi tiap 4–5 s), idle → sleep (20 s), idle/sleep → wake (kursor bergerak) → follow (0,6 s). Semua jalur kembali ke follow.

**Animasi idle** (acak, tidak sama dua kali berturut-turut): celingukan, ngetuk meja, melambai, ngulet, ngecek solderan. Saat tidur lengan melorot, LED bernapas, huruf "z" melayang.

## Spesifikasi halaman konten

Satu layer transparan di atas scene jauh, kolom teks maks ±780 px agak ke kiri. Isi dari file data.

Elemen bersama: tombol "← kembali ke meja", tab home / proyek / tentang / kontak (aktif = aksen), judul serif besar dengan ikon mata, subjudul abu-abu, scrim gradasi gelap.

| Halaman      | URL              | Isi                                                                 | Catatan                          |
| ------------ | ---------------- | ------------------------------------------------------------------- | -------------------------------- |
| Home         | `/home`          | "halo, aku ziker", 2 paragraf, "sekarang sedang", tautan cepat      | `/` adalah meja                  |
| Proyek       | `/proyek`        | Grid 2 kolom kartu: media, judul, deskripsi, tag, tautan            | Filter kategori opsional         |
| Detail       | `/proyek/<slug>` | Media, ringkasan, peranku, masalah → solusi → hasil, stack, galeri, tautan | "← semua proyek", proyek berikutnya |
| Tentang      | `/tentang`       | Profil, spesifikasi, alat, riwayat, tautan CV PDF                   | Riwayat terbaru di atas          |
| Kontak       | `/kontak`        | Form nama, email, pesan; email dan sosial                           | Status kirim jelas               |
| 404          | lainnya          | Pesan singkat, lengan "bingung", tombol ke meja                     | –                                |

**Konten awal:** drone navigasi indoor, Speakable, Talungan.id, sensor kualitas udara Bogor, AR rakit drone, TI Auto-Report.

**Form kontak:** validasi klien, honeypot, layanan form gratis, lengan melambai setelah terkirim, pesan error menyebut email cadangan.

## Sistem desain

Sunyi dan presisi: abu-abu, putih, hitam angkasa, satu aksen oranye. Selalu gelap. Token ada di `src/styles/tokens.css`.

| Token        | Nilai                                                             |
| ------------ | ----------------------------------------------------------------- |
| `--void`     | `#08080a`                                                         |
| `--ink`      | `#e9e9e7`                                                         |
| `--soft`     | `#a3a5a9`                                                         |
| `--dim`      | `#6f7277`                                                         |
| `--line`     | `rgba(255,255,255,.14)`                                           |
| `--acc`      | `#f08a4b`                                                         |
| Meja         | `#efefec`                                                         |
| Lengan       | cangkang `#e4e6e8`, sendi `#1b1c1f` (R1)                          |
| LED          | home `#ffb020`, proyek `#30d0ff`, tentang `#50e070`, kontak `#ff6a8a` |

**Tipografi:** Crimson Pro (judul, isi, keycap), JetBrains Mono (meta, tag, status). Judul 40–56 px, subjudul 19, isi 17–18, meta 12–13.

**Motion**

| Gerakan             | Nilai                                                 | Easing                   |
| ------------------- | ----------------------------------------------------- | ------------------------ |
| Lengan menekan      | 0,4 s menuju, 0,18 s turun, 0,3 s naik                | lerp eksponensial        |
| Kamera dekat ↔ jauh | 1,5 s, lengkung naik ±2,2                             | cubic in-out             |
| Halaman muncul      | fade 0,8 s setelah 0,45 s; elemen naik 18 px tiap 80 ms | ease-out              |
| Idle                | setelah 3 s diam                                      | –                        |
| Tidur               | 20 s (40 s saat halaman terbuka)                      | lerp lambat              |
| Hover kartu         | naik 4 px, border lebih terang                        | 0,35 s                   |

`prefers-reduced-motion`: kamera 0,3 s, amplitudo idle −60%, animasi teks mati.

## Arsitektur

```
portofolio/
  PRD.md, reference/prototype.html
  public/models/            arm.glb, desk-props.glb (Tahap 4)
  public/media/projects/    foto & video proyek
  src/
    root.tsx, routes.ts, routes/*
    content/                site.ts, projects.ts, about.ts, projects/*.md
    store/useWorld.ts       zustand: route, armState, cameraMode, ledColor
    scene/                  World, Space, Desk, props/*, MenuKeys, CameraRig
    scene/arm/              RobotArm.tsx, ik.ts (+ test), behaviors.ts (+ test)
    ui/                     Overlay, TopBar, KeysNav, Loader, pages/*
    styles/                 tokens.css, global.css
    lib/                    util murni
```

```ts
type Project = {
  slug: string;
  title: string;
  summary: string;
  category: "robotika" | "aplikasi" | "iot" | "lainnya";
  tags: string[];
  role: string;
  year?: string;
  cover: { type: "image" | "video"; src: string; alt: string };
  gallery?: { src: string; alt: string }[];
  links?: { label: string; href: string }[];
  body: string; // path ke .md: masalah, solusi, hasil
  featured?: boolean;
};
```

**Aturan:** IK dan state machine adalah fungsi murni tanpa React, dengan unit test. Scene membaca store; UI hanya mengirim aksi (`pressKey(id)`, `goBack()`); tidak ada manipulasi DOM dari scene. Model dimuat lazy dengan progres; konten terbaca sebelum model selesai.

## Kebutuhan non-fungsional

Konten tetap terbaca walau 3D lambat atau mati.

- **Performa:** pixel ratio ≤ 2 desktop / 1,5 HP; bayangan 2048 / 1024; bintang dikurangi di HP; `PerformanceMonitor` menurunkan kualitas (termasuk postprocessing) bila fps < 40. Render berhenti saat tab tersembunyi. Geometri statis digabung/instanced. Font di-preload, gambar AVIF/WebP responsif, video pendek tanpa suara `preload="none"`.
- **Mobile:** tap meja = kursor pindah; tap tombol 3D = tekan; tombol HTML selalu ada. Kamera dekat lebih jauh di layar sempit.
- **Fallback:** tanpa WebGL → gambar statis meja; model gagal → pesan kecil.
- **Aksesibilitas:** keyboard penuh (Tab, Enter, Esc), fokus jelas, canvas `aria-hidden`, status lengan lewat `role="status"`, kontras ≥ 4,5:1, reduced motion.
- **SEO:** `<title>`, description, OG image per route; `sitemap.xml`, `robots.txt`; data terstruktur `Person`.
- **Browser:** dua versi terakhir Chrome, Edge, Firefox, Safari (termasuk iOS).

## Tahapan

Mulai tiap sesi dengan: "Baca PRD.md dan reference/prototype.html, lalu kerjakan Tahap N."

- **Tahap 0 — Fondasi repo.** Vite + React + TS, ESLint, Prettier, Vitest; repo GitHub; deploy preview otomatis; `tokens.css`; font. _Selesai jika_ `npm run dev` jalan dan halaman gelap kosong ter-deploy di URL publik.
- **Tahap 1 — Scene realistis + lengan.** Ruang hampa, bintang, lantai, lampu studio, postprocessing; meja dan benda dari geometri prosedural; lengan bergaya foto acuan dengan IK (`ik.ts` + test); tombol 3D; state machine, 5 idle, tidur, bangun. _Selesai jika_ perilaku di `/` setara prototipe, tampilan lebih realistis, test IK lulus (error < 0,01 unit).
- **Tahap 2 — Konten dan routing.** File konten bertipe; route `/`, `/home`, `/proyek`, `/proyek/:slug`, `/tentang`, `/kontak`, 404; overlay, tab, tombol kembali. _Selesai jika_ semua route terbuka langsung dan lewat tab; konten berubah hanya lewat file konten.
- **Tahap 3 — Kamera dan sinkronisasi.** `CameraRig`; tombol → route → kamera → halaman; back/Esc/kembali; masuk langsung = kamera jauh; LED ikut halaman. _Selesai jika_ siklus buka–pindah tab–kembali 10× tanpa nyangkut.
- **Tahap 4 — Aset 3D final.** Model Blender (tiap sendi node terpisah, pivot benar), `.glb` dikompres gltf-transform, tekstur detail. _Selesai jika_ total model < 1,5 MB, IK benar, warna sesuai.
- **Tahap 5 — Mobile, performa, fallback, aksesibilitas.** _Selesai jika_ target Ringkasan tercapai di laptop dan HP nyata; Lighthouse A11y ≥ 90.
- **Tahap 6 — Kontak, SEO, rilis.** Form tersambung, prerender, OG, sitemap, robots, analitik, domain. _Selesai jika_ pesan uji masuk email; preview WhatsApp/LinkedIn menampilkan judul dan gambar.

## Risiko

| Risiko                         | Penanganan                                                        |
| ------------------------------ | ----------------------------------------------------------------- |
| Scene berat di HP              | Kualitas adaptif, postprocessing mati di HP lemah, fallback gambar |
| Model Blender lama dibuat      | Rilis dengan geometri prosedural dulu (Tahap 1–3 layak tayang)    |
| Pivot sendi tidak cocok IK     | Tiap sendi node terpisah, sumbu putar di origin node; uji dengan IK |
| Konten belum siap              | Kartu memakai ilustrasi garis sementara                           |
| Kuota form gratis habis        | Tampilkan email langsung                                          |
| SPA kurang terbaca mesin cari  | Prerender setiap route                                            |

## Pertanyaan terbuka

- [ ] Domain: subdomain gratis (`*.pages.dev`) atau domain sendiri?
- [ ] Bahasa: Indonesia saja, atau Inggris juga?
- [ ] Urutan proyek yang ditonjolkan?
- [ ] CV PDF untuk halaman tentang?
- [ ] Model lengan final: dibuat sendiri di Blender, atau model CC0 yang disesuaikan?
- [ ] Efek suara: MVP atau fase 2?
