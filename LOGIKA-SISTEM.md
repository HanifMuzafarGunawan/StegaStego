# Logika Sistem & Penjelasan File JavaScript

Dokumen ini menjelaskan **bagaimana sistem berpikir**, bukan hanya apa yang ditampilkan.
Untuk urusan warna/tampilan, lihat [`PANDUAN-TAMPILAN.md`](PANDUAN-TAMPILAN.md).

---

## 1. Gambaran besar

Aplikasi ini melakukan dua alur yang saling bertolak belakang:

```
ENKRIPSI
Teks + Gambar + Pola gambar user
   → Caesar cipher (kunci = jumlah pixel)
   → sisipkan bit ke LSB pixel terpilih
   → stega image + password

DEKRIPSI
Stega image + password
   → baca bit dari LSB pixel sesuai password
   → Caesar cipher balik
   → teks asli
```

Semua berjalan di browser. Tidak ada server, tidak ada database, tidak ada Python.

---

## 2. Tanggung jawab tiap file

| File | Tugas utama | Tidak boleh melakukan |
| --- | --- | --- |
| `index.html` | Struktur elemen & `id` | Logika / warna |
| `css/styles.css` | Tampilan (semua warna di `:root`) | Logika |
| `js/crypto.js` | Ubah byte dengan Caesar cipher | Tahu soal gambar/UI |
| `js/stego.js` | Sisip/ekstrak bit LSB + password | Tahu soal Caesar/UI |
| `js/canvas-draw.js` | Rekam pixel yang digambar user | Tahu soal kriptografi |
| `js/app.js` | Menyatukan semuanya + event UI | — |

Urutan pemuatan di `index.html` **wajib**:

```html
<script src="js/crypto.js"></script>      <!-- 1. paling dasar -->
<script src="js/stego.js"></script>       <!-- 2. pakai konsep bit -->
<script src="js/canvas-draw.js"></script> <!-- 3. input dari user -->
<script src="js/app.js"></script>         <!-- 4. pakai ketiganya -->
```

---

## 3. `crypto.js` — Caesar cipher byte-level

Diekspos sebagai `window.StegoCrypto`.

### Kenapa byte, bukan huruf A–Z?
Teks dienkripsi ke **UTF-8** dulu. Satu karakter Unicode bisa jadi beberapa byte. Kalau cipher hanya menggeser A–Z, karakter seperti `🔐` atau `é` akan rusak. Karena itu cipher bekerja pada **nilai byte 0–255**.

### Fungsi

| Fungsi | Penjelasan |
| --- | --- |
| `normalizeShift(shift)` | Memastikan `shift` adalah angka bulat 0–255. Rumus: `((trunc(shift) % 256) + 256) % 256`. Kalau bukan angka → error. |
| `transform(bytes, shift, direction)` | Mesin utama. `direction = 1` → enkripsi `(byte + shift) & 255`. `direction = -1` → dekripsi `(byte - shift + 256) & 255`. Operator `& 255` memastikan hasil tetap 0–255. |
| `encrypt(bytes, shift)` | Panggil `transform(..., 1)`. |
| `decrypt(bytes, shift)` | Panggil `transform(..., -1)`. |
| `textToBytes(text)` | `new TextEncoder().encode(text)` → UTF-8 bytes. |
| `bytesToText(bytes)` | `new TextDecoder().decode(bytes)` → string. |
| `toHex(bytes)` | Format tampilan: `41 7b 9c ...` supaya chiper text bisa dibaca manusia. |

### Contoh
`shift = 3`, byte `65` ('A') → enkripsi jadi `68` ('D'), dekripsi balik ke `65`.

---

## 4. `stego.js` — inti steganografi

Diekspos sebagai `window.StegoCore`.

### Konstanta
```js
BITS_PER_PIXEL = 3   // bit ke-0 dari kanal R, G, B
HEADER_BYTES   = 4   // 4 byte untuk menyimpan panjang payload
PASSWORD_PREFIX = 'STG1-'
```

### Struktur data gambar
`ImageData.data` adalah array panjang `lebar × tinggi × 4`:
```
[R, G, B, A, R, G, B, A, ...]
```
Index pixel ke-`p` mulai di `p * 4`. Kanal alpha (`+3`) **tidak pernah diubah**.

### Representasi bit
Bit ditulis **MSB-first** (bit paling kiri duluan):
```
byte 0b10110010 → bit[0]=1, bit[1]=0, bit[2]=1, ...
```
`bitAt(byte, index) = (byte >> (7 - index)) & 1`

### Fungsi

