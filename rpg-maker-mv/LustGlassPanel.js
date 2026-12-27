/*:
 * @plugindesc LUST MOD Liquid Glass panel UI for RPG Maker MV.
 * @author Valkrie
 *
 * @help
 * Reusable UI shell for RPG Maker MV. To connect game resources, define
 * window.LustModGameAdapter.add(resource, amount) before the map scene starts.
 * resource is one of "money", "stamina", or "life". Return true on success.
 * Without an adapter, the panel remains UI-only and does not write game data.
 *
 * Copy assets/LustModLogo.png to img/system/LustModLogo.png in the game.
 */
(function() {
    "use strict";

    var BUTTON_ID = "lust-glass-panel-launcher";
    var PANEL_ID = "lust-glass-panel";
    var STYLE_ID = "lust-glass-panel-style";
    var SETTINGS_KEY = "lustmod.panel.settings.v1";
    var defaults = { accent: "#F44CA0", transparency: 0.92, customColor: "#23202A", language: "id" };
    var settings = loadSettings();
    var activePage = "Beranda";
    var minimized = false;
    var hiddenForMessage = false;
    var panelWidth = 820;
    var panelHeight = 620;
    var dragState = null;

    var labels = {
        id: {
            home: "Beranda", main: "Main", settings: "Pengaturan", about: "Tentang", welcome: "Selamat datang di LUST MOD.",
            profile: "Profil akun", profileEmpty: "Belum terhubung", status: "Status LUST MOD", active: "● Aktif",
            community: "Komunitas", whatsapp: "Ikuti Saluran Lust", tiktok: "TikTok @zyronex07", website: "Website",
            developing: "Sedang dalam Pengembangan.", money: "Uang", stamina: "Stamina", life: "Poin Kehidupan", add: "TAMBAHKAN",
            empty: "Masukkan jumlah terlebih dahulu.", invalid: "Masukkan bilangan bulat positif yang valid.", unavailable: "Integrasi game belum tersedia.",
            added: "Penambahan berhasil.", accent: "Accent Color", transparency: "Menu Transparency", custom: "Custom UI Color",
            save: "Save Settings", reset: "Reset to Default", language: "Bahasa", saved: "Pengaturan tersimpan.", resetDone: "Pengaturan direset.",
            storageError: "Pengaturan tidak dapat disimpan.", developer: "Developer: Valkrie", version: "Versi: v1.0.0",
            description: "Panel Liquid Glass untuk LUST MOD.", changelog: "Changelog", changelogText: "v1.0.0 — Panel Liquid Glass dan tiga kontrol resource.",
            menu: "MENU", resize: "Ubah ukuran panel", minimize: "Minimalkan panel", expand: "Perluas panel", close: "Tutup panel",
            profileNote: "Slot profil akun untuk integrasi mendatang.", launcher: "Buka panel LUST MOD", websiteStatus: "Status"
        },
        en: {
            home: "Home", main: "Main", settings: "Settings", about: "About", welcome: "Welcome to LUST MOD.",
            profile: "Account profile", profileEmpty: "Not connected", status: "LUST MOD status", active: "● Active",
            community: "Community", whatsapp: "Follow Lust Channel", tiktok: "TikTok @zyronex07", website: "Website",
            developing: "Under development.", money: "Money", stamina: "Stamina", life: "Life Points", add: "ADD",
            empty: "Enter an amount first.", invalid: "Enter a valid positive whole number.", unavailable: "Game integration is not available.",
            added: "Amount added.", accent: "Accent Color", transparency: "Menu Transparency", custom: "Custom UI Color",
            save: "Save Settings", reset: "Reset to Default", language: "Language", saved: "Settings saved.", resetDone: "Settings reset.",
            storageError: "Settings could not be saved.", developer: "Developer: Valkrie", version: "Version: v1.0.0",
            description: "Liquid Glass panel for LUST MOD.", changelog: "Changelog", changelogText: "v1.0.0 — Liquid Glass panel and three resource controls.",
            menu: "MENU", resize: "Resize panel", minimize: "Minimize panel", expand: "Expand panel", close: "Close panel",
            profileNote: "Account profile slot for future integration.", launcher: "Open LUST MOD panel", websiteStatus: "Status"
        }
    };

    function tr(key) { return labels[settings.language][key] || key; }
    function validColor(value) { return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value); }
    function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }

    function loadSettings() {
        var result = { accent: defaults.accent, transparency: defaults.transparency, customColor: defaults.customColor, language: defaults.language };
        try {
            var raw = window.localStorage.getItem(SETTINGS_KEY);
            var saved = raw ? JSON.parse(raw) : null;
            if (!saved || typeof saved !== "object") return result;
            if (validColor(saved.accent)) result.accent = saved.accent;
            if (typeof saved.transparency === "number" && isFinite(saved.transparency)) result.transparency = clamp(saved.transparency, 0.5, 1);
            if (validColor(saved.customColor)) result.customColor = saved.customColor;
            if (saved.language === "id" || saved.language === "en") result.language = saved.language;
        } catch (error) { return result; }
        return result;
    }

    function saveSettings() {
        try { window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); return true; }
        catch (error) { return false; }
    }

    function stopEvent(event) {
        if (event.preventDefault) event.preventDefault();
        if (event.stopPropagation) event.stopPropagation();
    }

    function bindClick(element, action) {
        var lastNativeActivationAt = 0;
        var pointerEventsSupported = !!window.PointerEvent;

        function stopPropagation(event) {
            if (event.stopPropagation) event.stopPropagation();
        }

        function activateFromNativePress(event) {
            stopPropagation(event);
            var now = Date.now();
            if (lastNativeActivationAt && now - lastNativeActivationAt < 80) return;
            lastNativeActivationAt = now;
            action();
        }

        element.addEventListener("click", function(event) {
            stopEvent(event);
            if (event.detail !== 0 && lastNativeActivationAt && Date.now() - lastNativeActivationAt < 750) return;
            action();
        });
        element.addEventListener("pointerdown", stopPropagation);
        element.addEventListener("pointerup", function(event) {
            if (pointerEventsSupported) activateFromNativePress(event);
        });
        element.addEventListener("touchstart", stopPropagation, { passive: true });
        element.addEventListener("touchend", activateFromNativePress, { passive: true });
        element.addEventListener("touchcancel", stopPropagation, { passive: true });
    }

    function installInputBoundary(panel) {
        ["pointerdown", "pointermove", "pointerup", "pointercancel", "touchstart", "touchmove", "touchend", "touchcancel", "mousedown", "mousemove", "mouseup", "click", "wheel", "keydown", "keypress", "keyup"].forEach(function(type) {
            panel.addEventListener(type, function(event) {
                if (event.stopPropagation) event.stopPropagation();
            });
        });
    }

    function make(tag, className, text) {
        var element = document.createElement(tag);
        if (className) element.className = className;
        if (text !== undefined) element.textContent = text;
        return element;
    }

    function installStyle() {
        if (document.getElementById(STYLE_ID)) return;
        var style = make("style");
        style.id = STYLE_ID;
        style.textContent = [
            "#" + BUTTON_ID + "{position:fixed;left:calc(7.6vw - 32px);top:calc(50% - 32px);z-index:2147483000;width:64px;height:64px;padding:0;border:1px solid rgba(255,220,220,.9);border-radius:16px;background:linear-gradient(145deg,#ff4444,#a1121e);box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 8px 24px rgba(25,8,22,.48);color:#fff;font:700 24px Arial,sans-serif;cursor:pointer;touch-action:manipulation}",
            "#" + PANEL_ID + "{position:fixed;left:8px;top:8px;z-index:2147482999;display:flex;flex-direction:column;width:820px;height:620px;max-width:calc(100vw - 16px);max-height:calc(100vh - 16px);overflow:hidden;border:1px solid rgba(255,226,241,.4);border-radius:22px;background:rgba(35,32,42,.92);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-shadow:inset 0 1px 0 rgba(255,255,255,.22),0 22px 58px rgba(0,0,0,.5);color:#fff;font:14px Arial,sans-serif}",
            "#" + PANEL_ID + " *{box-sizing:border-box}",
            "#" + PANEL_ID + " .lg-header{flex:0 0 64px;display:flex;align-items:center;gap:12px;min-width:0;padding:10px 16px;background:rgba(255,255,255,.06);border-bottom:1px solid rgba(255,255,255,.12);touch-action:none}",
            "#" + PANEL_ID + " .lg-brand-wrap{display:flex;align-items:center;gap:10px;flex:1;min-width:0}",
            "#" + PANEL_ID + " .lg-logo{width:86px;height:42px;flex:0 0 auto;object-fit:contain;border-radius:7px}",
            "#" + PANEL_ID + " .lg-brand{font-size:18px;font-weight:700;letter-spacing:.7px;white-space:nowrap}",
            "#" + PANEL_ID + " .lg-version,#" + PANEL_ID + " .lg-status-badge{padding:4px 8px;border:1px solid rgba(255,255,255,.16);border-radius:8px;background:rgba(255,255,255,.08);color:#eee;font-size:11px;white-space:nowrap}",
            "#" + PANEL_ID + " .lg-icon{width:38px;height:38px;flex:0 0 auto;border:1px solid rgba(255,255,255,.22);border-radius:11px;background:rgba(255,255,255,.08);color:#fff;font-size:20px;cursor:pointer;touch-action:manipulation}",
            "#" + PANEL_ID + " .lg-layout{display:flex;flex:1;min-height:0;min-width:0}",
            "#" + PANEL_ID + " .lg-sidebar{display:flex;flex:0 0 190px;flex-direction:column;min-width:0;min-height:0;padding:14px 10px 10px;border-right:1px solid rgba(255,255,255,.1);background:rgba(5,5,9,.24)}",
            "#" + PANEL_ID + " .lg-nav-title{margin:2px 10px 10px;color:#aaa2ad;font-size:10px;font-weight:700;letter-spacing:1.4px}",
            "#" + PANEL_ID + " .lg-nav{display:flex;flex-direction:column;gap:5px}",
            "#" + PANEL_ID + " .lg-nav-item{display:flex;align-items:center;gap:10px;min-height:42px;padding:0 10px;border:1px solid transparent;border-radius:11px;background:transparent;color:#ded8e1;text-align:left;font:600 13px Arial,sans-serif;cursor:pointer;touch-action:manipulation}",
            "#" + PANEL_ID + " .lg-nav-item[aria-selected=true]{border-color:rgba(244,76,160,.3);background:rgba(244,76,160,.2);color:#fff}",
            "#" + PANEL_ID + " .lg-nav-icon{width:20px;flex:0 0 20px;color:#f3a8d0;text-align:center;font-size:17px}",
            "#" + PANEL_ID + " .lg-profile-slot{margin-top:auto;padding:11px 9px;border:1px solid rgba(255,255,255,.14);border-radius:13px;background:rgba(255,255,255,.06)}",
            "#" + PANEL_ID + " .lg-profile-title{margin-bottom:5px;font-weight:700}",
            "#" + PANEL_ID + " .lg-profile-empty{color:#c6bac5;font-size:11px}",
            "#" + PANEL_ID + " .lg-main{flex:1;min-width:0;min-height:0;padding:21px 22px 42px;overflow:hidden}",
            "#" + PANEL_ID + " .lg-content{width:100%;height:100%;min-width:0;overflow:auto;padding:0 10px 18px 0;overscroll-behavior:contain;scrollbar-width:thin;touch-action:pan-y;-webkit-overflow-scrolling:touch}",
            "#" + PANEL_ID + " .lg-title{margin:0 0 6px;font-size:22px;font-weight:700}",
            "#" + PANEL_ID + " .lg-subtitle{margin:0 0 16px;color:#aaa2ad;font-size:12px;line-height:1.5}",
            "#" + PANEL_ID + " .lg-copy{margin:0 0 8px;color:#e4d8e2;line-height:1.5}",
            "#" + PANEL_ID + " .lg-card{margin:0 0 10px;padding:12px;border:1px solid rgba(255,255,255,.17);border-radius:15px;background:rgba(255,255,255,.075);box-shadow:inset 0 1px 0 rgba(255,255,255,.08)}",
            "#" + PANEL_ID + " .lg-label{display:block;margin:0 0 8px;font-weight:700}",
            "#" + PANEL_ID + " .lg-link{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:42px;padding:0 12px;margin:7px 0;border:1px solid rgba(255,183,218,.3);border-radius:11px;background:rgba(244,76,160,.12);color:#fff;text-decoration:none;font-weight:700}",
            "#" + PANEL_ID + " .lg-input{display:block;width:100%;height:42px;padding:0 11px;border:1px solid rgba(255,255,255,.24);border-radius:11px;background:rgba(255,255,255,.1);color:#fff;font:14px Arial,sans-serif;touch-action:manipulation}",
            "#" + PANEL_ID + " .lg-input::placeholder{color:#cfc1cb}",
            "#" + PANEL_ID + " .lg-apply{min-height:42px;padding:0 14px;margin-top:8px;border:1px solid rgba(255,191,221,.5);border-radius:11px;background:rgba(244,76,160,.82);color:#fff;font-weight:700;cursor:pointer;touch-action:manipulation}",
            "#" + PANEL_ID + " .lg-status{min-height:19px;margin:8px 0 0;color:#ffd3e9;font-size:12px;line-height:1.4}",
            "#" + PANEL_ID + " .lg-settings-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}",
            "#" + PANEL_ID + " .lg-settings-actions .lg-apply{flex:1 1 140px}",
            "#" + PANEL_ID + " .lg-resize{position:absolute;right:4px;bottom:4px;z-index:4;width:34px;height:34px;padding:0;border:1px solid rgba(255,183,218,.55);border-radius:10px;background:rgba(244,76,160,.86);color:#fff;font-size:20px;line-height:1;cursor:nwse-resize;touch-action:none}",
            "#" + PANEL_ID + ".lg-minimized .lg-layout{display:none}",
            "@media(max-width:620px){#" + PANEL_ID + " .lg-sidebar{flex-basis:142px;padding-left:7px;padding-right:7px}#" + PANEL_ID + " .lg-main{padding:16px 12px 42px}#" + PANEL_ID + " .lg-nav-item{gap:7px;padding-left:7px;font-size:12px}}",
            "@media(max-width:420px){#" + PANEL_ID + "{border-radius:17px}#" + PANEL_ID + " .lg-sidebar{flex-basis:112px;padding:10px 5px}#" + PANEL_ID + " .lg-nav-item{gap:5px;padding-left:4px;font-size:10px}#" + PANEL_ID + " .lg-nav-icon{width:15px;flex-basis:15px;font-size:14px}#" + PANEL_ID + " .lg-header{gap:6px;padding:7px}#" + PANEL_ID + " .lg-logo{width:48px;height:34px}#" + PANEL_ID + " .lg-brand{font-size:13px}#" + PANEL_ID + " .lg-version,#" + PANEL_ID + " .lg-status-badge{display:none}#" + PANEL_ID + " .lg-icon{width:32px;height:34px}#" + PANEL_ID + " .lg-main{padding:13px 8px 40px}}"
        ].join("\n");
        document.head.appendChild(style);
    }

    function viewport() {
        return { width: window.innerWidth || document.documentElement.clientWidth, height: window.innerHeight || document.documentElement.clientHeight };
    }

    function centerPanel(panel) {
        var view = viewport();
        var maxWidth = Math.max(1, view.width - 16);
        var maxHeight = Math.max(1, view.height - 16);
        panel.style.maxWidth = maxWidth + "px";
        panel.style.maxHeight = maxHeight + "px";
        panel.style.width = Math.min(panelWidth, maxWidth) + "px";
        panel.style.height = Math.min(panelHeight, maxHeight) + "px";
        panel.style.left = Math.max(8, Math.round((view.width - panel.offsetWidth) / 2)) + "px";
        panel.style.top = Math.max(8, Math.round((view.height - panel.offsetHeight) / 2)) + "px";
    }

    function setStatus(message) {
        var status = document.getElementById("lust-glass-panel-status");
        if (status) status.textContent = message;
    }

    function addInfoCard(container, title, description) {
        var card = make("section", "lg-card");
        card.appendChild(make("div", "lg-label", title));
        card.appendChild(make("p", "lg-copy", description));
        container.appendChild(card);
    }

    function addExternalLink(container, title, url) {
        var link = make("a", "lg-link", title);
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.appendChild(make("span", "lg-link-arrow", "↗"));
        container.appendChild(link);
    }

    function makeResourceCard(key) {
        var card = make("section", "lg-card");
        var inputId = "lust-glass-input-" + key;
        var label = make("label", "lg-label", tr(key));
        label.htmlFor = inputId;
        var input = make("input", "lg-input");
        input.id = inputId;
        input.type = "number";
        input.inputMode = "numeric";
        input.pattern = "[0-9]*";
        input.min = "1";
        input.step = "1";
        input.max = "9007199254740991";
        input.value = "";
        input.placeholder = "0";
        input.setAttribute("aria-label", tr(key));
        var add = make("button", "lg-apply", tr("add"));
        add.type = "button";
        bindClick(add, function() {
            var raw = String(input.value || "").trim();
            if (!raw) { setStatus(tr("empty")); return; }
            var amount = Number(raw);
            if (!isFinite(amount) || amount <= 0 || Math.floor(amount) !== amount || amount > 9007199254740991) { setStatus(tr("invalid")); return; }
            var adapter = window.LustModGameAdapter;
            if (!adapter || typeof adapter.add !== "function") { setStatus(tr("unavailable")); return; }
            try {
                if (adapter.add(key, amount) !== true) { setStatus(tr("unavailable")); return; }
                setStatus(tr("added"));
                input.value = "";
            } catch (error) { setStatus(tr("unavailable")); }
        });
        card.appendChild(label);
        card.appendChild(input);
        card.appendChild(add);
        return card;
    }

    function makeSettingRow(container, key, control) {
        var card = make("section", "lg-card");
        var label = make("label", "lg-label", tr(key));
        if (control.id) label.htmlFor = control.id;
        card.appendChild(label);
        card.appendChild(control);
        container.appendChild(card);
    }

    function applyAppearance() {
        var panel = document.getElementById(PANEL_ID);
        var style = document.getElementById("lust-glass-panel-colors");
        if (!style) { style = make("style"); style.id = "lust-glass-panel-colors"; document.head.appendChild(style); }
        style.textContent = "#" + PANEL_ID + "{background:rgba(" + parseInt(settings.customColor.slice(1, 3), 16) + "," + parseInt(settings.customColor.slice(3, 5), 16) + "," + parseInt(settings.customColor.slice(5, 7), 16) + "," + settings.transparency + ")}#" + PANEL_ID + " .lg-nav-item[aria-selected=true],#" + PANEL_ID + " .lg-apply,#" + PANEL_ID + " .lg-link{border-color:" + settings.accent + "}#" + PANEL_ID + " .lg-nav-item[aria-selected=true],#" + PANEL_ID + " .lg-apply{background-color:" + settings.accent + ";}#" + PANEL_ID + " .lg-nav-icon{color:" + settings.accent + ";}";
    }

    function renderSettings(content) {
        var accent = make("input", "lg-input");
        accent.id = "lust-glass-setting-accent"; accent.type = "color"; accent.value = settings.accent;
        accent.addEventListener("input", function() { if (validColor(accent.value)) { settings.accent = accent.value; applyAppearance(); saveSettings(); } });
        makeSettingRow(content, "accent", accent);

        var transparency = make("input", "lg-input");
        transparency.id = "lust-glass-setting-transparency"; transparency.type = "range"; transparency.min = "0.5"; transparency.max = "1"; transparency.step = "0.01"; transparency.value = String(settings.transparency);
        transparency.addEventListener("input", function() { var value = Number(transparency.value); if (isFinite(value)) { settings.transparency = clamp(value, 0.5, 1); applyAppearance(); } });
        transparency.addEventListener("change", saveSettings);
        makeSettingRow(content, "transparency", transparency);

        var custom = make("input", "lg-input");
        custom.id = "lust-glass-setting-custom"; custom.type = "color"; custom.value = settings.customColor;
        custom.addEventListener("input", function() { if (validColor(custom.value)) { settings.customColor = custom.value; applyAppearance(); saveSettings(); } });
        makeSettingRow(content, "custom", custom);

        var language = make("select", "lg-input");
        language.id = "lust-glass-setting-language";
        var id = make("option", "", "Bahasa Indonesia"); id.value = "id"; language.appendChild(id);
        var en = make("option", "", "English"); en.value = "en"; language.appendChild(en);
        language.value = settings.language;
        language.addEventListener("change", function() { settings.language = language.value === "en" ? "en" : "id"; saveSettings(); renderPage("Pengaturan"); });
        makeSettingRow(content, "language", language);

        var actions = make("div", "lg-settings-actions");
        var save = make("button", "lg-apply", tr("save")); save.type = "button";
        bindClick(save, function() { setStatus(saveSettings() ? tr("saved") : tr("storageError")); });
        var reset = make("button", "lg-apply", tr("reset")); reset.type = "button";
        bindClick(reset, function() {
            settings = { accent: defaults.accent, transparency: defaults.transparency, customColor: defaults.customColor, language: defaults.language };
            var ok = saveSettings(); applyAppearance(); renderPage("Pengaturan"); setStatus(ok ? tr("resetDone") : tr("storageError"));
        });
        actions.appendChild(save); actions.appendChild(reset); content.appendChild(actions);
        var status = make("p", "lg-status"); status.id = "lust-glass-panel-status"; status.setAttribute("aria-live", "polite"); content.appendChild(status);
    }

    function renderPage(page) {
        activePage = page;
        var content = document.getElementById("lust-glass-panel-content");
        if (!content) return;
        content.textContent = "";
        var pageKey = page === "Beranda" ? "home" : page === "Main" ? "main" : page === "Pengaturan" ? "settings" : "about";
        content.appendChild(make("h2", "lg-title", tr(pageKey)));

        if (page === "Beranda") {
            content.appendChild(make("p", "lg-subtitle", tr("welcome")));
            addInfoCard(content, tr("profile"), tr("profileNote"));
            addInfoCard(content, tr("status"), tr("active") + " · v1.0.0");
            var community = make("section", "lg-card");
            community.appendChild(make("div", "lg-label", tr("community")));
            addExternalLink(community, tr("whatsapp"), "https://whatsapp.com/channel/0029VbAHLajLo4hjs5gjC43k");
            addExternalLink(community, tr("tiktok"), "https://www.tiktok.com/@zyronex07");
            content.appendChild(community);
            addInfoCard(content, tr("website"), tr("developing"));
        } else if (page === "Main") {
            content.appendChild(makeResourceCard("money"));
            content.appendChild(makeResourceCard("stamina"));
            content.appendChild(makeResourceCard("life"));
            var status = make("p", "lg-status"); status.id = "lust-glass-panel-status"; status.setAttribute("aria-live", "polite"); content.appendChild(status);
        } else if (page === "Pengaturan") {
            renderSettings(content);
        } else {
            var logoCard = make("section", "lg-card");
            var logo = make("img", "lg-about-logo"); logo.src = "img/system/LustModLogo.png"; logo.alt = "LUST MOD"; logo.style.width = "160px"; logo.style.maxWidth = "100%"; logo.style.height = "72px"; logo.style.objectFit = "contain";
            logoCard.appendChild(logo); content.appendChild(logoCard);
            addInfoCard(content, "LUST MOD", tr("description"));
            addInfoCard(content, tr("developer"), tr("version"));
            addInfoCard(content, tr("changelog"), tr("changelogText"));
        }

        var tabs = document.querySelectorAll("#" + PANEL_ID + " .lg-nav-item");
        for (var i = 0; i < tabs.length; i++) {
            var tabPage = tabs[i].getAttribute("data-page");
            tabs[i].setAttribute("aria-selected", tabPage === page ? "true" : "false");
            var tabLabel = tabs[i].querySelector(".lg-nav-label");
            if (tabLabel) tabLabel.textContent = tr(tabPage === "Beranda" ? "home" : tabPage === "Pengaturan" ? "settings" : tabPage === "Tentang" ? "about" : "main");
        }
        applyAppearance();
    }

    function setVisible(visible) {
        var button = document.getElementById(BUTTON_ID);
        var panel = document.getElementById(PANEL_ID);
        if (button) button.style.display = visible ? "block" : "none";
        if (panel) {
            var launcherExpanded = button && button.getAttribute("aria-expanded") === "true";
            panel.style.display = visible && launcherExpanded ? "flex" : "none";
        }
    }

    function setMinimized(panel, value) {
        minimized = value;
        panel.classList.toggle("lg-minimized", minimized);
        var button = document.getElementById("lust-glass-panel-minimize");
        if (button) { button.textContent = minimized ? "+" : "−"; button.setAttribute("aria-label", tr(minimized ? "expand" : "minimize")); }
    }

    function installGestures(panel, header, resizeHandle) {
        function begin(event, mode) {
            if (event.button !== undefined && event.button !== 0) return;
            if (mode === "drag") {
                var target = event.target;
                while (target && target !== header) { if (target.tagName === "BUTTON") return; target = target.parentNode; }
                if (target !== header) return;
            }
            var rect = panel.getBoundingClientRect();
            dragState = { mode: mode, x: event.clientX, y: event.clientY, left: rect.left, top: rect.top, width: panel.offsetWidth, height: panel.offsetHeight };
            if (event.preventDefault) event.preventDefault();
        }
        function move(event) {
            if (!dragState) return;
            var view = viewport();
            var dx = event.clientX - dragState.x, dy = event.clientY - dragState.y;
            if (dragState.mode === "drag") {
                panel.style.left = clamp(dragState.left + dx, 0, Math.max(0, view.width - panel.offsetWidth)) + "px";
                panel.style.top = clamp(dragState.top + dy, 0, Math.max(0, view.height - panel.offsetHeight)) + "px";
            } else {
                var left = parseFloat(panel.style.left) || 0, top = parseFloat(panel.style.top) || 0;
                var maxWidth = Math.max(1, view.width - left), maxHeight = Math.max(1, view.height - top);
                var minWidth = Math.min(520, maxWidth), minHeight = Math.min(380, maxHeight);
                panelWidth = clamp(dragState.width + dx, minWidth, maxWidth);
                panelHeight = clamp(dragState.height + dy, minHeight, maxHeight);
                panel.style.width = panelWidth + "px"; panel.style.height = panelHeight + "px";
            }
            if (event.preventDefault) event.preventDefault();
        }
        function end() { dragState = null; }
        if (window.PointerEvent) {
            header.addEventListener("pointerdown", function(event) { begin(event, "drag"); });
            resizeHandle.addEventListener("pointerdown", function(event) { begin(event, "resize"); });
            window.addEventListener("pointermove", move, true); window.addEventListener("pointerup", end, true); window.addEventListener("pointercancel", end, true);
        } else {
            function point(event) {
                var p = event.touches && event.touches[0] || event.changedTouches && event.changedTouches[0];
                if (!p) return null;
                return { target: event.target, button: 0, clientX: p.clientX, clientY: p.clientY, preventDefault: function() { event.preventDefault(); } };
            }
            header.addEventListener("touchstart", function(event) { var p = point(event); if (p) begin(p, "drag"); }, { passive: false });
            resizeHandle.addEventListener("touchstart", function(event) { var p = point(event); if (p) begin(p, "resize"); }, { passive: false });
            window.addEventListener("touchmove", function(event) { var p = point(event); if (p) move(p); }, { passive: false, capture: true });
            window.addEventListener("touchend", end, true); window.addEventListener("touchcancel", end, true);
        }
        window.addEventListener("resize", function() { centerPanel(panel); });
    }

    function createPanel() {
        if (document.getElementById(PANEL_ID)) return;
        var panel = make("div"); panel.id = PANEL_ID; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "LUST MOD");
        var header = make("header", "lg-header");
        var brand = make("div", "lg-brand-wrap");
        var logo = make("img", "lg-logo"); logo.src = "img/system/LustModLogo.png"; logo.alt = "LUST MOD";
        brand.appendChild(logo); brand.appendChild(make("div", "lg-brand", "LUST MOD"));
        brand.appendChild(make("span", "lg-version", "v1.0.0")); brand.appendChild(make("span", "lg-status-badge", tr("active")));
        header.appendChild(brand);
        var minimize = make("button", "lg-icon", "−"); minimize.id = "lust-glass-panel-minimize"; minimize.type = "button"; minimize.setAttribute("aria-label", tr("minimize"));
        bindClick(minimize, function() { setMinimized(panel, !minimized); });
        var close = make("button", "lg-icon", "×"); close.type = "button"; close.setAttribute("aria-label", tr("close"));
        bindClick(close, function() { panel.style.display = "none"; minimized = false; var launcher = document.getElementById(BUTTON_ID); if (launcher) launcher.setAttribute("aria-expanded", "false"); });
        header.appendChild(minimize); header.appendChild(close);

        var layout = make("div", "lg-layout");
        var sidebar = make("aside", "lg-sidebar");
        sidebar.appendChild(make("div", "lg-nav-title", tr("menu")));
        var nav = make("nav", "lg-nav"); nav.setAttribute("aria-label", tr("menu"));
        var pages = [{ key: "home", page: "Beranda", icon: "⌂" }, { key: "main", page: "Main", icon: "◈" }, { key: "settings", page: "Pengaturan", icon: "⚙" }, { key: "about", page: "Tentang", icon: "ⓘ" }];
        pages.forEach(function(item) {
            var tab = make("button", "lg-nav-item"); tab.type = "button"; tab.setAttribute("data-page", item.page); tab.setAttribute("aria-selected", "false");
            tab.appendChild(make("span", "lg-nav-icon", item.icon)); tab.appendChild(make("span", "lg-nav-label", tr(item.key)));
            bindClick(tab, function() { renderPage(item.page); }); nav.appendChild(tab);
        });
        sidebar.appendChild(nav);
        var profile = make("section", "lg-profile-slot"); profile.appendChild(make("div", "lg-profile-title", tr("profile"))); profile.appendChild(make("div", "lg-profile-empty", tr("profileEmpty"))); sidebar.appendChild(profile);
        var main = make("div", "lg-main"); var content = make("main", "lg-content"); content.id = "lust-glass-panel-content"; main.appendChild(content);
        layout.appendChild(sidebar); layout.appendChild(main);
        var resizeHandle = make("button", "lg-resize", "↘"); resizeHandle.type = "button"; resizeHandle.setAttribute("aria-label", tr("resize"));
        panel.appendChild(header); panel.appendChild(layout); panel.appendChild(resizeHandle);
        installInputBoundary(panel);
        document.body.appendChild(panel);
        installGestures(panel, header, resizeHandle); centerPanel(panel); renderPage(activePage);
        var launcher = document.getElementById(BUTTON_ID); if (launcher) launcher.setAttribute("aria-expanded", "true");
    }

    function createControls() {
        installStyle();
        var launcher = document.getElementById(BUTTON_ID);
        if (!launcher) {
            launcher = make("button", "", "V"); launcher.id = BUTTON_ID; launcher.type = "button";
            launcher.setAttribute("aria-label", tr("launcher")); launcher.setAttribute("aria-expanded", "false");
            bindClick(launcher, function() {
                var panel = document.getElementById(PANEL_ID);
                if (!panel) createPanel();
                else { panel.style.display = "flex"; if (minimized) setMinimized(panel, false); launcher.setAttribute("aria-expanded", "true"); centerPanel(panel); }
            });
            document.body.appendChild(launcher);
        }
        if (!document.getElementById(PANEL_ID)) createPanel();
    }

    if (typeof Scene_Map !== "undefined") {
        var mapStart = Scene_Map.prototype.start;
        Scene_Map.prototype.start = function() { mapStart.apply(this, arguments); createControls(); setVisible(true); };
        var mapUpdate = Scene_Map.prototype.update;
        Scene_Map.prototype.update = function() {
            mapUpdate.apply(this, arguments);
            var busy = !!(window.$gameMessage && window.$gameMessage.isBusy());
            if (busy !== hiddenForMessage) { hiddenForMessage = busy; setVisible(!busy); }
        };
    }
    if (typeof Scene_MenuBase !== "undefined") {
        var menuStart = Scene_MenuBase.prototype.start;
        Scene_MenuBase.prototype.start = function() { menuStart.apply(this, arguments); setVisible(false); };
    }
    if (typeof Scene_Battle !== "undefined") {
        var battleStart = Scene_Battle.prototype.start;
        Scene_Battle.prototype.start = function() { battleStart.apply(this, arguments); setVisible(false); };
    }
    window.addEventListener("resize", function() { var panel = document.getElementById(PANEL_ID); if (panel && panel.style.display !== "none") centerPanel(panel); });
})();
