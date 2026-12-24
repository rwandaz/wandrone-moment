# WanDrone Moment — Undangan Digital

Sistem undangan digital **100% gratis** menggunakan **1 platform (GitHub Pages)** + subdomain **`moment.wandrone.web.id`**.

- Auto-build & deploy via GitHub Actions setiap push ke branch `main`.
- Tanpa `node_modules` / framework berat (`build.py` murni Python 3).
- 4 tema siap jual + generator link & pesan WhatsApp massal.

---

## Dokumentasi Lengkap

| Dokumen | Isi |
|---|---|
| [`docs/RENCANA-BISNIS.md`](docs/RENCANA-BISNIS.md) | Model bisnis, paket harga, promo awal, strategi referral & bundling WanDrone |
| [`docs/SOP-BISNIS.md`](docs/SOP-BISNIS.md) | Format chat order WA, pesan preview, pesan link final, & ide konten promosi |
| [`docs/PANDUAN-DEPLOY.md`](docs/PANDUAN-DEPLOY.md) | Cara push ke GitHub, aktifkan GitHub Pages, & sambungkan `moment.wandrone.web.id` |
| [`docs/PANDUAN-TAMBAH-KLIEN.md`](docs/PANDUAN-TAMBAH-KLIEN.md) | Checklist cepat 15 menit menambah klien baru & aturan optimasi foto (`og:image`) |
| [`docs/KEAMANAN-DAN-SUPABASE.md`](docs/KEAMANAN-DAN-SUPABASE.md) | Keamanan repo Public & contoh skema SQL + RLS saat siap upgrade ke Supabase |

---

## Struktur Proyek

```text
UNDANGAN DIGITAL/
├── .github/workflows/deploy.yml  # Auto-build & deploy ke GitHub Pages
├── .gitignore                    # Mengabaikan dist/, cache, & file rahasia
├── build.py                      # Generator statis (Python 3) -> dist/ (+ CNAME, .nojekyll, noindex)
├── README.md                     # Halaman indeks proyek ini
├── docs/                         # Seluruh dokumen bisnis, SOP, deploy, & keamanan
├── src/
│   ├── site.json                 # Config brand, domain, nomor WA, IG, & paket harga
│   ├── landing.html              # Template landing page jualan & katalog demo
│   ├── templates/invitation.html # Template undangan reusable (4 tema siap pakai)
│   ├── assets/                   # CSS, JS, musik, & placeholder gambar
│   └── clients/
│       ├── demo-elegan/          # Tema 1: Elegan Ivory & Gold
│       ├── demo-sage/            # Tema 2: Modern Botanical Sage
│       ├── demo-cinematic/       # Tema 3: Dark Cinematic Gold
│       └── demo-songket/         # Tema 4: Songket Maroon Palembang
└── tools/
    └── wa-generator.html         # Alat generate link ?to= & pesan broadcast WA
```

---

## Perintah Cepat (Lokal)

```bash
python3 build.py
python3 -m http.server 8000 -d dist
```

Buka di browser:
- Landing page: `http://localhost:8000/`
- Demo Elegan: `http://localhost:8000/demo-elegan/?to=Budi+Santoso`
- Demo Sage: `http://localhost:8000/demo-sage/?to=Siti+Aminah`
- Demo Dark Cinematic: `http://localhost:8000/demo-cinematic/?to=Rekan+Kerja`
- Demo Songket Palembang: `http://localhost:8000/demo-songket/?to=Keluarga+Besar`
- Generator Link WA: `http://localhost:8000/tools/wa-generator.html`

> **Sebelum go-live:** ganti nomor WA sementara (`6281234567890`) di [`src/site.json`](src/site.json) dengan nomor WA admin asli Anda.
