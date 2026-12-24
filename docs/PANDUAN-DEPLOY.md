# Panduan Deploy — GitHub Pages & Domain `moment.wandrone.web.id`

Panduan ringkas 1x setup agar **WanDrone Moment** tayang otomatis setiap kali Anda melakukan `git push`.

---

## 1. Persiapan Awal di Lokal
1. Buka [`src/site.json`](../src/site.json) dan pastikan sudah benar:
   - `brandName`: `WanDrone Moment`
   - `domain`: `https://moment.wandrone.web.id`
   - `whatsapp`: ganti `6281234567890` dengan nomor WA admin asli Anda
   - `instagram`: `@wan.drone.plg` (atau akun khusus jika ada)
2. Uji build lokal:
   ```bash
   python3 build.py
   python3 -m http.server 8000 -d dist
   ```

---

## 2. Upload ke GitHub (1 Platform Saja)
1. Login ke GitHub → **New repository**.
2. Beri nama (mis. `wandrone-moment`) dan pilih **Public** *(wajib Public untuk GitHub Pages gratis)*.
3. Jalankan perintah berikut di folder proyek:
   ```bash
   git init
   git branch -M main
   git add .
   git commit -m "Initial release WanDrone Moment"
   git remote add origin https://github.com/<username-github>/wandrone-moment.git
   git push -u origin main
   ```

---

## 3. Aktifkan GitHub Pages
1. Buka repository di GitHub → **Settings → Pages**.
2. Pada bagian **Build and deployment → Source**, pilih **`GitHub Actions`**.
3. Buka tab **Actions** dan tunggu workflow **Deploy to GitHub Pages** selesai (warna hijau).

---

## 4. Sambungkan Subdomain `moment.wandrone.web.id`
1. Buka panel DNS tempat domain `wandrone.web.id` Anda dikelola.
2. Tambahkan 1 record DNS berikut:
   - **Type:** `CNAME`
   - **Host / Name:** `moment`
   - **Value / Target:** `<username-github>.github.io`
   - **TTL:** Auto / default
3. Kembali ke GitHub **Settings → Pages → Custom domain**:
   - Pastikan tertulis `moment.wandrone.web.id` *(otomatis dibuat dari `dist/CNAME`)*
   - Tunggu pemeriksaan DNS selesai, lalu centang **Enforce HTTPS**.

---

## 5. Cara Update Harian (Setelah Online)
Setiap kali menambah klien baru atau mengedit halaman:
```bash
python3 build.py        # opsional, untuk cek lokal dulu
git add .
git commit -m "Tambah undangan budi-ani"
git push
```
Dalam ±30 detik, undangan otomatis tayang di `https://moment.wandrone.web.id/budi-ani/`.
