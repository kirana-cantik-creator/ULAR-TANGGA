# KIRANA MAIN ULAR TANGGA

Permainan ular tangga edukasi yang menggabungkan hiburan, keberuntungan, dan pembelajaran matematika.

- **Dibuat oleh:** KIRANA CANTIK
- **Alamat game:** https://kirana-cantik-creator.github.io/ULAR-TANGGA/
- **Kritik & saran:** WhatsApp 085604987866 (https://wa.me/6285604987866)
- **Versi:** 1.1.0 · © 2026 KIRANA CANTIK

## Versi 1.3.1

- Tanda hak cipta KIRANA CANTIK di halaman Informasi Game, meta author/copyright di HTML, dan berkas `LICENSE` (hak cipta dilindungi).

## Versi 1.3.0 — yang baru

- **Papan panjang**: 200, 300, 500, atau 1000 kotak (Pilih Model Papan, Pilih Mode Game, atau Pengaturan). Pola model papan diulang tiap 100 kotak; tampilan bergulir mengikuti pion; tetap bisa dilanjutkan.
- **Pemain Keluarga**: satu tombol untuk 4 pemain KIRANA, AYAH DENI, IBU RURIN, KEVIN, plus chip nama favorit di Pengaturan Pemain.
- **Bank soal 2.400** (sebelumnya 400): 15 kategori baru termasuk uang, waktu, bangun datar, satuan, logika, dan pengetahuan umum. Bank lama otomatis ditambah, soal buatanmu aman.
- **Sinkron GitHub**: menu Sinkron GitHub menyimpan/mengambil soal, papan, statistik, riwayat, dan pengaturan ke file `data/kirana-ular-tangga.json` di repo. Perlu token fine-grained (Contents: Read and write) untuk repo ini. Token hanya disimpan di perangkat. Repo publik berarti file sinkron bisa dilihat orang lain.

## Versi 1.2.0 — yang baru

- **Lanjutkan Permainan**: game otomatis tersimpan; tombol LANJUTKAN muncul di menu utama.
- **Maskot Kirana** bereaksi saat jawaban benar, salah, dan menang.
- **Papan Buatan Sendiri**: menu Pilih Model Papan → Buat Papan Sendiri (ketuk 2 kotak untuk tangga/ular, maks. 12 papan).
- **Build APK** lewat GitHub Actions: simpan `build-apk.yml` di `.github/workflows/`, lalu Actions → Build APK → Run workflow. Hasil: `app-debug.apk` di Artifacts (APK debug; HP perlu izin "sumber tak dikenal").


## Isi proyek

```
KIRANA-MAIN-ULAR-TANGGA/
├── index.html          halaman utama (logo, menu, layar game)
├── style.css           semua gaya & animasi
├── script.js           seluruh logika game
├── manifest.json       data PWA (bisa dipasang di layar utama HP)
├── service-worker.js   cache agar bisa main offline
├── README.md
└── assets/
    ├── logo.png  icon-192.png  icon-512.png
    └── sounds/         (suara dibuat langsung oleh WebAudio, tanpa file)
```

Tidak butuh internet, Firebase, atau Supabase. Data tersimpan di localStorage perangkat.

## Cara menjalankan

- **Paling mudah:** buka `index-satu-file.html` (jika ada) atau `index.html` langsung di Chrome.
- **Mode PWA/offline penuh:** jalankan lewat server, misalnya `python3 -m http.server 8000` lalu buka `http://localhost:8000`, atau lewat GitHub Pages.

## Upload ke GitHub Pages

1. Buat repositori baru di GitHub, misalnya `kirana-main-ular-tangga` (Public).
2. Unggah **isi** folder proyek (bukan folder pembungkusnya): `index.html`, `style.css`, `script.js`, `manifest.json`, `service-worker.js`, `README.md`, dan folder `assets`.
3. Buka **Settings → Pages**. Pada *Build and deployment* pilih **Deploy from a branch**, branch **main**, folder **/ (root)**, lalu **Save**.
4. Tunggu 1–2 menit. Alamatnya: `https://NAMA-GITHUB-ANDA.github.io/kirana-main-ular-tangga/`.
5. Buka di Chrome Android → menu ⋮ → **Tambahkan ke layar utama** untuk memasangnya seperti aplikasi.

## Jadi APK Android

Pilih salah satu setelah game online di GitHub Pages:

- **PWABuilder** (paling mudah): buka pwabuilder.com, masukkan alamat GitHub Pages, pilih *Package for stores → Android*, unduh APK/AAB.
- **Capacitor**: `npm i @capacitor/core @capacitor/cli @capacitor/android`, `npx cap init`, atur `webDir` ke folder proyek, `npx cap add android`, `npx cap sync`, lalu buka di Android Studio → Build APK.

## Mengelola soal

Menu **Pengelola Soal**: tambah, edit, hapus, cari, hubungkan ke kotak 1–100, atur kategori, tingkat kesulitan, jawaban benar, dan pembahasan. Ada ekspor/impor JSON dan reset soal bawaan (400 soal: 4 tingkat untuk setiap kotak).

Format JSON impor:

```json
{ "questions": [
  { "cell": 5, "cat": "tambah", "diff": 2, "text": "5 + 5 = ?",
    "opts": ["8", "10", "12", "15"], "ans": 1, "exp": "5 + 5 = 10" }
] }
```

`cell` 0 = berlaku untuk semua kotak · `diff` 1–4 · `ans` = nomor pilihan benar (0 = A … 3 = D) ·
`cat` = tambah, kurang, kali, bagi, pecahan, persen, cerita, dasar, lanjut.

## Aturan singkat

Mulai di kotak 1, lempar dadu, capai kotak 100. Berhenti di kaki tangga = naik, di kepala ular = turun. Angka 6 = lempar lagi. Jika "harus pas 100" aktif, kelebihan angka membuat pion memantul balik. Semua aturan bisa diubah di Pengaturan.

## Baru di versi 1.1.0

- **8 model papan:** Klasik, Tangga Banyak, Pemula, Waspada Ular, Ular Raja, Zig-Zag, Tanpa Ular, dan Acak (papan baru tiap permainan). Pilih lewat menu *Pilih Model Papan* atau di Pengaturan.
- **Bagikan via WhatsApp:** tombol di menu utama, halaman Informasi Game, dan layar kemenangan. Tautan yang dibagikan diatur di `script.js` pada konstanta `GAME_URL`.
- Service worker kini mengutamakan jaringan, jadi pembaruan muncul saat dimuat ulang dan tetap bisa offline.

## Versi 1.4.0
- **Duel Tim**: 2 tim (2 lawan 2) dari pemain keluarga; anggota bergantian tiap giliran tim. Susunan tim bisa dipilih (3 pilihan).
- **Laporan Belajar**: ketepatan tiap pemain per kategori dan per tingkat kesulitan, plus kategori yang perlu dilatih.
- **Lencana baru**: Beruntun 5/10/20, papan panjang 200/500/1000, Kompak (menang tim), pemburu hadiah.
- **Kotak Hadiah 🎁** di papan panjang (di atas 100): poin bonus, giliran lagi, atau maju 3 kotak. Sekali per game.
- Sinkron GitHub ikut membawa data baru.

## Versi 1.4.1
- Aturan baru **"Kelebihan angka: diam di tempat"** (aktif secara bawaan): bila dadu melebihi kotak terakhir, pion tidak memantul mundur sehingga tidak berulang kena ular dekat finis. Bisa dimatikan di Pengaturan > Aturan.
