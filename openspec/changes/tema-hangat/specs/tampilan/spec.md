# tampilan

## ADDED Requirements

### Requirement: Teks Arab bebas hiasan
Halaman teks Arab MUST berlatar polos, tanpa gambar di belakang huruf, supaya titik dan harakat tidak tertukar dengan hiasan.

#### Scenario: Membaca halaman setoran
- **WHEN** murid membuka Setor bacaan
- **THEN** teks matn tampil di atas latar putih polos

### Requirement: Satu tindakan utama
Layar utama SHALL menonjolkan satu tindakan terpenting, tanpa layar perkenalan.

#### Scenario: Murid belum setor
- **WHEN** murid yang belum setor membuka aplikasi
- **THEN** Setor bacaan tampil sebagai judul besar dengan tombol Mulai
