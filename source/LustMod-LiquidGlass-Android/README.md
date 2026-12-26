# LUST MOD · Liquid Glass

Starter project Android Java untuk panel floating LUST MOD.

## Isi saat ini
- Panel overlay yang dapat dipindahkan melalui header.
- Tampilan translucent/glass dengan blur-behind pada Android 12+ (bergantung dukungan perangkat/window manager).
- Navigasi Beranda, Main, Pengaturan, Tentang.
- Input angka terpisah untuk Uang, Stamina, dan Poin Kehidupan.
- Tombol minimize dan close.

## Build
Buka folder ini melalui Android Studio, tunggu Gradle sync, lalu jalankan Build > Build APK(s).

## Penting: batas integrasi
Project ini baru menyediakan kerangka UI overlay. Tombol Apply belum mengubah data game. Untuk menghubungkan Uang, Stamina, dan Poin Kehidupan diperlukan identifikasi game target, versi game, serta metode modding yang sah dan kompatibel. Jangan menganggap panel ini sudah menjadi cheat yang bekerja di semua game.

Blur-behind memakai API Android 12+ dan dapat diabaikan oleh beberapa perangkat atau game. Pada perangkat yang tidak mendukungnya, panel tetap memakai transparansi dan garis highlight sebagai fallback.