| Fungsi | Penjelasan |
| --- | --- |
| `writeBits(imageData, pixels, bytes, bitCount)` | Tulis bit ke LSB tiap pixel. `data[i] = (data[i] & 0xfe) \| bit` — `0xfe` = `11111110`, jadi bit terakhir dibersihkan lalu diisi. |
| `readBits(imageData, pixels, bitCount)` | Baca bit terakhir tiap kanal: `data[i] & 1`, lalu kumpulkan jadi byte. |
| `capacityFor(n)` | `(n × 3 ÷ 8) - 4` byte. Alasan `-4`: 4 byte dipakai header. |
| `pixelsForBytes(n)` | Kebalikan: `ceil(((4 + n) × 8) ÷ 3)` pixel. |
| `embed(imageData, pixels, payload)` | Buat header panjang payload, gabungkan `header + payload`, cek cukup tidaknya pixel, tulis bit. Kalau pixel lebih banyak → pakai `pixels.slice(0, needed)` (pixel awal). |
| `extract(imageData, pixels)` | Baca 32 bit pertama → panjang payload. Validasi panjang wajar. Lalu baca `(4 + panjang) × 8` bit dan buang 4 byte header. |
| `toBase64Url` / `fromBase64Url` | `btoa`/`atob` + ganti `+`→`-`, `/`→`_`, buang `=`, supaya password aman disalin. |
| `encodePassword(pixels, w, h)` | Password = `STG1-` + base64url dari `[jumlahPixel:4 byte][indexPixel:4 byte × N]`. Angka pakai **big-endian**. |
| `decodePassword(password, w, h)` | Balikkan: cek prefix, cek panjang konsisten, cek tiap index < `lebar × tinggi`. |

### Kenapa password berisi daftar pixel?
Saat dekripsi, sistem **harus tahu pixel mana yang dipakai**. Tidak mungkin menebak dari gambar saja. Menggambar ulang pola dengan tangan juga tidak akan identik. Maka daftar index pixel disimpan sebagai password.

### Kenapa index pixel diurutkan?
`canvas-draw.js` mengembalikan `getPixels()` yang sudah `sort()`. Ini membuat:
- urutan penyisipan deterministik,
- password selalu sama untuk pola yang sama,
- enkripsi dan dekripsi memakai urutan yang identik.

---

## 5. `canvas-draw.js` — merekam pola user

Diekspos sebagai `window.CanvasDrawing` (sebuah class).

### Ide kunci
Canvas overlay beresolusi **sama persis** dengan gambar. Jadi **1 pixel canvas = 1 pixel gambar**. Koordinat yang terekam langsung dipakai `stego.js`.

### Fungsi / method

| Method | Penjelasan |
| --- | --- |
| `constructor(canvas, onChange)` | Siapkan context, `pixels = new Set()`, pasang event `pointerdown`/`pointermove` di canvas dan `pointerup`/`pointercancel` di window. |
| `setImageSize(w, h)` | Set ukuran internal canvas, hitung `brushRadius = max(2, round(max(w,h)/250))`, lalu `clear()`. |
| `clear()` | Kosongkan Set dan hapus gambar overlay. Panggil `onChange(0)`. |
| `getPixels()` | `Array.from(Set).sort((a,b) => a-b)` → daftar index terurut. |
| `_toCanvasPoint(event)` | Konversi koordinat mouse dari CSS ke koordinat canvas: `(clientX - rect.left) × (canvas.width / rect.width)`. Penting karena canvas di-scale CSS. |
| `_addDisc(cx, cy)` | Tambahkan semua pixel dalam radius kuas ke Set. Syarat: `dx² + dy² ≤ r²`. |
| `_paintSegment(from, to)` | Interpolasi garis antara dua titik supaya gerakan cepat tidak meninggalkan celah. Juga menggambar garis merah semi-transparan sebagai umpan balik visual. |
| `_onPointerDown / Move / Up` | Mulai/selesai menggambar, simpan titik terakhir, panggil `onChange` tiap kali jumlah pixel berubah. |

### Kenapa `Set`?
Satu pixel bisa disentuh berkali-kali saat menggambar. `Set` otomatis mencegah duplikat.

---

## 6. `app.js` — orkestrasi

File ini satu-satunya yang mengenal semua file lain.

### State global
```js
state.drawing          // instance CanvasDrawing
state.encryptImageData // ImageData gambar asli (tab encrypt)
state.decryptImageData // ImageData stega image (tab decrypt)
state.stegoUrl         // object URL hasil download, di-revoke sebelum diganti
```

### Fungsi bantu

| Fungsi | Penjelasan |
| --- | --- |
| `setStatus(el, msg, type)` | Tulis pesan ke div status. `type` = `success`/`error`/`info` → menambah kelas CSS `is-*`. |
| `loadImage(file)` | Baca file pakai `URL.createObjectURL`, resolve saat `onload`, reject saat `onerror`. |
| `imageDataFrom(img)` | Gambar ke canvas sementara lalu `getImageData()`. Dipakai tab dekripsi. |
| `displayCanvasSize(w,h)` | Hitung skala tampilan: `min(1, 640/w, 420/h)`. Resolusi internal tetap asli, hanya CSS yang diperkecil. |

### Alur Encrypt

