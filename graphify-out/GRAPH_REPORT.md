# Graph Report - PROJECT NADIA  (2026-11-30)

## Corpus Check
- 8 files · ~4,412 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 86 nodes · 122 edges · 9 communities (6 shown, 3 thin omitted)
- Extraction: 80% EXTRACTED · 20% INFERRED · 0% AMBIGUOUS · INFERRED: 24 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Spesifikasi Alur & UI
- Konsep Enkripsi Spesifikasi
- Orkestrasi Aplikasi app.js
- Interaksi Kanvas Pola
- Mesin Steganografi LSB
- Caesar Cipher Byte
- Dekripsi & Tujuan Proyek
- Arsitektur Client-Side
- Batasan Simulasi

## God Nodes (most connected - your core abstractions)
1. `CanvasDrawing` - 11 edges
2. `init()` - 8 edges
3. `setStatus()` - 6 edges
4. `handleEncryptImage()` - 6 edges
5. `Canvas Penggambar Pixel (Ukuran Mengikuti Pixel Gambar Upload)` - 5 edges
6. `Tab Enkripsi` - 5 edges
7. `handleDecryptImage()` - 5 edges
8. `Metode Steganografi LSP dengan Pemilihan Pixel Canvas` - 4 edges
9. `Chiper Key (Jumlah Pixel Gambar / Seluruh Karakter ASCII)` - 4 edges
10. `Tampilan Chiper Key, Password, Chiper Text, dan Akses Download Stega Image` - 4 edges

## Surprising Connections (you probably didn't know these)
- `Educational simulation limitations` --semantically_similar_to--> `Educational-disclaimer footer`  [INFERRED] [semantically similar]
  README.md → website/index.html
- `Client-side-only simulation` --conceptually_related_to--> `Browser-only header claim`  [INFERRED]
  README.md → website/index.html
- `Sequential script load order (crypto.js → stego.js → canvas-draw.js → app.js)` --implements--> `File separation principle (single responsibility per file)`  [INFERRED]
  website/index.html → README.md
- `3-bit LSB pixel embedding` --conceptually_related_to--> `Pixel-pattern drawing canvas overlay`  [INFERRED]
  README.md → website/index.html
- `Byte-oriented Caesar cipher (mod 256)` --conceptually_related_to--> `Decryption output display (extracted chiper text and plain text)`  [INFERRED]
  README.md → website/index.html

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Alur Dekripsi Stega Image menjadi Plain Text** — mainproject_tab_dekripsi, mainproject_upload_stega_image, mainproject_input_password_dekripsi, mainproject_plain_text [EXTRACTED 1.00]
- **Alur Kriptografi dan Steganografi pada Tab Enkripsi** — mainproject_canvas_penggambar, mainproject_pengecekan_kecukupan_pixel, mainproject_tombol_konfirmasi, mainproject_chiper_key, mainproject_password_pola_canvas, mainproject_caesar_cipher, mainproject_lsp_steganografi, mainproject_stega_image [EXTRACTED 1.00]
- **Encryption UI flow** — readme_encrypt_flow, website_index_tab_navigation, website_index_encrypt_tab, website_index_encrypt_canvas, website_index_encrypt_outputs [INFERRED 0.75]
- **Decryption UI flow** — readme_decrypt_flow, website_index_decrypt_tab, website_index_decrypt_inputs, website_index_decrypt_outputs [INFERRED 0.75]
- **Client-side simulation stack** — readme_client_side_simulation, readme_separation_of_concerns, website_index_script_load_order, website_index_browser_only_header [INFERRED 0.75]

## Communities (9 total, 3 thin omitted)

### Community 0 - "Spesifikasi Alur & UI"
Cohesion: 0.16
Nodes (12): Byte-oriented Caesar cipher (mod 256), Decryption workflow, Encryption workflow, 3-bit LSB pixel embedding, Payload capacity and pixel-count rules, Decrypt input controls (stega image and STG1 password), Decryption output display (extracted chiper text and plain text), Decrypt panel UI (+4 more)

### Community 1 - "Konsep Enkripsi Spesifikasi"
Cohesion: 0.21
Nodes (14): Alur Proses Tab Enkripsi, Aturan Penyisipan Hanya pada Pixel Terpilih, Caesar Cipher Sederhana, Canvas Penggambar Pixel (Ukuran Mengikuti Pixel Gambar Upload), Chiper Key (Jumlah Pixel Gambar / Seluruh Karakter ASCII), Chiper Text Hasil Caesar Cipher yang Disisipkan, Kolom Input Foto dan Teks yang Akan Disisipkan, Metode Steganografi LSP dengan Pemilihan Pixel Canvas (+6 more)

### Community 2 - "Orkestrasi Aplikasi app.js"
Cohesion: 0.37
Nodes (12): displayCanvasSize(), handleConfirm(), handleDecrypt(), handleDecryptImage(), handleEncryptImage(), imageDataFrom(), init(), initTabs() (+4 more)

### Community 4 - "Mesin Steganografi LSB"
Cohesion: 0.27
Nodes (11): bitAt(), capacityFor(), decodePassword(), embed(), encodePassword(), extract(), fromBase64Url(), pixelsForBytes() (+3 more)

### Community 5 - "Caesar Cipher Byte"
Cohesion: 0.36
Nodes (4): decrypt(), encrypt(), normalizeShift(), transform()

### Community 6 - "Dekripsi & Tujuan Proyek"
Cohesion: 0.40
Nodes (5): Input Password berupa Pola Pixel Canvas, Plain Text yang Diinputkan Sebelumnya (Output Dekripsi), Tab Dekripsi, Kolom Upload Gambar Stego Image, Website Simulasi Kriptografi dan Steganografi Sederhana

## Knowledge Gaps
- **6 isolated node(s):** `Alur Proses Tab Enkripsi`, `Pengecekan Kecukupan Jumlah Pixel yang Dipilih`, `Payload capacity and pixel-count rules`, `Browser-only header claim`, `Sequential script load order (crypto.js → stego.js → canvas-draw.js → app.js)` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 17 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Tab Enkripsi` connect `Konsep Enkripsi Spesifikasi` to `Dekripsi & Tujuan Proyek`?**
  _High betweenness centrality (0.015) - this node is a cross-community bridge._
- **Are the 6 inferred relationships involving `init()` (e.g. with `app.js` and `handleConfirm()`) actually correct?**
  _`init()` has 6 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Alur Proses Tab Enkripsi`, `Pengecekan Kecukupan Jumlah Pixel yang Dipilih`, `Payload capacity and pixel-count rules` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._