# ReloITB — Prototipe Aplikasi Web WI2011 (Agama Islam) ITB

**ReloITB** adalah prototipe aplikasi web mobile-first tanpa dependensi eksternal (*zero-dependency*) untuk proyek akhir mata kuliah **WI2011 (Agama Islam)** ITB. Aplikasi ini berfokus pada pengurangan *food waste* dan peningkatan akses pangan bergizi serta terjangkau bagi mahasiswa di sekitar kampus ITB dan Bandung.

## Fitur Utama

1. **Berbagi Pangan (Too Good To Go-style Board)**
   - Daftar pangan berlebih di area ITB & Bandung (Ganyang, GKU Barat, Kantin Salman, Simpang Dago, Tamansari, Campus Center).
   - Filter kategori (`Makanan Matang`, `Snack`, `Bahan Segar`) serta lencana terverifikasi opsional **Event Kampus** (`Verified • Event Kampus`), unggahan foto opsional, waktu unggah relatif (*uploaded-time*), dan pinpoint lokasi **Google Maps**.
   - **Klaim Porsi** dengan kode klaim unik (`RLO-XXXX`), daftar periksa pengambilan, tautan WhatsApp penyedia, tautan Google Maps, dan pembaruan statistik dampak secara langsung.
   - **+ Bagikan Makanan** agar panitia acara, kantin, atau mahasiswa dapat menambahkan penawaran pangan baru lengkap dengan foto opsional, koordinat/tautan Google Maps, dan opsi penanda **Event Kampus** (tersimpan di `localStorage` atau sinkron ke backend API).

2. **Olahan Sisa & Gizi (Kos-Friendly Matcher)**
   - Pemilih bahan sisa multi-pilih (`Karbohidrat`, `Protein`, `Sayur & Buah`).
   - Peringkat resep otomatis berdasarkan persentase kecocokan bahan, filter alat masak (`Teflon` / `Rice Cooker`), label gizi **Isi Piringku**, estimasi kalori, gram limbah yang diselamatkan, serta tombol **"Saya Masak Ini!"**.

3. **Simpan & Edukasi**
   - Panduan umur simpan 8 kategori bahan pangan kos (termasuk perbedaan **Best Before vs Expired Date**) dengan pencarian cepat.
   - Landasan nilai Islam (QS. Al-A'raf: 31, QS. Al-Isra': 26-27, QS. Al-Ma'un: 1-3, HR. Muslim).
   - Jajak pendapat cepat (*Quick Poll*) interaktif dan tombol CTA menuju **Google Form Survei**.

---

## Cara Preview di Lokal (Laptop)

Karena tidak membutuhkan `npm install` atau *build step*, tim dapat langsung menjalankannya dengan dua cara:

### Opsi A — Menggunakan Python (Direkomendasikan)
Buka terminal di folder `reloitb`, lalu jalankan:
```bash
python -m http.server 8000
```
Kemudian buka browser dan kunjungi:
`http://localhost:8000`

### Opsi B — Buka Langsung File HTML
Klik dua kali file `index.html` untuk membukanya langsung di browser (Chrome/Edge/Firefox).

> **Tip presentasi:** Tekan `F12` -> klik ikon perangkat (*Toggle Device Toolbar*) di browser untuk menampilkan tampilan seluler yang rapi saat demo kelas.

---

## Cara Mengganti Tautan Google Form Survei

1. Buka file `data.js`.
2. Cari bagian `CONFIG` di baris paling atas:
   ```js
   CONFIG: {
     googleFormUrl: "https://forms.gle/CONTOH-SURVEI-RELOITB",
     ...
   }
   ```
3. Ganti URL tersebut dengan tautan Google Form asli milik kelompok kalian, lalu simpan.

### Catatan Opsional Backend (Jika Ingin Data Antar-Pengguna Tersinkron)
Saat ini prototipe menggunakan `localStorage` browser (cukup untuk demo dan uji coba mandiri). Jika ingin form `+ Bagikan Makanan` atau klaim tersimpan terpusat di cloud, tim STEI dapat menambahkan `fetch()` ke:
- **Google Apps Script Web App** (menulis baris langsung ke Google Sheets gratis), atau
- **Firebase Realtime Database / Firestore**.

---

## Cara Deploy Gratis dalam 30 Detik

Pilih salah satu layanan gratis berikut (tidak perlu kartu kredit):

1. **Netlify Drop (Paling Cepat)**
   - Buka `https://app.netlify.com/drop`
   - Tarik (*drag & drop*) seluruh folder `reloitb` ke halaman tersebut.
   - Link HTTPS langsung aktif dan siap dibagikan ke responden!

2. **GitHub Pages**
   - Upload seluruh isi folder (`index.html`, `styles.css`, `data.js`, `app.js`, `README.md`) ke repositori GitHub.
   - Masuk ke **Settings -> Pages -> Source: Deploy from a branch (`main` / `/root`)**.
   - Situs akan terbit di `https://<username>.github.io/<nama-repo>/`.

3. **Vercel**
   - Jalankan `npx vercel` di dalam folder proyek atau impor repositori GitHub melalui dashboard Vercel (framework preset: *Other* / *Static*).
