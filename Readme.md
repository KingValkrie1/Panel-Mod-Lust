# Panel Mod Lust

Repo ini menyimpan sumber panel UI Liquid Glass untuk proyek Android bernama **LUST MOD**.

## Isi saat ini

Sumber proyek berada di [`source/LustMod-LiquidGlass-Android`](source/LustMod-LiquidGlass-Android/). Proyek tersebut membuat panel mengambang Android dengan tab Beranda, Main, Pengaturan, dan Tentang. Tombol `APPLY` saat ini hanya menampilkan pemberitahuan; belum ada koneksi ke data game.

## Kecocokan dengan game

Panel ini adalah aplikasi Android terpisah yang memakai `WindowManager` dan izin `SYSTEM_ALERT_WINDOW`. Sumbernya bukan plugin JavaScript RPG Maker MV, jadi tidak bisa langsung dipasang ke folder aset game RPG Maker MV yang dibungkus WebView.

Aplikasi overlay ini dapat tampil di atas aplikasi lain setelah dipasang dan pengguna memberikan izin overlay, tetapi itu hanya menampilkan UI. Agar tombol mod mengubah data game, masih diperlukan jalur integrasi khusus yang cocok dengan versi game dan cara game menyimpan atau mengelola nilainya. Belum ada bukti/runtime build game yang disertakan di repo ini untuk memverifikasi jalur tersebut.

## Catatan build

Proyek menggunakan Android Gradle Plugin `8.6.1`, `compileSdk 35`, `minSdk 23`, dan `targetSdk 32`. Arsip sumber tidak menyertakan Gradle Wrapper. Build belum diverifikasi di lingkungan ini karena Android SDK dan perintah `gradle` tidak tersedia.
