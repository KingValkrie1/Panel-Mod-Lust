# Panel Mod Lust

Repo ini menyimpan sumber panel LUST MOD Liquid Glass yang dapat dipakai ulang, termasuk panel Android awal dan plugin RPG Maker MV.

## Versi RPG Maker MV

Sumber panel ada di [`rpg-maker-mv/LustGlassPanel.js`](rpg-maker-mv/LustGlassPanel.js). Source ini berisi UI reusable saja; integrasi data game dipisah melalui `window.LustModGameAdapter.add(resource, amount)`. Tanpa adapter, tombol hanya menampilkan status bahwa integrasi belum tersedia.

Logo panel tersedia di [`rpg-maker-mv/assets/LustModLogo.png`](rpg-maker-mv/assets/LustModLogo.png). Salin ke `img/system/LustModLogo.png` pada proyek RPG Maker MV.

Adapter Asset-Game memakai pemetaan yang diverifikasi dari `System.json`: Uang ke variabel 1, Stamina ke 3, dan Poin hidup ke 7. Pemetaan itu sengaja tidak dimasukkan ke source reusable ini.

Source diuji melalui pemeriksaan syntax JavaScript dan simulasi DOM terisolasi. Pengujian di game atau Android WebView belum dilakukan.

## Aplikasi Android

Sumber proyek Android berada di [`source/LustMod-LiquidGlass-Android`](source/LustMod-LiquidGlass-Android/). Aplikasi overlay Android terpisah dari plugin RPG Maker MV dan tidak otomatis mengubah data game.
