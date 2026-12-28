# 🎲 Teman Main

Teman main board game berbasis web — simulasi kartu **UNO Pop Deck**, mesin **UNO Flip Attack**, lempar dadu, lempar koin, catat skor, pilih siapa duluan, dan timer giliran dalam satu aplikasi. Dibangun 100% dengan HTML5, CSS3, dan Vanilla JavaScript — tanpa framework, tanpa build step, berjalan penuh secara offline.

🌐 **[Mainkan Versi Live (GitHub Pages)](https://sulthon-arrasyid.github.io/uno-pop/)**

---

## ✨ Fitur Utama

- **Menu Pembuka** — pilih **UNO Pop Deck**, **UNO Flip Attack**, **Lempar Dadu**, **Lempar Koin**, **Catat Skor**, **Siapa Duluan**, atau **Timer Giliran** saat aplikasi dibuka; ronde UNO Pop yang sedang berjalan tetap tersimpan saat berpindah alat
- **UNO Flip Attack** — mesin pelontar kartu untuk dipakai bersama kartu UNO Flip asli; sisi terang melontar 1 sampai 3 kartu, sisi gelap 3 sampai 9 kartu
- **Lempar Dadu** — 1 sampai 6 dadu bersisi enam, menampilkan tiap dadu dan totalnya
- **Lempar Koin** — satu koin dengan sisi angka atau gambar, peluangnya sama
- **Catat Skor** — catat poin tiap ronde untuk maksimal 12 pemain, lengkap dengan total, riwayat yang bisa diubah, dan pilihan skor tertinggi atau terendah yang menang
- **Siapa Duluan** — pilih pemain pertama secara acak, atau bagi pemain ke 2 sampai 4 tim; memakai daftar pemain yang sama dengan Catat Skor
- **Timer Giliran** — hitung mundur 15 detik sampai 2 menit, atau waktu custom 5 detik sampai 59:59, dengan bunyi dan getaran; tetap berjalan saat membuka alat lain
- **Animasi Flip 3D** — setiap penarikan kartu menampilkan animasi balik kartu tiga dimensi yang mulus
- **Efek Besar (Big Moments)** — konfeti kanvas saat menarik UNO!, guncangan layar saat menarik POP!
- **Efek Suara (SFX)** — suara khusus untuk setiap jenis kartu: tarik biasa, POP!, dan UNO!; juga untuk lemparan satu dadu, beberapa dadu, dan koin, kocokan saat nama diundi di Siapa Duluan, serta mesin dan lontaran kartu di UNO Flip Attack
- **Bisukan Suara** — ikon speaker di menu, UNO Flip Attack, Lempar Dadu, Lempar Koin, Siapa Duluan, dan Timer Giliran mematikan semua suara aplikasi; getaran tetap jalan
- **Haptic Feedback** — getaran singkat melalui `navigator.vibrate` pada perangkat yang mendukung
- **Deck Builder Kustom** — atur jumlah kartu +1/+2/+3 (aman), POP! +1/+2, dan UNO! sesuai keinginan
- **Riwayat Penarikan** — chip berwarna mencatat semua kartu yang telah ditarik dalam sesi ini
- **Penyimpanan Otomatis** — status permainan tersimpan di `localStorage`; permainan dan komposisi deck kustom tetap ada setelah halaman di-refresh
- **PWA + Offline** — dapat diinstal ke layar utama smartphone dan berjalan tanpa koneksi internet setelah muat pertama
- **Responsif** — dioptimalkan untuk dimainkan di ponsel (target sentuh ≥44px) maupun desktop
- **Aksesibilitas Gerak** — semua animasi dekoratif mematuhi `prefers-reduced-motion`; animasi flip tetap aktif sebagai umpan balik esensial
- **Desain Soft Neo-Brutalist** — latar krim dengan pola titik, font Fredoka/Nunito, garis luar tipis hitam, aksen warna fungsional (hijau/merah/emas)

---

## 🎮 Cara Bermain

Pilih alat di menu pembuka. Tombol panah di kiri atas (atau tombol kembali di ponsel) membawa kembali ke menu.

### UNO Pop Deck

1. Klik **Ambil Kartu** atau ketuk kartunya untuk menarik kartu dari tumpukan
2. Kartu **aman** (+0/+1/+2/+3) menambah **Total Akumulasi** sesuai nilainya — ronde berlanjut; jika tumpukan habis, ronde selesai
3. Kartu **POP!** (+1/+2) mengakhiri ronde — ambil kartu sebanyak total akumulasi ditambah nilai kartu POP! (contoh: akumulasi 4 lalu POP! +2 = ambil 6 kartu)
4. Kartu **UNO!** mengakhiri ronde dengan konfeti — buang kartu hingga sisa 1
5. Klik **Ulangi** untuk memulai ronde baru
6. Klik **ikon gir** di kanan atas untuk menyesuaikan komposisi kartu, lalu klik **Simpan** (ronde baru dimulai jika isi deck berubah). **Reset Deck** mengembalikan jumlah kartu ke pengaturan awal

### UNO Flip Attack

1. Siapkan kartu UNO Flip asli. Saat tidak punya kartu yang cocok, klik **Tekan Tombol** atau ketuk mesinnya
2. **Aman!** berarti tidak ada kartu yang keluar. **Ambil 4 kartu!** berarti ambil 4 kartu dari tumpukan
3. Saat ada yang memainkan kartu Flip, klik **Flip** untuk membalik mesin ke sisi terang atau gelap

Peluang melontar naik dari 15% sampai 100% selama mesin belum melontar, rata-rata sekali tiap 3 tekanan, dan bunyinya makin tinggi. Mattel tidak menerbitkan peluang mesin aslinya, jadi angka di `js/attack.js` adalah perkiraan.

### Lempar Dadu

1. Pilih jumlah dadu (1 sampai 6)
2. Klik **Lempar Dadu** atau ketuk dadunya; hasil terakhir tetap ada setelah halaman di-refresh

### Lempar Koin

1. Klik **Lempar Koin** atau ketuk koinnya; hasil terakhir tetap ada setelah halaman di-refresh

### Catat Skor

1. Masukkan nama pemain. Klik **ikon pemain** di kanan atas untuk mengubahnya nanti, atau untuk memilih skor tertinggi atau terendah yang menang
2. Klik **Tambah Ronde**, isi poin tiap pemain (tombol **±** untuk poin minus), lalu klik **Simpan**
3. Ketuk nomor ronde di riwayat untuk mengubah atau menghapusnya. **Skor Baru** menghapus semua skor, nama pemain tetap ada
4. Untuk mengganti semua pemain, buka **ikon pemain** lalu ketuk **Hapus Semua Nama** dua kali. Skornya ikut terhapus

### Siapa Duluan

1. Masukkan nama pemain, atau pakai daftar yang sudah ada dari Catat Skor. **Hapus Semua Nama** di ikon pemain mengosongkan daftar di kedua alat
2. Pilih **Main duluan** lalu klik **Pilih Pemain**, atau pilih **Bagi tim**, tentukan jumlah tim, lalu klik **Bagi Tim**

### Timer Giliran

1. Pilih waktu per giliran, atau **Custom** untuk mengatur menit dan detik sendiri, lalu klik **Mulai** atau ketuk lingkarannya
2. Klik **Giliran Berikutnya** untuk mengulang hitungan bagi pemain berikutnya, atau **Jeda** untuk menahannya. Bunyi pendek terdengar di 5 detik terakhir (lebih singkat untuk waktu di bawah 15 detik)

---

## 🏗️ Teknologi

- **100% Vanilla** — HTML5 semantik, CSS3 murni (custom properties, `@keyframes`, Grid, Flexbox), Vanilla JavaScript (ES6+)
- **PWA** — Service Worker cache-first (`unopop-cache-v24`), `manifest.json` dengan `display: standalone`
- **Tanpa Dependensi Runtime** — semua aset (font, audio, ikon) di-host lokal dan di-precache; tidak ada CDN
- **State Management** — satu objek `state` sebagai sumber kebenaran tunggal, di-persist ke `localStorage`

---

## 📂 Struktur Proyek

```text
uno-pop/
├── index.html              # Struktur utama dan pemuatan aset
├── manifest.json           # Konfigurasi PWA (nama, ikon, warna tema)
├── sw.js                   # Service Worker — cache-first, precache semua aset
├── css/
│   └── style.css           # Token tema (:root), layout, animasi, responsif
├── js/
│   ├── app.js              # UNO Pop Deck: logika permainan, state, render, audio, konfeti
│   ├── attack.js           # UNO Flip Attack
│   ├── coin.js             # Lempar Koin
│   ├── dice.js             # Lempar Dadu
│   ├── nav.js              # Menu pembuka dan perpindahan layar
│   ├── players.js          # Daftar pemain bersama
│   ├── score.js            # Catat Skor
│   ├── timer.js            # Timer Giliran
│   └── turn.js             # Siapa Duluan dan bagi tim
└── assets/
    ├── teman-main-icon.svg     # Ikon aplikasi vektor (512×512)
    ├── teman-main-icon-180.png # Ikon layar utama iPhone (180×180)
    ├── audio/
    │   ├── attack-few.mpeg   # SFX mesin melontar 1 atau 2 kartu
    │   ├── attack-many.mpeg  # SFX mesin melontar 3 kartu atau lebih
    │   ├── attack-press.mpeg # SFX tombol mesin ditekan
    │   ├── coin.mpeg       # SFX lempar koin
    │   ├── dice-many.mpeg  # SFX lempar 2 dadu atau lebih
    │   ├── dice-one.mpeg   # SFX lempar satu dadu
    │   ├── draw.mpeg       # SFX penarikan kartu aman
    │   ├── pop.mpeg        # SFX kartu POP!
    │   ├── shuffle.mpeg    # SFX kocokan nama di Siapa Duluan
    │   └── uno.mpeg        # SFX kartu UNO!
    └── fonts/
        ├── fredoka-600.woff2   # Font display (judul, label kartu)
        ├── fredoka-700.woff2
        ├── nunito-400.woff2    # Font teks (body, status)
        └── nunito-700.woff2
```

Sumber suara dadu, koin, kocokan, dan lontaran kartu (semuanya berlisensi [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)): dadu, kocokan, dan geseran kartu dari *Casino Audio* karya [Kenney](https://kenney.nl); koin mendarat dari *SFX Kit* karya [Wyzowl](https://github.com/wyzowl/sfx-kit), dengan denting lemparan yang dibuat sendiri. Dengung mesin UNO Flip Attack juga dibuat sendiri.

---

## 🚀 Jalankan Secara Lokal

PWA memerlukan protokol `http://` (bukan `file://`) agar Service Worker dapat didaftarkan.

```bash
# Python 3
python -m http.server 8000
# lalu buka http://localhost:8000
```

Untuk menguji mode offline: buka DevTools → tab **Application** → **Service Workers** → centang **Offline**, lalu muat ulang halaman.

---

## ♿ Aksesibilitas

Animasi dekoratif (konfeti, guncangan layar, kemunculan chip riwayat) dinonaktifkan otomatis jika pengguna mengaktifkan **Kurangi Gerak** di pengaturan sistem (`prefers-reduced-motion: reduce`). Animasi flip kartu tetap berjalan karena merupakan umpan balik visual esensial.
