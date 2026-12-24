# Panduan Tambah Klien Baru (15 Menit Jadi)

Ikuti checklist ini setiap ada order undangan digital baru masuk.

---

## 1. Duplikasi Template Data
1. Salin salah satu folder demo di `src/clients/`:
   - `demo-elegan/` → *Elegan Ivory & Gold*
   - `demo-sage/` → *Modern Botanical Sage*
   - `demo-cinematic/` → *Dark Cinematic Gold*
   - `demo-songket/` → *Songket Maroon Palembang*
2. Ganti nama folder menjadi slug klien yang singkat dan rapi, contoh: `src/clients/budi-ani/`.

---

## 2. Edit `src/clients/<slug>/data.json`
Wajib diperiksa:
- `"slug"`: `"budi-ani"` *(harus sama dengan nama folder)*
- `"isDemo"`: `false` *(otomatis menambahkan `noindex` agar tidak muncul di Google & tidak tampil di katalog landing page)*
- `"theme"`: pilih salah satu: `elegan-ivory`, `modern-sage`, `dark-cinematic`, `songket-maroon`
- `"countdownIso"`: format ISO dengan zona waktu, contoh `"2027-06-20T09:00:00+07:00"`
- `"rsvpWhatsapp"`: opsional — isi nomor WA klien (`628...`) jika konfirmasi RSVP ingin masuk ke WA klien, atau biarkan kosong agar memakai nomor admin di `src/site.json`.
- `"googleSheetsUrl"`: opsional — isi jika memakai Google Sheets untuk ucapan live.

---

## 3. Siapkan & Optimasi Foto (Penting!)
Taruh foto klien di dalam `src/clients/budi-ani/`, lalu panggil dengan path `/budi-ani/nama-file.webp`:
- **Foto sampul, mempelai, & galeri:** kompres ke **WebP** ukuran **≤ 100–150 KB/foto** agar cepat dibuka di sinyal lemah.
- **Khusus `ogImage` (preview WhatsApp):** gunakan **JPG atau PNG** (bukan SVG!), karena WhatsApp & Instagram tidak merender gambar preview SVG.
- **Musik (opsional):** simpan file MP3 ringan (≤ 1–2 MB) di `src/assets/music/` agar bisa dipakai ulang lintas klien.

---

## 4. Preview Lokal Sebelum Tayang
```bash
python3 build.py
python3 -m http.server 8000 -d dist
```
Buka dan cek di mode HP (DevTools mobile view):
- `http://localhost:8000/budi-ani/?to=Budi+Santoso`
- Pastikan nama tamu `?to=` muncul di sampul & otomatis terisi di form RSVP.
- Pastikan tombol **Google Maps** & **Salin Nomor** rekening berjalan.

---

## 5. Kirim Preview → ACC → Tayang
1. Kirim rekaman layar / tangkapan layar ke klien (format pesan ada di `docs/SOP-BISNIS.md`).
2. Setelah klien ACC, push ke GitHub (`git add . && git commit -m "Tambah budi-ani" && git push`).
3. Uji link final `https://moment.wandrone.web.id/budi-ani/` di chat WhatsApp pribadi untuk memastikan preview gambar & judul muncul rapi.
4. Kirim link final + link `https://moment.wandrone.web.id/tools/wa-generator.html` ke klien.
