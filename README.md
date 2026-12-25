# Situs Auliya Ulil

Situs konsep untuk Praktik Psikolog Auliya Ulil di Salatiga. Empat halaman statis:
`index.html` (beranda), `profil.html`, `layanan.html`, `kontak.html`.

Situs ini tidak pakai build step. Semua file di repo ini adalah file yang benar-benar
dibuka browser, jadi mengedit file di GitHub langsung mengubah situsnya.

**Situs live:** https://idhamdotdev.github.io/auliya-ulil/

Setiap kali kamu menyimpan perubahan di GitHub, situs live ikut berubah dalam
sekitar satu menit. Kalau belum berubah, tunggu sebentar lalu refresh.

---

## Ganti foto latar

Foto latar seluruh halaman ada di satu file:

```
img/background.jpg
```

Cara ganti:

1. Buka folder `img` di repo ini.
2. Klik **Add file** lalu **Upload files**.
3. Seret foto baru ke sana, dan beri nama persis `background.jpg`
   (kalau nama file dari HP-mu beda, ganti dulu namanya sebelum di-upload).
4. Klik **Commit changes**, tunggu sekitar satu menit, refresh situs live.

Yang cocok untuk latar:

- foto mendatar (landscape), lebar minimal 1600 piksel
- terang dan tenang: dinding, tirai, cahaya jendela, ruang kosong
- tanpa wajah dan tanpa tulisan

Yang perlu diingat: teks di atasnya harus tetap terbaca. Situs ini menaruh lapisan
kertas tipis di atas foto, jadi foto yang terlalu gelap atau terlalu ramai akan
membuat tulisan susah dibaca. Kalau hasilnya terlalu gelap, pilih foto yang lebih terang.

## Ganti foto lain

Semua foto ada di folder `img`:

| File | Dipakai di |
| --- | --- |
| `background.jpg` | latar semua halaman |
| `portrait.webp` | foto profil di beranda dan halaman profil |
| `reel-seminar.webp` | sampul dokumentasi kegiatan |
| `poster-2026-*.webp` | poster di bagian materi |
| `mark.webp` | logo kecil di header dan favicon |
| `ilustrasi-tangan-duo.webp` | ilustrasi di bagian langkah |

Cara gantinya sama: upload file baru ke folder `img` dengan nama yang sama persis.

## Ubah teks

Teks ada langsung di dalam file HTML-nya:

- `index.html` untuk beranda
- `profil.html` untuk halaman profil
- `layanan.html` untuk layanan dan biaya
- `kontak.html` untuk kontak dan lokasi

Langkahnya:

1. Klik file yang mau diubah.
2. Klik ikon pensil (**Edit this file**).
3. Cari teksnya dengan Ctrl+F, ganti seperlunya. Jangan mengubah apa pun di antara
   tanda `<` dan `>`, itu penanda halaman, bukan teks.
4. Klik **Commit changes**.

Nomor WhatsApp praktik ada di beberapa tempat di file HTML (bentuknya
`https://wa.me/62812...`). Kalau nomornya berubah, ganti semuanya.

## Struktur folder

```
index.html            beranda
profil.html           profil
layanan.html          layanan dan biaya
kontak.html           kontak dan lokasi
img/                  semua foto dan poster
assets/motion.css     animasi dan latar
assets/motion.js      animasi saat scroll dan klik
assets/fonts/         font Instrument Serif dan Instrument Sans
```

`assets/` sebaiknya tidak diubah kalau tidak perlu. Warna, font, dan jarak diatur
di bagian paling atas file HTML, di dalam `:root{...}`.
