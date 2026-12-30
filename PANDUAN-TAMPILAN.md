# Panduan Mengubah Tampilan

File yang diubah: **`css/styles.css`** saja. File HTML dan JS tidak perlu disentuh untuk urusan warna/font.

Tampilan saat ini: **Tema Merah Garuda** — latar merah, teks kuning, panel kotak tajam, tanpa strip aksen, logo Garuda di atas, judul `<h2>` dan semua tombol di tengah.

---

## 1. Aturan emas

Semua warna, font, dan ukuran dikumpulkan di **blok `:root`** di bagian atas `styles.css`.

```css
:root {
  --bg: #8e0e0e;        /* <-- ubah di sini */
  --accent: #d32f2f;    /* <-- ubah di sini */
  ...
}
```

Cara pakai:

1. Buka `css/styles.css`.
2. Cari blok `:root { ... }`.
3. Ganti nilai setelah titik koma.
4. Simpan, lalu refresh browser (`Ctrl+R` / `Cmd+R`).

> Jangan mengubah aturan di bawah blok `:root` kecuali Anda ingin mengubah **tata letak**. Semua aturan di bawahnya sudah memakai `var(--nama)`, jadi otomatis mengikuti nilai di `:root`.

---

## 2. Daftar variabel

### Warna

| Variabel | Fungsi | Default (Merah Garuda) |
| --- | --- | --- |
| `--bg` | Latar seluruh halaman | `#8e0e0e` |
| `--surface` | Latar kartu, panel, input | `#a51212` |
| `--surface-alt` | Latar area canvas & placeholder | `#780b0b` |
| `--text` | Warna teks utama | `#ffeb3b` |
| `--muted` | Teks petunjuk/catatan | `#ffe082` |
| `--border` | Garis tepi kartu & input | `#c62828` |
| `--accent` | Semua tombol & tab (merah) | `#d32f2f` |
| `--accent-dark` | Warna tombol saat di-hover / tab aktif | `#b71c1c` |
| `--accent-soft` | Latar header | `#a51212` |
| `--on-accent` | Warna teks di atas tombol (kuning) | `#ffeb3b` |
| `--success` | Teks pesan berhasil | `#ffeb3b` |
| `--success-bg` | Latar pesan berhasil | `#4e0d0d` |
| `--error` | Teks pesan error | `#ffeb3b` |
| `--error-bg` | Latar pesan error | `#5d0a0a` |
| `--code-bg` | Latar password & chiper text | `#6b0f0f` |

### Tipografi & bentuk

| Variabel | Fungsi | Default |
| --- | --- | --- |
| `--font` | Font seluruh aplikasi | `system-ui, ...` |
| `--font-mono` | Font password/kode | `ui-monospace, ...` |
| `--ukuran-judul` | Ukuran `<h1>` | `1.75rem` |
| `--ukuran-h2` | Ukuran `<h2>` kartu | `1.1rem` |
| `--ukuran-kecil` | Teks petunjuk & kode | `0.85rem` |
| `--radius` | Sudut panel & tab → `0px` = kotak tajam | `0px` |
| `--radius-sm` | Sudut input, tombol, status | `0px` |
| `--max-width` | Lebar maksimal halaman | `960px` |
| `--shadow` | Bayangan kartu (dimatikan) | `none` |
| `--app-logo-width` | Lebar logo Garuda | `150px` |
| `--contoh-img-width` | Lebar masing-masing gambar `orang-1` & `orang-2` | `200px` |
| `--contoh-img-gap` | Jarak antara kedua gambar contoh | `12px` |
| `--sponsor-img-height` | Tinggi tiap logo sponsor di footer | `56px` |
| `--sponsor-img-gap` | Jarak antar logo sponsor | `16px` |

---

## 3. Preset siap pakai

Di dalam `styles.css` sudah ada tiga preset di komentar. Tinggal salin nilai-nilainya ke `:root`.

### A. Merah Garuda (default)
```css
--bg:#8e0e0e; --surface:#a51212; --surface-alt:#780b0b;
--text:#ffeb3b; --muted:#ffe082; --border:#c62828;
--accent:#d32f2f; --accent-dark:#b71c1c; --accent-soft:#a51212;
--on-accent:#ffeb3b; --code-bg:#6b0f0f;
--success:#ffeb3b; --success-bg:#4e0d0d; --error:#ffeb3b; --error-bg:#5d0a0a;
--radius:0px; --radius-sm:0px; --shadow:none;
```

### B. Terminal Hijau (gelap)
```css
--bg:#0f1720; --surface:#16212b; --surface-alt:#111c25;
--text:#d6e2ea; --muted:#8ba0ae; --border:#283642;
--accent:#22c55e; --accent-dark:#16a34a; --accent-soft:#123024;
--on-accent:#06210f; --code-bg:#0b141b;
--success:#22c55e; --success-bg:#123024;
--error:#f87171; --error-bg:#3a1d1d;
--shadow:0 8px 24px rgba(0,0,0,0.35);
```

