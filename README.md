# Simulasi Kriptografi & Steganografi

Website client-side untuk simulasi **Caesar cipher** dan **steganografi LSB** sesuai spesifikasi di [`MainProject.md`](MainProject.md).

Seluruh proses berjalan di browser. **Tidak perlu Python, backend, atau server.**

---

## 1. Cara Menjalankan

Buka [`index.html`](index.html) langsung di browser modern (Chrome, Firefox, Edge, Safari).

Tidak perlu instalasi dan tidak perlu `npm`. File JS dimuat sebagai script biasa sehingga tetap berjalan lewat `file://`.

---

## 2. Struktur Folder

```text
PROJECT NADIA/
├── MainProject.md              # Spesifikasi kebutuhan (dokumen asli)
├── README.md                   # Dokumentasi implementasi (file ini)
├── index.html                  # Markup UI: tab Encrypt / Decrypt
├── assets/                     # Semua gambar (logo, orang-1/2, logo sponsor)
├── css/
│   └── styles.css              # Seluruh styling (tema, layout, canvas, output)
├── js/
│   ├── crypto.js               # Caesar cipher pada byte + util teks ↔ byte
│   ├── stego.js                # Embed/ekstrak LSB + encode/decode password
│   ├── canvas-draw.js          # Overlay canvas untuk menggambar pola pixel
│   └── app.js                  # Orkestrasi UI dan alur encrypt/decrypt
└── graphify-out/               # Hasil pemetaan knowledge graph dari MainProject.md
    ├── graph.html
    ├── graph.json
    └── GRAPH_REPORT.md
```

### Prinsip pemisahan file

| File | Tanggung jawab |
| --- | --- |
| `index.html` | Hanya struktur dan identitas elemen (`id`) |
| `assets/` | Semua file gambar; header memakai `garuda.png`, `orang-1.webp`, `orang-2.jpg`, footer memakai sisanya |
| `styles.css` | Hanya tampilan, tidak ada logika |
| `crypto.js` | Murni transformasi byte, tidak tahu UI/gambar |
| `stego.js` | Murni bit & pixel, tidak tahu UI/Caesar |
| `canvas-draw.js` | Hanya interaksi gambar pola, tidak tahu kriptografi |
| `app.js` | Satu-satunya tempat menyatukan semuanya |

Dependency dimuat berurutan di `index.html`:
`crypto.js` → `stego.js` → `canvas-draw.js` → `app.js`.

---

## 3. Keputusan Desain

### 3.1 LSP → LSB
Spesifikasi menulis "LSP". Implementasi memakai **LSB (Least Significant Bit)**, metode standar untuk steganografi pixel.

- 3 bit per pixel: bit ke-0 kanal **R, G, B**.
- Kanal **alpha tidak diubah** agar transparansi tidak rusak.
- 1 byte payload = 8 bit = ≈ 2,67 pixel.

### 3.2 Caesar cipher
- Kunci (shift) = **jumlah pixel yang digambar user**, dimodulo 256.
- Cipher bekerja pada **byte 0–255** (`TextEncoder` UTF-8), bukan hanya A–Z.
- Enkripsi: `(byte + shift) % 256`
- Dekripsi: `(byte - shift + 256) % 256`

Ini membuat teks non-ASCII (mis. karakter unicode) tetap dapat dienkripsi dan dikembalikan.

### 3.3 Password pola pixel
Password bukan sekadar teks, melainkan **encode dari daftar index pixel** yang dipilih:

```text
STG1-<base64url(count:uint32 + index1:uint32 + index2:uint32 + ...)>
```

- `STG1-` = versi format, memudahkan validasi di masa depan.
- Index = `y * gambar.lebar + x`.
- Password ditampilkan di hasil enkripsi dalam **kolom teks satu baris** (tidak membungkus panjang ke bawah) dan bisa disalin dengan tombol **Salin password**. Password wajib disimpan untuk dekripsi.

Pendekatan ini dipilih karena menggambar ulang pola identik secara manual tidak realistis.

### 3.4 Kapasitas & aturan pixel
- Header 4 byte menyimpan panjang payload.
- Jika pixel terpilih **lebih banyak** dari kebutuhan → hanya pixel awal yang dipakai (sesuai spesifikasi).
- Jika pixel **kurang** → tombol Konfirmasi menolak dan menampilkan jumlah pixel yang dibutuhkan.

### 3.5 Ukuran canvas
- Resolusi internal canvas = resolusi asli gambar.
- Tampilan CSS di-scale maksimal 640×420 px agar tetap enak dipakai.
- Koordinat pointer dikonversi dengan perbandingan `canvas.width / rect.width`.

---

## 4. Alur Encrypt

```text
Upload gambar
  → gambar dirender ke canvas (resolusi asli)
  → user input teks
  → user menggambar pola (pixel terekam)
  → klik Konfirmasi
  → hitung shift = jumlah pixel
  → Caesar enkrip teks → chiper text
  → validasi kapasitas pixel
  → sisipkan header + chiper text ke LSB pixel terpilih
  → buat password dari daftar pixel
  → tampilkan chiper key, password, chiper text, preview gambar, tautan DOWNLOAD
```

## 5. Alur Decrypt

```text
Upload stega image
  → tempel password STG1-...
  → klik Dekripsi
  → password di-decode → daftar pixel
  → baca header panjang payload dari LSB
  → ekstrak chiper text
  → Caesar dekrip dengan shift = jumlah pixel pada password
  → tampilkan plain text
```

---

## 6. Batasan

- Ini **simulasi edukatif**, bukan sistem keamanan nyata.
- LSB sangat rapuh terhadap resize, compress, atau convert gambar. Simpan stega image dalam format PNG.
- Caesar cipher mudah dipecahkan; jangan dipakai untuk data sensitif.
- Password harus disimpan. Jika hilang, data tidak bisa diekstrak.
- Gambar sangat besar bisa membuat proses getImageData/putImageData terasa lambat.

---

## 7. Pengembangan Selanjutnya (opsional)

- Indikator visual kapasitas (progress bar) saat menggambar.
- Opsi brush size.
- Ekspor/impor password sebagai file `.txt`.
- Mode gelap.
- Unit test untuk `crypto.js` dan `stego.js` (logikanya sudah dipisah sehingga mudah diuji).
