# SOP Bisnis & Template Order — WanDrone Moment

Dokumen siap pakai untuk operasional harian **WanDrone Moment** agar pengerjaan cepat, rapi, dan konsisten di **GitHub Pages**.

---

## 1. Format Pesan Order WhatsApp (Kirim ke Calon Klien)

```text
Halo Kak! Terima kasih sudah menghubungi *WanDrone Moment* ✨
Untuk mulai pembuatan undangan digital, mohon isi data berikut ya:

1. Pilihan Paket: (Basic / Premium / Eksklusif)
2. Pilihan Tema: (Elegan Ivory / Modern Sage / Dark Cinematic / Songket Maroon)

*DATA MEMPELAI*
3. Nama Lengkap & Panggilan Pria:
4. Nama Orang Tua Pria:
5. IG Pria (opsional):
6. Nama Lengkap & Panggilan Wanita:
7. Nama Orang Tua Wanita:
8. IG Wanita (opsional):

*JADWAL & LOKASI*
9. Tanggal & Jam Akad:
10. Lokasi & Link Google Maps Akad:
11. Tanggal & Jam Resepsi:
12. Lokasi & Link Google Maps Resepsi:

*TAMBAHAN (opsional)*
13. Amplop Digital (Nama Bank, No. Rek, Atas Nama):
14. Kisah Cinta singkat (tahun - judul - cerita):
15. Foto (kirim sebagai dokumen agar tidak pecah):
    - 1 foto sampul
    - 1 foto pria & 1 foto wanita
    - Maks. 4–12 foto galeri (sesuai paket)
```

---

## 2. Format Pesan Kirim Preview (Sebelum Push ke GitHub)

> **Tips:** Cek dulu lewat preview lokal (`http://localhost:8000/<slug>/`), kirim rekaman layar/screenshot ke klien untuk ACC, baru push ke GitHub.

```text
Halo Kak, draf undangan digitalnya sudah selesai kami siapkan 🎉
Berikut tampilan preview awalnya.

Mohon bantu cek dengan teliti:
- Ejaan nama & gelar mempelai
- Nama orang tua
- Hari, tanggal, jam & lokasi
- Nomor rekening amplop digital

Jika sudah sesuai semua, kami langsung terbitkan link resminya ya.
```

---

## 3. Format Pesan Kirim Link Final

```text
Alhamdulillah, undangan digital Kakak sudah resmi tayang ✨

🔗 Link Undangan Utama:
https://moment.wandrone.web.id/{slug}/

🔗 Contoh Link Nama Tamu Personal:
https://moment.wandrone.web.id/{slug}/?to=Budi+Santoso

🛠️ Alat Generator Link WhatsApp (otomatis bikin pesan ke banyak tamu):
https://moment.wandrone.web.id/tools/wa-generator.html

Terima kasih sudah mempercayakan momen spesialnya kepada *WanDrone Moment*!
```

---

## 4. Ide Konten Promosi Awal (IG Reels / TikTok / WA Status)

1. **Showcase 4 Tema dalam 15 Detik:** Rekam layar buka undangan *Elegan Ivory → Modern Sage → Dark Cinematic → Songket Maroon*.
2. **POV Pengantin Palembang:** "Nikahan adat Palembang tapi undangannya tetap modern & mewah?" → tampilkan tema *Songket Maroon*.
3. **Fitur Nama Tamu Otomatis:** Tunjukkan 1 link berubah otomatis jadi 100 nama tamu berbeda pakai `wa-generator.html`.
4. **Bundle Spesial WanDrone:** "Pesan dokumentasi drone WanDrone, dapat harga spesial / bonus undangan digital *WanDrone Moment*!"
5. **Tips Cepat:** "Jangan kirim PDF berat lagi di WA, pakai undangan ringan sekali klik langsung kebuka Maps & RSVP."

---

## 5. Checklist Sebelum Publish ke GitHub Pages

- [ ] Revisi semua ejaan & foto di **lokal dulu** (`python3 build.py && python3 -m http.server 8000 -d dist`).
- [ ] Kompres semua foto klien ke **WebP** (≤ 100–150 KB/foto).
- [ ] Pastikan `ogImage` memakai **JPG/PNG** (bukan SVG) agar preview WA muncul.
- [ ] Pastikan `"isDemo": false` di `data.json` klien agar otomatis diberi `noindex`.
- [ ] Push ke branch `main` (`git add . && git commit -m "Tambah <slug>" && git push`), lalu cek preview link di chat WA pribadi.
