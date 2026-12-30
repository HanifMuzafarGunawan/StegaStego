Goal: Membuat sebuah website simulasi kriptografi dan steganografi sederhana

Product Requirement:
- Website dengan 2 buah tab (encrypt & decrypt)
- Metode steganografi menyesuaikan rincian pada rincian tab enkripsi
- Sesuaikan tech stack sebutuhnya saja sesuai dengan rincian tab dibawah ini


Rincian Tab encrypt:
- Harus terdapat kolom input foto serta teks yang akan disisipkan 
- Harus terdapat semacam canvas yang dapat digambar oleh user dengan bentuk apapun. Ukuran canvas disesuaikan dengan ukuran pixel gambar yang diupload. Bagian ini dibuat untuk kebutuhan steganografi 
- Metode penginputan steganografi menggunakan LSP dengan pemilihan pixel dari canvas yang sudah digambar oleh user
- Penyisipan teks dengan LSP hanya boleh dilakukan pada pixel yang dipilih dari canvas (jika pixel kurang, maka beritahu user, jika lebih gunakan pixel-pixel awal)
- Simpan pixel-pixel yang digambar pada kanvas untuk nantinya dijadikan password
- Sebelum melakukan penyisipan LSP lakukan caesar chiper sederhana dengan jumlah pixel yang digambar oleh user sebagai chiper key nya (gunakan jumlah seluruh karakter ASCII untuk chiper key nya)
- Jadi, teks yang disisipkan adalah chiper text yang telah dibuat
- Tampilkan: chiper key (jumlah pixel), password (yang digenerate dari pola yang diganbar user pada canvas), dan hasil caesar chiper
- Harus terdapat tombol "Konfirmasi" untuk melakukan proses kriptografi dan steganografi sesuai dengan pola canvas yang diberikan
- Output: stega image yang telah diproses dengan ketentuan diatas
- Flow:
User masuk tab enkripsi >> user input gambar & teks >> sistem menampilkan kanvas >> user menggambar >> sistem mengecek cukup atau tidaknya jumlah pixel yang dipilih pada canvas >> user mengklik tombol "Konfirmasi" >> sistem menghitung jumlah pixel untuk chiper key >> sistem mengubah pola gambar menjadi password >> sistem melakukan kriptografi dan steganografi >> sistem menampilkan chiper key, password, chiper text, dan akses download stega image

Rincian tab dekripsi:
- Harus ada kolom upload gambar (stego image)
- Harus ada input password (pola pixel canvas)
- Output: Plain text yang diinputkan sebelumnya