### C. Kertas Hangat
```css
--bg:#f3eee5; --surface:#fffdf8; --surface-alt:#f8f3e9;
--text:#3b3128; --muted:#7a6a58; --border:#ddd2bf;
--accent:#b45309; --accent-dark:#92400e; --accent-soft:#f6e7cd;
--on-accent:#fffaf0; --code-bg:#efe7d8;
--success:#166534; --success-bg:#dcf2e4;
--error:#9f1239; --error-bg:#fbe4ea;
```

---

## 4. Contoh modifikasi umum

### Ubah nuansa merah tombol
```css
--accent: #b71c1c;
--accent-dark: #880e0e;
```

### Kembalikan sudut melengkung
```css
--radius: 10px;
--radius-sm: 6px;
```

### Ubah ukuran logo
Di `:root`, ubah satu baris ini:
```css
--app-logo-width: 150px;   /* nilai saat ini */
```

### Ubah ukuran dua gambar contoh (orang-1 & orang-2)
Di `:root`, ubah satu baris ini:
```css
--contoh-img-width: 200px;   /* nilai saat ini, tinggi otomatis mengikuti rasio */
```
Ukuran asli kedua gambar: **500×631 px**. Dengan lebar `200px`, tingginya jadi ≈ `252px`.

Mengubah jarak antar keduanya:
```css
--contoh-img-gap: 20px;      /* default: 12px */
```

Kalau ingin menentukan **tinggi** alih-alih lebar, ubah aturan `.contoh-images img`:
```css
.contoh-images img:not(.app-logo) {
  width: auto;
  height: 160px;   /* lebar otomatis mengikuti rasio */
}
```

### Pakai font lokal / Google Font
Tambahkan di `<head>` `index.html`:
```html
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700&display=swap" rel="stylesheet" />
```
Lalu di `:root`:
```css
--font: "Space Grotesk", system-ui, sans-serif;
```

### Ubah ukuran logo sponsor di footer
Di `:root`:
```css
--sponsor-img-height: 56px;  /* default: 56px */
--sponsor-img-gap: 16px;     /* jarak antar logo */
```

### Halaman lebih lebar
```css
--max-width: 1200px;
```

### Kembalikan bayangan kartu
```css
--shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
```

---

## 5. Catatan tata letak yang sudah diterapkan

Bagian ini ada di luar `:root`. Ubah hanya kalau ingin menggeser posisi:

| Aturan | Efek |
| --- | --- |
| `.app-header { text-align: center; }` | Logo + teks header di tengah |
| `.app-logo { margin: 0 auto 12px; }` | Logo di tengah, di atas judul |
| `.contoh-images { display: flex; justify-content: center; }` | Gambar orang + logo berdampingan dan di tengah |
| `.contoh-images img:not(.app-logo)` | Ukuran dua gambar orang tidak menimpa ukuran logo |
| `.card h2, .card h3 { text-align: center; }` | Judul tiap kartu di tengah |
| `.hint--center { text-align: center; }` | Petunjuk "Pixel yang digambar..." di tengah (kelas ditambahkan di `index.html`) |
| `.tabs { justify-content: center; }` | Tab Encrypt/Decrypt di tengah |
| `.actions { text-align: center; }` | Tombol Konfirmasi/Dekripsi di tengah |
| `.canvas-toolbar { justify-content: center; }` | Tombol "Hapus pola" di tengah |
| `.canvas-scroll { text-align: center; }` | Gambar di area gambar pola di tengah setelah di-upload |
| `.result-block { text-align: center; }` | Gambar hasil & tautan DOWNLOAD di tengah |
| `.result-block img { margin: 0 auto; }` | Preview stega image tepat di tengah |
| `.download-link` | Tulisan **DOWNLOAD** tebal + garis bawah, tanpa panel/tombol |
| `.password-row` / `.password-field` | Password tampil sebagai kolom teks satu baris + tombol salin; tidak menumpuk ke bawah |
| `.sponsor-title` / `.sponsor-images` | Teks **Disponsori oleh:** di tengah, logo sponsor berbaris rapi di bawahnya |

Strip aksen sudah dihapus dari:
- `.app-header` (dulu garis kiri)
- `.card--output` (dulu garis kiri kartu hasil)
- `.tab-button.is-active` (dulu garis bawah)

Semua tombol — termasuk tab, tombol aksi, tombol ghost, dan tombol pilih file — memakai `--accent` (merah) dengan teks `--on-accent` (kuning).

---

## 6. Tips

- Gunakan **DevTools** browser (`F12`) → pilih elemen → panel *Styles* → klik nilai warna untuk mencoba warna langsung sebelum menyalin ke CSS.
- Pasangan warna teks/latar harus cukup kontras. Teks kuning di latar merah tua sudah cukup jelas; mengubah keduanya ke warna terang akan sulit dibaca.
- Kalau ingin kembali ke tampilan awal, cukup kembalikan nilai `:root` ke preset **A**.
- Perubahan CSS tidak memengaruhi logika enkripsi/steganografi sama sekali.
