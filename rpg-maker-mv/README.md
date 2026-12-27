# LUST MOD Liquid Glass panel for RPG Maker MV

`LustGlassPanel.js` is the reusable RPG Maker MV panel UI. It provides the pink Liquid Glass appearance, fixed left navigation and profile slot, the four requested pages, persistent settings, blank numeric resource inputs, and a draggable/resizable floating panel.

## Game integration

The panel does not assume game fields. Its three `TAMBAHKAN` handlers call an optional `window.LustModGameAdapter.add(resource, amount)` function, where `resource` is `money`, `stamina`, or `life`. If no adapter is installed, the panel reports that integration is unavailable and does not change game data.

For this Asset-Game build, the game-specific adapter maps those resources to RPG Maker variables 1, 3, and 7. The mapping was checked against `data/System.json` (Uang yang dimiliki, Stamina, Poin hidup). That mapping is not part of this reusable UI file.

## Install

1. Copy `LustGlassPanel.js` into the game's `js/plugins/` folder and enable it in Plugin Manager.
2. Copy `assets/LustModLogo.png` to `img/system/LustModLogo.png`.
3. Add a separate game-specific adapter after the panel plugin when resource integration is wanted.

This plugin source has been syntax checked and exercised with an isolated DOM harness. It has not been run inside the target Android WebView or game runtime.
