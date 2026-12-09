# Pernyataan Pengguna Asisten SPJ BOSP

Didesain oleh **Irfan Andi Gafur, M.Pd.** · Media pembelajaran: [Ruang Belajar Seru](https://hyunirfan-dev.github.io/ruang-belajarr/)

Situs ini meminta **Operator ARKAS** mengisi nama lengkap dan asal sekolah, mencentang pernyataan, dan membubuhkan tanda tangan. Tanpa kode akses. Setelah terkirim, operator langsung mendapat tautan unduhan empat aplikasi:

| Aplikasi | File di folder `unduh/` |
|---|---|
| Asisten SPJ BOSP Reguler 2026 (Umum) | `Asisten-SPJ-BOSP-2026-Umum.html` |
| Asisten SPJ BOSP Reguler 2027 (Umum) | `Asisten-SPJ-BOSP-2027-Umum.html` |
| Asisten SPJ BOS Kinerja 2026 (Umum) | `Asisten-SPJ-BOS-Kinerja-2026-Umum.html` |
| Asisten SPJ BOSP SMA Provinsi Riau 2026 (SMA/SMK/SLB) | `Asisten-SPJ-BOSP-SMA-Provinsi-Riau-2026.html` |

| Bagian | Tempat |
|---|---|
| Halaman web (pernyataan, admin, file aplikasi) | GitHub Pages (repositori ini) |
| Data pernyataan dan PDF bertanda tangan | Google Spreadsheet (sheet **Pernyataan Operator**) dan Google Drive, lewat Google Apps Script |

## Isi repositori

```
index.html          halaman pernyataan untuk Operator ARKAS (tanpa kode akses)
admin.html          halaman admin: cari, urut, CSV, cetak, hapus
config.js           alamat server Apps Script (API_URL)
unduh/              empat file aplikasi
apps-script/Kode.gs kode server (salinan tanpa kata sandi admin)
robots.txt          meminta mesin pencari tidak mengindeks situs
.nojekyll           agar GitHub Pages menyajikan file apa adanya
```

## Memperbarui situs yang sudah berjalan

### A. Apps Script (server data)
1. Buka Spreadsheet pernyataan → **Ekstensi → Apps Script**.
2. Di `Code.gs`, hapus semua isinya, lalu tempel isi file **Kode.gs siap tempel** (berisi sandi admin; file ini **tidak boleh diunggah ke GitHub**). Klik **Simpan**.
3. Pilih fungsi **siapkan** → **Jalankan** (membuat sheet baru "Pernyataan Operator"; sheet "Pernyataan" lama tetap utuh sebagai arsip).
4. **Terapkan → Kelola deployment → ikon pensil → Versi: Versi baru → Terapkan.** URL `/exec` tetap sama, jadi `config.js` tidak perlu diubah.

### B. GitHub
1. Buka repositori → **Add file → Upload files**.
2. Seret `index.html`, `admin.html`, `README.md`, folder `unduh` (3 file) dan folder `apps-script`. **Jangan** ikut menyeret `config.js` (agar URL server yang sudah diisi tidak tertimpa).
3. **Commit changes**. Tunggu 1–2 menit, lalu buka situs dengan **Ctrl+F5**.

## Pemasangan baru (dari nol)
1. Buat Google Spreadsheet → **Ekstensi → Apps Script** → tempel **Kode.gs siap tempel** → jalankan **siapkan** dan izinkan akses.
2. **Terapkan → Deployment baru → Aplikasi web**; Jalankan sebagai **Saya**; Yang memiliki akses **Siapa saja** → salin URL `/exec`.
3. GitHub: **New repository** (Public) → **uploading an existing file** → seret seluruh isi folder `repo` → Commit.
4. Edit `config.js`: `window.API_URL = 'https://script.google.com/macros/s/AKfycb.../exec';` → Commit.
5. **Settings → Pages** → Branch **main**, folder **/ (root)** → Save. Halaman admin: alamat situs + `admin.html`.

## Mengganti file aplikasi
Unggah file baru ke `unduh/` dengan **nama yang sama persis**. Untuk menambah aplikasi, unggah filenya lalu tambahkan satu baris di `UNDUHAN` pada Kode.gs di Apps Script dan deploy versi baru.

## Catatan keamanan
- Sandi admin hanya disimpan di Apps Script, bukan di GitHub.
- Tanpa kode akses, siapa pun yang membuka laman bisa mengisi pernyataan. Server menolak isian kosong, isian robot (kolom jebakan), dan membatasi 30 kiriman per 10 menit.
- Repositori publik berarti file di `unduh/` tetap bisa diambil langsung oleh orang yang tahu alamatnya. Jika ingin aplikasi hanya didapat setelah tanda tangan, simpan file di Google Drive dan ganti `url` di `UNDUHAN` dengan link Drive.
