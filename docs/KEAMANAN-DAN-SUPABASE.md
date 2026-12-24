# Keamanan Data & Rencana Upgrade Supabase

Panduan ringkas menjaga data klien tetap aman di **GitHub Pages** dan langkah upgrade ke **Supabase** saat order sudah rutin.

---

## 1. Aturan Aman di GitHub Pages (Repo Public)
Karena GitHub Pages di paket Free memakai repository **Public**, anggap semua file di dalam repo dapat dibaca publik:
- **Boleh di repo:** nama acara/mempelai yang memang dicetak di undangan, tanggal, alamat gedung/venue, link Google Maps, foto pilihan klien, dan nomor rekening amplop digital (jika klien menyetujui).
- **Jangan pernah di repo:** password, API key privat (`service_role`), data KTP, atau daftar nomor telepon tamu.
- **Privasi dari mesin pencari:** `build.py` otomatis menyisipkan `<meta name="robots" content="noindex, nofollow">` pada setiap undangan dengan `"isDemo": false`.

---

## 2. Kapan Sebaiknya Naik ke Supabase?
Pindah RSVP ke **Supabase (Free Tier — Rp0)** ketika:
- Anda sudah rutin menerima order dan ingin ucapan tamu **tersimpan permanen & tampil *live***.
- Ingin rekap jumlah tamu hadir/tidak hadir rapi & mudah diekspor CSV untuk klien.
- Ingin memisahkan penyimpanan foto klien dari repo GitHub (kuota gratis Storage 1 GB).

> **Catatan Free Tier Supabase:** Proyek gratis otomatis **pause** jika tidak ada aktivitas selama **7 hari**. Data tidak hilang — cukup klik *Resume* di dashboard Supabase.

---

## 3. Contoh Skema Aman Supabase (Tabel `rsvps` + RLS)
Jalankan di **SQL Editor** Supabase saat Anda siap mengaktifkannya:

```sql
create table public.rsvps (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  nama text not null check (char_length(nama) between 1 and 100),
  kehadiran text not null check (kehadiran in ('Hadir', 'Tidak Hadir', 'Ragu-ragu')),
  jumlah integer not null default 1 check (jumlah between 1 and 10),
  ucapan text not null check (char_length(ucapan) between 1 and 500),
  created_at timestamptz not null default now()
);

alter table public.rsvps enable row level security;

-- Pengunjung boleh membaca ucapan publik
create policy "Public read wishes"
  on public.rsvps for select
  using (true);

-- Pengunjung boleh mengirim RSVP baru (tidak bisa edit/hapus)
create policy "Public insert rsvp"
  on public.rsvps for insert
  with check (true);
```

### Aturan Kunci API
- **`anon` / publishable key:** boleh dipakai di frontend JavaScript **hanya karena RLS sudah aktif**.
- **`service_role` key:** **JANGAN PERNAH** ditaruh di kode frontend atau di-push ke GitHub.

---

## 4. Backup Data
Setelah acara klien selesai, ekspor tabel `rsvps` (filter berdasarkan `slug` klien) menjadi **CSV** dan kirimkan ke klien sebagai arsip ucapan & daftar tamu.
