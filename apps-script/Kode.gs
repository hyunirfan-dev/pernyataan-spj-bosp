/**
 * Pernyataan Pengguna Asisten SPJ BOSP — server data (Google Apps Script)
 * Halaman web: GitHub Pages. File ini hanya menyimpan data ke Spreadsheet dan PDF ke Drive.
 * Didesain oleh Irfan Andi Gafur, M.Pd.
 *
 * Versi operator: tanpa kode akses. Yang mengisi hanya Operator ARKAS
 * (nama lengkap, asal sekolah, centang pernyataan, tanda tangan).
 * Kata sandi admin diperiksa di server, jadi tidak terlihat oleh pengunjung.
 */
const SANDI_ADMIN = 'GANTI_DENGAN_SANDI_ADMIN';

/**
 * Empat aplikasi yang diberikan setelah pernyataan terkirim.
 * Alamat relatif (unduh/...) = file di repositori GitHub yang sama.
 * Boleh diganti dengan link Google Drive jika ingin file tidak bisa diambil langsung dari GitHub.
 */
const UNDUHAN = [
  { judul: 'SPJ BOSP Reguler', tahun: 2026, ket: 'SSH & SBU Kabupaten Kampar 2026 (bawaan). Untuk SPJ BOSP Reguler tahun anggaran 2026.', url: 'unduh/Asisten-SPJ-BOSP-2026-Umum.html' },
  { judul: 'SPJ BOSP Reguler', tahun: 2027, ket: 'SSH & SBU Kabupaten Kampar 2027 (bawaan), tanda item baru dan harga berubah. Untuk SPJ BOSP Reguler tahun anggaran 2027.', url: 'unduh/Asisten-SPJ-BOSP-2027-Umum.html' },
  { judul: 'SPJ BOS Kinerja', tahun: 2026, ket: 'Khusus dana BOS Kinerja. RKAS per triwulan, Excel SIMPELBOSP memilih 2 triwulan yang berisi.', url: 'unduh/Asisten-SPJ-BOS-Kinerja-2026-Umum.html' },
  { judul: 'SPJ BOSP SMA · Provinsi Riau', tahun: 2026, ket: 'Untuk SMA, SMK, dan SLB di Provinsi Riau. SSH, SBU, dan perjalanan dinas sesuai Pergub Riau.', url: 'unduh/Asisten-SPJ-BOSP-SMA-Provinsi-Riau-2026.html' },
];

const NAMA_SHEET  = 'Pernyataan Operator';   // sheet baru; sheet "Pernyataan" lama tetap utuh sebagai arsip
const NAMA_FOLDER = 'PDF Pernyataan Asisten SPJ BOSP';
const KOLOM = ['Waktu masuk','No. pernyataan','Nama Operator ARKAS','Asal sekolah','Waktu tanda tangan','Setuju','Link PDF'];
const KEY   = ['created','kode','operator_nama','sekolah','waktu_kirim','setuju','pdfUrl'];

/** Halaman web ada di GitHub Pages; Apps Script hanya melayani data (API JSON). */
function doGet() {
  return json_({ ok: true, data: 'Server Pernyataan Asisten SPJ BOSP aktif.' });
}
function doPost(e) {
  try {
    const req = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const fn = { simpan: simpan, adminData: adminData, adminHapus: adminHapus }[req.action];
    if (!fn) throw new Error('Perintah tidak dikenal. Muat ulang halaman (Ctrl+F5).');
    return json_({ ok: true, data: fn.apply(null, req.args || []) });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  }
}
function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/** Jalankan sekali dari editor: membuat sheet, folder PDF, dan meminta izin. */
function siapkan() {
  sheet_(); folder_();
  Logger.log('Siap. Sheet: ' + SpreadsheetApp.getActive().getUrl());
}

function sheet_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(NAMA_SHEET);
  if (!sh) {
    sh = ss.insertSheet(NAMA_SHEET, 0);
    sh.getRange(1, 1, 1, KOLOM.length).setValues([KOLOM]).setFontWeight('bold').setBackground('#13284a').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  }
  return sh;
}
function folder_() {
  const p = PropertiesService.getScriptProperties();
  const id = p.getProperty('FOLDER_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  const f = DriveApp.createFolder(NAMA_FOLDER);
  p.setProperty('FOLDER_ID', f.getId());
  return f;
}

function simpan(d, pdfBase64, namaFile) {
  d = d || {};
  if (String(d.situs || '').trim()) throw new Error('Pengiriman ditolak.'); // isian jebakan robot
  const nama = String(d.operator_nama || '').replace(/\s+/g, ' ').trim();
  const sek  = String(d.sekolah || '').replace(/\s+/g, ' ').trim();
  if (nama.length < 3) throw new Error('Nama lengkap Operator ARKAS belum diisi.');
  if (sek.length < 5)  throw new Error('Asal sekolah belum diisi.');
  if (String(d.setuju) !== 'Ya') throw new Error('Pernyataan belum disetujui.');
  if (!pdfBase64 || pdfBase64.length > 8 * 1024 * 1024) throw new Error('File PDF tidak valid.');

  // batas sederhana: paling banyak 30 kiriman per 10 menit dari semua pengunjung
  const cache = CacheService.getScriptCache();
  const n = Number(cache.get('hit') || 0);
  if (n >= 30) throw new Error('Server sedang sibuk. Coba lagi beberapa menit lagi.');
  cache.put('hit', String(n + 1), 600);

  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const blob = Utilities.newBlob(Utilities.base64Decode(pdfBase64), 'application/pdf',
      String(namaFile || 'Pernyataan.pdf').replace(/[\\/:*?"<>|]/g, '').slice(0, 150));
    const file = folder_().createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    const v = { kode: d.kode, operator_nama: nama, sekolah: sek, waktu_kirim: d.waktu_kirim, setuju: 'Ya' };
    const row = KEY.map(function (k) {
      if (k === 'created') return new Date();
      if (k === 'pdfUrl') return file.getUrl();
      return "'" + String(v[k] || '').slice(0, 300); // tanda ' mencegah rumus/angka diubah
    });
    sheet_().appendRow(row);
    return { unduhan: UNDUHAN, pdfUrl: file.getUrl() };
  } finally { lock.releaseLock(); }
}

function cekAdmin_(pw) {
  Utilities.sleep(400);
  if (String(pw || '') !== SANDI_ADMIN) throw new Error('Kata sandi salah.');
}
function adminData(pw) {
  cekAdmin_(pw);
  const sh = sheet_(); const n = sh.getLastRow();
  if (n < 2) return [];
  return sh.getRange(2, 1, n - 1, KEY.length).getValues().map(function (r) {
    const o = {}; KEY.forEach(function (k, i) { o[k] = r[i] instanceof Date ? r[i].toISOString() : String(r[i]); }); return o;
  }).reverse();
}
function adminHapus(pw, kode) {
  cekAdmin_(pw);
  const sh = sheet_(); const v = sh.getRange(1, 2, sh.getLastRow(), 1).getValues();
  for (let i = v.length - 1; i >= 1; i--) {
    if (String(v[i][0]) === String(kode)) {
      const url = sh.getRange(i + 1, KEY.length).getValue();
      const m = String(url).match(/\/d\/([\w-]+)/); if (m) { try { DriveApp.getFileById(m[1]).setTrashed(true); } catch (e) {} }
      sh.deleteRow(i + 1); break;
    }
  }
  return adminData(pw);
}
