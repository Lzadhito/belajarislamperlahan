# Belajar Islam Perlahan (BIP)

PWA kelas matn pekanan: setoran bacaan Al-'Aqidah Al-Wasithiyyah, koreksi ustadz, buku koreksi, dan latihan harian. Dipisahkan dari [Nafahat](https://github.com/Lzadhito/nafahat). Rencana dan spesifikasi per fase ada di `openspec/changes/`.

Teknologi: Solid 2 + daisyUI 5 (Tailwind 4, Vite 8), Cloudflare Worker + D1 (paket gratis), Vitest, Bun. Seluruhnya dirender di browser (CSR, tanpa SSR).

## Menjalankan di komputer

```sh
bun install                   # Bun ≥ 1.4 dan Node ≥ 22 (dipakai Wrangler, Vitest, dan skrip)
bunx wrangler d1 migrations apply UTAMA --local
bunx wrangler d1 migrations apply AUDIO --local
```

Buat admin pertama (tautan pribadi dicetak; sidiknya masuk database lokal):

```sh
node scripts/buat-admin.mjs http://localhost:8787 "Nama Anda"   # jalankan perintah wrangler yang dicetak dengan --local
```

Lalu:

```sh
bun run preview             # build + wrangler dev di http://localhost:8787
```

`bun run dev` (Vite, http://localhost:5173) meneruskan `/api` ke `wrangler dev` di port 8787, jadi jalankan keduanya bila ingin hot reload.

## Data contoh untuk demo (hanya lokal)

```sh
bun run isi-demo --ulang            # hapus database lokal, isi data contoh, cetak tautan pribadi
bun run isi-demo --ulang --turath   # sama, ditambah hlm. 62–63 Al-Wasithiyyah dari turath.io (impor biasa)
bun run preview                     # lalu buka tautan yang dicetak (juga tersimpan di demo-tautan.txt)
```

Skrip `scripts/isi-demo.mjs` menjalankan `wrangler dev --local` sendiri, mengisi lewat API aplikasi, lalu berhenti. Ia **hanya** menyentuh `.wrangler/state` (semua perintah memakai `--local`); `--remote` ditolak. Tanpa `--ulang` ia menolak jalan bila database lokal sudah berisi orang.

Isinya: admin, ustadz, dan lima peserta (salah satunya di zona Makassar dan satu di Berlin); "Kitab Contoh" 4 halaman siap + 1 draf; penugasan, setoran (audio nada sintetis), koreksi, kartu, dan penilaian ustadz untuk 3 pekan lalu; latihan 6 hari terakhir; satu bentuk benar menunggu ustadz; dua harakat isian admin menunggu; pesan pengingat. Pekan ini: Ahmad belum setor, Fatimah menunggu koreksi, Yusuf sedang dikoreksi (draf), Maryam punya koreksi baru, Hasan sudah membukanya. Dengan `--turath`, Ahmad dan Fatimah mendapat hlm. 62–63 asli pekan ini.

Teks "Kitab Contoh" adalah **pengganti**, bukan matn: tiap kata satu huruf diulang (ببب تتت). Kutipan ayatnya diambil dari berkas Tanzil dan lapis berharakatnya diisi oleh pencocokan aplikasi. Harakat pada alur usulan peserta/isian admin hanya fathah di atas huruf pengganti. Tidak ada teks matn, ayat, atau harakat yang ditulis dari ingatan.

## Menguji

```sh
# Selalu `bun run test`; `bun test` menjalankan penguji bawaan Bun, bukan Vitest.
bun run test                          # uji unit (pencocokan, penyimpanan) + uji Worker (API, hak akses, putus sinyal)
bun run build && bun run test:e2e        # rekam di layar Setor (cara A dan B): jeda, latar belakang, muat ulang, putus sinyal; ustadz memutar
bun run build && bun run test:alur        # alur penuh di Chromium: admin → ustadz menugaskan → setor → koreksi ketuk kata → kartu → latihan
bun run test:e2e --menit 10        # ditambah rekaman 10 menit cara A dan B (±12 menit)
```

Uji e2e menghapus database lokal lalu mengisinya dengan tiga orang contoh (sesi `sesi-dito`, `sesi-ustadz`, `sesi-lain`). Butuh `ffmpeg`/`ffprobe` dan Playwright (dipakai dari instalasi global bila tidak ada di proyek).

## Pencocokan ayat (gerbang fase 0 b)

```sh
bun run cocokkan --kunci data/matn/kunci-uji-62-63.json
```

Mengambil hlm. cetak 62–63 dari turath.io (buku 22665, `?page=9` dan `?page=10`), memasangkan kata di dalam ﴿ ﴾ dengan Tanzil simple lewat rujukan surah:ayat, lalu menulis laporan berdampingan ke `laporan/`. Teks turath disimpan di `data/matn/cache/` dan laporan di `laporan/`; keduanya **tidak di-commit**. Opsi: `--buku`, `--halaman 9,10`, `--segarkan` (ambil ulang dari turath.io).

Aturan: lapis berharakat hanya diisi bila kata cocok persis (kunci ketat) dengan mushaf. "Cocok longgar" hanya usulan; "tidak cocok" dan bukan ayat dibiarkan kosong. Nama surah baru ditambahkan di `data/matn/nama-surah.json`.

## Cek sendiri

Harakat halaman setoran terbuka untuk murid hanya sesudah setorannya terkirim (`worker/cek.js`). Yang tampil hanya kata berharakat dari mushaf atau yang sudah disetujui ustadz. Spesifikasi: `openspec/changes/cek-sendiri/`.

## Mengisi matn Al-Wasithiyyah

```sh
bun run isi-matn --local              # seluruh kitab ke database lokal; --remote dipakai workflow pemasangan
bun run isi-matn --catat              # tulis ulang data/matn/al-wasithiyyah.json setelah teks diperiksa ulang
```

Mengambil 72 halaman web turath.io (buku 22665) dan mengisi 57 halaman setoran berstatus siap (hlm. cetak 53–134). Kalimat yang terpotong pergantian halaman digabung (mis. 62–63); enam halaman yang hanya berisi daftar isi bab dilewati. Repo hanya menyimpan **sidik** tiap halaman, bukan teksnya: bila teks sumber berubah, skrip berhenti tanpa menulis. Halaman yang sudah ada di database tidak disentuh, jadi aman diulang.

## Memasang ke Cloudflare

Pemasangan berjalan lewat GitHub Actions (`.github/workflows/pasang.yml`) dan selama masa uji **hanya manual**: tab **Actions → Pasang ke Cloudflare → Run workflow**. Menggabungkan perubahan ke `master` tidak memasang apa pun.

1. **Token API Cloudflare**: dash.cloudflare.com → My Profile → API Tokens → Create Token → templat *Edit Cloudflare Workers* → tambahkan izin **Account · D1 · Edit**, dan sertakan zona `lzadhito.com` → Create.
2. **Rahasia repo** (GitHub → Settings → Secrets and variables → Actions):
   - `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` (wajib)
   - `GOOGLE_CLIENT_ID`: Client ID OAuth *Web application*, boleh sama dengan Nafahat
   - `ADMIN_EMAIL`: email Google admin pertama
   - `ADMIN_NAMA` (opsional)
3. **Google**: tambahkan `https://bip.lzadhito.com` ke *Authorized JavaScript origins* pada Client ID itu.
4. Jalankan workflow. Centang *Isi matn* bila database uji perlu teks Al-Wasithiyyah. Workflow menguji, membuat database D1 bila belum ada, menjalankan migrasi, build, deploy, lalu memasukkan admin pertama.
5. Buka aplikasi dan masuk dengan Google memakai `ADMIN_EMAIL`. Orang lain cukup masuk dengan Google (otomatis murid); ubah perannya di Kelola kelas > Orang.

Skrip pemasangan tidak pernah mencetak rahasia. `database_id` di `wrangler.jsonc` sengaja tetap `GANTI-…`; `scripts/siapkan-d1.mjs` mengisinya di salinan kerja CI berdasarkan nama database.

Tautan pribadi (`buat-admin.mjs`, `isi-demo`) hanya berlaku di lokal, yaitu saat `GOOGLE_CLIENT_ID` kosong. Di produksi satu-satunya jalan masuk adalah Google.

### Masa uji dan mulai dipakai

| | Masa uji (sekarang) | Mulai dipakai |
|---|---|---|
| `UTAMA` | `bip-utama-uji` | `bip-utama` |
| `AUDIO` | `bip-audio-uji` | `bip-audio` |
| Jadwal (`triggers.crons`) | kosong | `*/15 * * * *` |

Kelas di Nafahat hanya berisi data coba-coba, jadi tidak ada data yang disalin. Selama jadwal mati, pengingat batas setor, latihan, dan antrean ustadz tidak dibuat; pesan penugasan dan koreksi tetap dibuat.

## Bahasa

Teks Indonesia di kode adalah kuncinya: `t('Simpan')`, `t('{n} kata', { n })`, atau `tj()` bila isinya elemen JSX. Padanan Inggrisnya di `src/bahasa/en/*.json` (`antarmuka`, `server`); `{n|word|words}` memilih bentuk tunggal atau jamak, dan teks tanpa padanan tampil dalam bahasa Indonesia. Bahasa bawaan di browser adalah Inggris; pilihannya di layar Masuk dan Akun, disimpan per perangkat. Uji e2e memilih bahasa Indonesia sendiri. Pesan dari Worker dikirim dalam bahasa Indonesia lalu diterjemahkan di perangkat. `node scripts/cari-teks.mjs` mencari teks yang belum lewat `t()` atau belum ada di kamus; `test/unit/bahasa.test.js` gagal bila ada yang terlewat.

Pesan pengingat WhatsApp tetap berbahasa Indonesia.

## Struktur

- `src/` aplikasi (Solid), `src/lib/rekam/` perekam A/B, penyimpanan IndexedDB, antrean unggah
- `src/lib/matn/` normalisasi, pembaca turath, penyejajaran, laporan
- `worker/` Worker API + migrasi D1 (`utama` untuk metadata, `audio` untuk potongan ≤512 KB)
- `data/quran/` sidik dan lisensi Tanzil, jumlah ayat per surah; `data/matn/` kunci uji dan nama surah
- `docs/fase0/hasil-uji.md` matriks uji HP asli (lewat layar Setor)

## Lisensi

GPL-3.0-atau-lebih-baru (`LICENSE`). Teks Al-Qur'an: Tanzil Quran Text (Simple) © Tanzil.net, CC BY 3.0, tanpa ubahan, https://tanzil.net (`data/quran/LICENSE-tanzil.txt`). Encoder MP3: lamejs (LGPL-3.0).