| Fungsi | Langkah |
| --- | --- |
| `initTabs()` | Pasang event klik tab. Ganti `is-active`, `aria-selected`, dan `hidden` panel. |
| `updateEncryptInfo()` | Tampilkan: jumlah pixel terpilih, kapasitas byte, kebutuhan pixel untuk teks saat ini. Dipanggil saat teks berubah dan saat pola berubah. |
| `handleEncryptImage(e)` | Muat gambar → gambar ke `imageCanvas` → simpan `ImageData` → atur ukuran `drawCanvas` → tampilkan canvas. |
| `handleConfirm()` | 1) Validasi gambar/teks/pola. 2) `plainBytes = textToBytes(teks)`. 3) `shift = pixelCount % 256`. 4) `cipherBytes = encrypt(...)`. 5) Cek kapasitas. 6) Salin `ImageData` ke array baru (jangan mengubah asli). 7) `embed(...)`. 8) `encodePassword(...)`. 9) `toBlob(...)` → `showEncryptResult()`. |
| `showEncryptResult(...)` | Isi chiper key, password (ke `.value` kolom teks), chiper text; pasang preview & link download; tampilkan kartu hasil. |
| `copyPassword()` | Salin isi kolom password ke clipboard. Pakai `navigator.clipboard` bila tersedia, otherwise fallback `document.execCommand('copy')` untuk `file://`. Label tombol berubah jadi `Tersalin ✓` selama 1,5 detik. |

### Alur Decrypt

| Fungsi | Langkah |
| --- | --- |
| `handleDecryptImage(e)` | Muat stega image → simpan `ImageData`. |
| `handleDecrypt()` | 1) `decodePassword(...)` → daftar pixel. 2) `shift = jumlahPixel % 256`. 3) `extract(...)` → chiper bytes. 4) `decrypt(...)` → plain bytes. 5) `bytesToText(...)` → tampilkan. |

### Inisialisasi
`init()` dipanggil saat `DOMContentLoaded`. Membuat `CanvasDrawing`, memasang semua event listener, lalu panggil `updateEncryptInfo()` sekali.

---

## 7. Alur data ringkas

```
[User gambar pola]
   canvas-draw.js  →  Set<index pixel>  →  getPixels() terurut
                            │
              ┌─────────────┼──────────────┐
              ▼             ▼              ▼
        jumlah pixel   daftar index   lokasi sisipan
              │             │              │
              ▼             ▼              ▼
        shift Caesar   password STG1-   stego.js embed()
              │                              │
              ▼                              ▼
        crypto.js encrypt()          ImageData baru
              └──────────┬───────────────────┘
                         ▼
                  toBlob() → PNG → download
```

Dekripsi membalik rantai ini dengan password sebagai "peta" lokasi pixel.

---

## 8. Aturan penting yang harus dijaga

1. **Jangan ubah urutan script** di `index.html`.
2. **Jangan mengubah `STG1-`** tanpa mengubah `decodePassword` juga — password lama akan ditolak.
3. **Jangan hapus sorting di `getPixels()`** — enkripsi dan dekripsi akan beda urutan.
4. **Jangan menulis ke `state.encryptImageData` langsung** — selalu salin dulu dengan `new Uint8ClampedArray(...)` di `handleConfirm()`.
5. **Jangan menyimpan stega image sebagai JPG** — kompresi merusak bit LSB.
6. **Jangan menambah kanal alpha ke `writeBits`** — transparansi akan berubah dan hasil terlihat aneh.

---

## 9. Cara mengembangkan dengan aman

| Keinginan | File yang diubah |
| --- | --- |
| Ubah warna/font | `css/styles.css` → blok `:root` |
| Ubah tampilan kolom password | `css/styles.css` → `.password-row` / `.password-field` |
| Ubah ukuran kuas | `canvas-draw.js` → `brushRadius` di `setImageSize()` |
| Ubah format password | `stego.js` → `encodePassword` **dan** `decodePassword` |
| Tambah algoritma cipher lain | `crypto.js` + panggil di `app.js` |
| Tambah fitur UI | `index.html` + `app.js` (daftar `el`), CSS di `styles.css` |
| Tambah progress bar kapasitas | `app.js` → `updateEncryptInfo()` |

---

## 10. Masalah umum

| Gejala | Penyebab | Solusi |
| --- | --- | --- |
| Plain text hasil dekripsi acak | Password salah / gambar di-compress | Pakai password asli & file PNG |
| Tombol Konfirmasi bilang pixel kurang | Terlalu sedikit pixel digambar | Gambar lebih banyak atau persingkat teks |
| Canvas tidak muncul | Gambar belum dimuat | Upload gambar dulu |
| `STG1-...` tidak dikenal | Password terpotong saat disalin | Salin seluruh isi kolom password |
| Posisi gambar tidak pas saat diklik | CSS canvas di-scale | Sudah ditangani `_toCanvasPoint()` — jangan dihapus |
