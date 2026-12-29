-- Skema awal BIP: akun, perpustakaan matn, penugasan, setoran, koreksi, latihan, dan pengingat.
-- Tabel dan kolomnya sama dengan kelas matn di Nafahat; BIP mulai dengan database kosong.

-- ===== Akun =====
CREATE TABLE orang (
  id TEXT PRIMARY KEY,
  nama TEXT NOT NULL,
  peran TEXT NOT NULL,                       -- daftar dipisah koma: peserta, ustadz, admin
  zona TEXT NOT NULL DEFAULT 'Asia/Jakarta', -- zona waktu IANA
  jam_ingat TEXT NOT NULL DEFAULT '18:00',   -- jam pengingat latihan, jam lokal orang itu
  ingat_aktif INTEGER NOT NULL DEFAULT 1,
  wa TEXT,                                   -- nomor WhatsApp (untuk tautan salin pesan)
  aktif INTEGER NOT NULL DEFAULT 1,
  dibuat TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  email TEXT                                 -- email Google (huruf kecil); pengenal saat masuk
);
CREATE UNIQUE INDEX orang_email ON orang (email) WHERE email IS NOT NULL;
-- Tautan pribadi (hanya lokal/uji): hanya sidik SHA-256 yang disimpan.
CREATE TABLE tautan (
  sha256 TEXT PRIMARY KEY,
  orang_id TEXT NOT NULL REFERENCES orang(id),
  dibuat TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  dicabut TEXT
);
CREATE INDEX tautan_orang ON tautan (orang_id);
-- Sesi di satu perangkat/ikon. Tidak punya masa berlaku; berakhir bila dicabut.
CREATE TABLE sesi (
  sha256 TEXT PRIMARY KEY,
  orang_id TEXT NOT NULL REFERENCES orang(id),
  dibuat TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  terakhir TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX sesi_orang ON sesi (orang_id);
-- Kode masuk singkat sekali pakai (untuk ikon layar utama yang sesinya terpisah dari browser).
CREATE TABLE kode_masuk (
  sha256 TEXT PRIMARY KEY,
  orang_id TEXT NOT NULL REFERENCES orang(id),
  kedaluwarsa TEXT NOT NULL,
  dipakai INTEGER NOT NULL DEFAULT 0
);
-- Pembatas percobaan masuk yang gagal, per alamat.
CREATE TABLE percobaan_gagal (
  kunci TEXT PRIMARY KEY,
  n INTEGER NOT NULL,
  sejak TEXT NOT NULL
);

-- ===== Rekaman (metadata; isi audio ada di database audio) =====
CREATE TABLE rekaman (
  id TEXT PRIMARY KEY,
  pemilik TEXT NOT NULL,
  cara TEXT NOT NULL CHECK (cara IN ('A', 'B')),
  status TEXT NOT NULL DEFAULT 'mengunggah' CHECK (status IN ('mengunggah', 'utuh')),
  bagian TEXT,            -- JSON: [{format, jumlah, ukuran, sha256, durasiMs}] setelah utuh
  info TEXT,              -- JSON: browser, cara buka, perangkat (dari klien)
  dibuat TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  selesai TEXT,
  jenis TEXT NOT NULL DEFAULT 'setoran', -- setoran (bacaan peserta), penjelasan (suara ustadz pada kartu), catatan (suara umum ustadz)
  audio_dihapus TEXT      -- terisi saat audio dihapus karena masa simpan habis; metadata tetap
);
CREATE INDEX rekaman_pemilik ON rekaman (pemilik);

-- ===== Perpustakaan matn =====
-- Teks matn gundul untuk semua; lapis berharakat hanya untuk ustadz/admin
-- (peserta melihatnya hanya di kartu miliknya). Harakat edisi turath untuk teks bukan ayat TIDAK disimpan.
CREATE TABLE kitab (
  id TEXT PRIMARY KEY,
  judul TEXT NOT NULL,
  muhaqqiq TEXT,
  sumber TEXT,                -- mis. turath.io
  turath_buku TEXT,           -- nomor buku di turath.io
  dibuat TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE TABLE halaman (
  id TEXT PRIMARY KEY,
  kitab_id TEXT NOT NULL REFERENCES kitab(id),
  cetak_awal INTEGER NOT NULL,        -- nomor halaman cetak (sesuai cetakan)
  cetak_akhir INTEGER NOT NULL,
  urutan INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'draf' CHECK (status IN ('draf', 'siap')),
  asal TEXT,                          -- JSON: url turath, sidik, versi mushaf, waktu
  dibuat TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE (kitab_id, cetak_awal, cetak_akhir)
);
CREATE TABLE kata (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  halaman_id TEXT NOT NULL REFERENCES halaman(id),
  urut INTEGER NOT NULL,              -- urutan baca di seluruh halaman
  butir INTEGER NOT NULL,             -- satu judul atau satu nomor
  letak TEXT NOT NULL,                -- 'Judul' atau nomor (mis. '25')
  jenis TEXT NOT NULL CHECK (jenis IN ('judul', 'kalimat', 'kutipan')),
  bagian INTEGER NOT NULL,            -- bagian dalam butir (kalimat/kutipan berselang-seling)
  rujukan_teks TEXT,                  -- rujukan seperti tertulis di matn
  rujukan TEXT,                       -- rujukan terurai 'surah:dari-sampai' (diberikan manusia/terbaca)
  galat TEXT,
  gundul TEXT NOT NULL,
  berharakat TEXT,                    -- NULL = kosong
  asal TEXT CHECK (asal IN ('mushaf', 'admin', 'peserta')),
  status TEXT NOT NULL,               -- cocok | cocok-longgar | tidak-cocok | kosong-bukan-ayat | kosong-rujukan
  usulan TEXT,                        -- usulan longgar; tidak pernah terisi otomatis
  pembanding TEXT,
  posisi_mushaf TEXT,
  disetujui INTEGER NOT NULL DEFAULT 0,  -- mushaf = 1; isian admin/peserta menunggu persetujuan ustadz
  UNIQUE (halaman_id, urut)
);
CREATE INDEX kata_halaman ON kata (halaman_id, urut);

-- ===== Penugasan mingguan dan setoran =====
CREATE TABLE penugasan (
  id TEXT PRIMARY KEY,
  pekan TEXT NOT NULL,                 -- tanggal Kamis awal pekan (YYYY-MM-DD)
  orang_id TEXT NOT NULL REFERENCES orang(id),
  halaman_id TEXT NOT NULL REFERENCES halaman(id),
  batas TEXT NOT NULL,                 -- batas setor, instan UTC; ditampilkan dalam jam lokal peserta
  ditetapkan_oleh TEXT NOT NULL REFERENCES orang(id),
  dibuat TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE (pekan, orang_id)             -- dua peserta boleh sehalaman, satu peserta satu halaman per pekan
);
CREATE INDEX penugasan_orang ON penugasan (orang_id, pekan);
CREATE TABLE setoran (
  id TEXT PRIMARY KEY,
  penugasan_id TEXT NOT NULL UNIQUE REFERENCES penugasan(id),
  rekaman_id TEXT NOT NULL REFERENCES rekaman(id),
  durasi_ms INTEGER,
  dikirim TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  telat INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'sudah-setor' CHECK (status IN ('sudah-setor', 'sedang-dikoreksi', 'sudah-dikoreksi', 'sudah-dibuka')),
  mulai_koreksi TEXT,
  diganti INTEGER NOT NULL DEFAULT 0,
  sesudah_harakat INTEGER NOT NULL DEFAULT 0  -- 1 bila dikirim sesudah murid pernah melihat harakat halaman ini
);
-- Cek sendiri: murid menandai kata yang ragu saat membaca, lalu (sesudah setorannya terkirim) membuka harakat
-- halaman itu, mendengar rekamannya, dan menandai kata yang meleset. Terlihat oleh pemilik dan ustadz.
CREATE TABLE cek_bacaan (
  penugasan_id TEXT PRIMARY KEY REFERENCES penugasan(id),
  ragu TEXT NOT NULL DEFAULT '[]',      -- JSON array id kata; terkunci begitu harakat dibuka
  meleset TEXT NOT NULL DEFAULT '[]',   -- JSON array id kata
  dibuka TEXT,                          -- pertama kali harakat dibuka
  selesai TEXT
);

-- ===== Koreksi =====
CREATE TABLE koreksi (
  id TEXT PRIMARY KEY,
  setoran_id TEXT NOT NULL UNIQUE REFERENCES setoran(id),
  ustadz_id TEXT NOT NULL REFERENCES orang(id),
  catatan_teks TEXT,
  catatan_rekaman_id TEXT REFERENCES rekaman(id),
  status TEXT NOT NULL DEFAULT 'draf' CHECK (status IN ('draf', 'terkirim')),
  dibuat TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  dikirim TEXT,
  dibuka TEXT,                        -- saat peserta pertama kali membukanya
  detik_aktif INTEGER NOT NULL DEFAULT 0  -- waktu kerja ustadz (untuk ukuran keberhasilan)
);
CREATE TABLE kartu (
  id TEXT PRIMARY KEY,
  koreksi_id TEXT NOT NULL REFERENCES koreksi(id),
  kata_ids TEXT NOT NULL,             -- JSON array id kata (satu atau beberapa)
  waktu_ms INTEGER NOT NULL,          -- posisi di rekaman (sudah dimundurkan)
  kategori TEXT CHECK (kategori IS NULL OR kategori IN ('irab', 'sukun-berlebih', 'sharaf-wazan', 'sharaf-jenis', 'makna', 'huruf', 'lain')),
  suara_id TEXT REFERENCES rekaman(id),
  teks TEXT,
  dibaca TEXT,                        -- yang dibaca peserta, bila ustadz menuliskannya
  bentuk TEXT NOT NULL,               -- JSON array bentuk benar per kata (null = belum ada); SALINAN saat disetujui
  usulan TEXT,                        -- JSON array usulan peserta per kata (jalur cadangan)
  bentuk_status TEXT NOT NULL CHECK (bentuk_status IN ('lengkap', 'belum', 'menunggu')),
  konteks TEXT NOT NULL,              -- JSON {gundul[], harakat[], idx[]} salinan
  rujukan TEXT,                       -- 'surah:ayat' bila kata dari ayat
  dihapus INTEGER NOT NULL DEFAULT 0,
  dibuat TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX kartu_koreksi ON kartu (koreksi_id);

-- ===== Latihan harian =====
CREATE TABLE jadwal (
  orang_id TEXT NOT NULL REFERENCES orang(id),
  kartu_id TEXT NOT NULL REFERENCES kartu(id),
  tingkat INTEGER NOT NULL,           -- 1..5; 0 = belum pernah (tidak disimpan)
  jatuh_tempo TEXT NOT NULL,          -- tanggal lokal peserta (YYYY-MM-DD)
  terakhir TEXT NOT NULL,             -- instan jawaban terakhir yang dipakai menjadwal
  PRIMARY KEY (orang_id, kartu_id)
);
-- Riwayat jawaban. `kunci` dibuat klien sehingga pengiriman ulang (sinyal putus) tidak menggandakan.
CREATE TABLE latihan_riwayat (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kunci TEXT NOT NULL UNIQUE,
  orang_id TEXT NOT NULL REFERENCES orang(id),
  kartu_id TEXT NOT NULL REFERENCES kartu(id),
  waktu TEXT NOT NULL,                -- instan UTC
  tanggal TEXT NOT NULL,              -- tanggal lokal peserta saat menjawab
  hasil TEXT NOT NULL CHECK (hasil IN ('ingat', 'lupa')),
  baru INTEGER NOT NULL,              -- 1 bila kartu baru pertama kali dilatih
  tingkat_sebelum INTEGER NOT NULL,
  tingkat_sesudah INTEGER NOT NULL,
  jatuh_tempo TEXT NOT NULL
);
CREATE INDEX riwayat_orang_tanggal ON latihan_riwayat (orang_id, tanggal);

-- ===== Pengingat dan penilaian =====
-- Kotak keluar pengingat: pesan siap salin (kanal bawaan). Kunci unik mencegah pesan ganda.
CREATE TABLE pesan (
  id TEXT PRIMARY KEY,
  untuk TEXT NOT NULL REFERENCES orang(id),
  kunci TEXT NOT NULL UNIQUE,         -- mis. 'batas:<penugasan>', 'latihan:<orang>:<tanggal>'
  jenis TEXT NOT NULL,
  isi TEXT NOT NULL,                  -- tanpa rincian koreksi dan tanpa token
  tautan TEXT NOT NULL,               -- jalur layar, mis. '/setor'; alamat penuh disusun klien
  dibuat TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  terkirim TEXT                       -- ditandai admin setelah dikirim lewat kanal apa pun
);
CREATE INDEX pesan_terkirim ON pesan (terkirim, dibuat);
-- Penilaian ustadz per pekan: dibanding WhatsApp, koreksi terasa lebih ringan/sama/lebih berat.
CREATE TABLE penilaian (
  pekan TEXT NOT NULL,
  orang_id TEXT NOT NULL REFERENCES orang(id),
  nilai TEXT NOT NULL CHECK (nilai IN ('lebih-ringan', 'sama', 'lebih-berat')),
  dibuat TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (pekan, orang_id)
);
