# Liquid Glass panel for RPG Maker MV

`LustGlassPanel.js` ports the Android starter panel's pink translucent card design to an RPG Maker MV browser/WebView UI. It adds a square `V` launcher and creates a centered panel when tapped, with Beranda, Main, Pengaturan, and Tentang sections. The panel has no entrance animation.

The three resource cards accept numeric text, but their Apply buttons only report that game integration is not installed. The plugin deliberately does not write RPG Maker variables or actor values because the current evidence does not verify which game fields represent Uang, Stamina, or Poin Kehidupan.

## Install into an MV project

Copy `LustGlassPanel.js` into `js/plugins/` and add it as an enabled plugin using RPG Maker MV's Plugin Manager. The source project has a generated `js/plugins.js`; if editing that generated file directly, append a plugin entry after the core plugin list and before `main.js` loads.

This UI-only plugin has not been run inside the target game. Test on a copy of the game's assets first and verify the launcher, panel sizing, touch input, map transitions, and message-window behavior on the target Android WebView.
