# Proposal

## Why

Kelas matn selama ini berada di dalam Nafahat bersama Mufradat, Sirah, dan Tilawah. Kelas matn butuh aplikasinya sendiri supaya Nafahat bisa fokus pada tiga fitur itu.

## What Changes

- Aplikasi baru Belajar Islam Perlahan (BIP) di `bip.lzadhito.com`, dimulai dari salinan Nafahat. Perekam, koreksi, dan pencocokan matn tidak ditulis ulang.
- Mufradat, Sirah, Tilawah, dan Istiqamah dihapus beserta data, uji, terjemahan, tabel, dan rahasianya.
- Tab bawah dihapus: hanya ada satu fitur utama, jadi layar utama menjadi satu-satunya pintu.
- Nama, ikon, dan kunci penyimpanan perangkat berganti dari Nafahat ke BIP.
- Lima belas migrasi menjadi satu migrasi awal yang hanya berisi tabel akun dan kelas.
- Bun menggantikan pnpm untuk memasang paket dan menjalankan skrip.
- Pemasangan hanya manual dan jadwal mati selama masa uji.

## Capabilities

### New Capabilities
- `aplikasi-bip`: aplikasi kelas matn yang berdiri sendiri.

## Impact

BIP mulai dengan database kosong karena kelas di Nafahat hanya berisi data coba-coba. Tidak ada fitur baru. Di luar cakupan: menghapus kelas dari Nafahat dan meneruskan tautan lamanya (dikerjakan di proyek Nafahat).
