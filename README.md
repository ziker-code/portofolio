# ziker · portofolio 3D

Portofolio pribadi berbentuk scene 3D: meja kerja melayang di angkasa dengan lengan robot yang mengikuti kursor dan menekan tombol menu. Spesifikasi lengkap ada di [PRD.md](PRD.md).

## Menjalankan

Butuh Node 22 atau lebih baru.

```sh
npm install
npm run dev        # http://localhost:5173
```

| Perintah            | Fungsi                                              |
| ------------------- | --------------------------------------------------- |
| `npm run build`     | Build statis + prerender ke `build/client`          |
| `npm run preview`   | Menyajikan hasil build                              |
| `npm test`          | Unit test (Vitest)                                  |
| `npm run typecheck` | Cek tipe TypeScript                                 |
| `npm run lint`      | ESLint                                              |
| `npm run format`    | Prettier                                            |

## Mengubah konten

Semua teks ada di `src/content/`. Mengubahnya tidak perlu menyentuh kode 3D atau komponen.

| File                             | Isi                                                     |
| -------------------------------- | ------------------------------------------------------- |
| `site.ts`                        | Nama, email, tautan sosial, isi halaman home dan kontak |
| `about.ts`                       | Profil, detail, skill, highlights, tautan CV            |
| `projects.ts`                    | Daftar proyek (urutan, ringkasan, peran, tag, media)    |
| `projects/<slug>.md`             | Cerita proyek: masalah → solusi → hasil                 |

Foto dan video proyek ditaruh di `public/media/projects/`. Proyek baru otomatis mendapat halaman `/projects/<slug>` dan ikut di-prerender. Cari `TODO(ziker)` untuk bagian yang masih perlu diisi.

## Model 3D

Model lengan dan alat-alat meja dibuat oleh skrip Blender [tools/blender/build_assets.py](tools/blender/build_assets.py), lalu dikompres (meshopt) ke `public/models/`. Untuk membuat ulang setelah mengubah skrip:

```sh
npm run models     # butuh Blender 4.1+; atur variabel BLENDER bila tidak terpasang di lokasi standar
npm test           # model.test.ts memastikan pivot sendi lengan tetap cocok dengan IK
```

Selama model dimuat, atau bila gagal dimuat, scene memakai geometri primitif yang bentuknya sama.

## Menguji performa di perangkat sungguhan

Tambahkan `?fps` di URL situs (mis. `https://…/?fps`) untuk menampilkan penghitung fps di kiri bawah. Target PRD: 60 fps di laptop kelas menengah, ≥ 30 fps di HP kelas menengah.

Kualitas grafis menyesuaikan sendiri: di perangkat sentuh atau CPU ≤ 4 core, ambient occlusion dan bayangan lembut dimatikan dan resolusi dibatasi. Bila fps tetap rendah, kualitas diturunkan sekali secara otomatis. Saat halaman terbuka dan lengan tidur, scene dirender 15 fps saja.

Khusus `npm run dev`: `?nowebgl` mensimulasikan browser tanpa WebGL (gambar statis meja), dan `?capture` mengaktifkan penangkapan canvas untuk membuat ulang gambar di `public/media/`.

## Deploy (Cloudflare Workers, aset statis)

Proyek Cloudflare `portofolio` terhubung ke repo ini dengan pengaturan:

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Environment variable: `NODE_VERSION = 24`

[`wrangler.jsonc`](wrangler.jsonc) menyajikan `build/client` sebagai situs statis murni, tanpa kode server. Setiap push ke `main` otomatis ter-deploy.
