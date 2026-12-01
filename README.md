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

## Deploy (Cloudflare Workers, aset statis)

Proyek Cloudflare `portofolio` terhubung ke repo ini dengan pengaturan:

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Environment variable: `NODE_VERSION = 24`

[`wrangler.jsonc`](wrangler.jsonc) menyajikan `build/client` sebagai situs statis murni, tanpa kode server. Setiap push ke `main` otomatis ter-deploy.
