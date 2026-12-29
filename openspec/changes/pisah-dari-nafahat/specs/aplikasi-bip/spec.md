# Spec Delta

## ADDED Requirements

### Requirement: Hanya kelas matn
Aplikasi SHALL hanya memuat kelas matn: penugasan, setoran, cek sendiri, koreksi, latihan, dan pengelolaannya.

#### Scenario: Jalur fitur lama
- **WHEN** seseorang membuka jalur Mufradat, Sirah, atau Tilawah
- **THEN** layar utama tampil

### Requirement: Layar utama tanpa tab
Semua layar SHALL dapat dibuka dari layar utama, dan setiap lembar SHALL punya tombol tutup ke induknya.

#### Scenario: Murid membuka buku koreksi
- **WHEN** murid mengetuk Buku koreksi di layar utama lalu menutupnya
- **THEN** ia kembali ke layar utama

### Requirement: Admin tidak mendapat rekaman
Peran admin saja SHALL NOT memberi akses ke rekaman.

#### Scenario: Admin membuka audio murid
- **WHEN** admin yang bukan pemilik dan bukan ustadz meminta audio setoran
- **THEN** ditolak 403
