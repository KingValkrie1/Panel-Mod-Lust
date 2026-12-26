/*:
 * @plugindesc Liquid Glass panel UI for RPG Maker MV. UI only; no game values are changed.
 * @author Valkrie
 *
 * @help
 * Adds a square V launcher and a centered Liquid Glass panel to the map scene.
 * The resource Apply controls are intentionally UI-only until a game-specific,
 * verified integration is configured. No variables or actor parameters are written.
 *
 * Load this plugin after the RPG Maker MV core scripts. It can be included as a
 * plugin in js/plugins.js with status true, or loaded as a script after plugins.js.
 */
(function() {
    "use strict";

    var BUTTON_ID = "lust-glass-panel-launcher";
    var PANEL_ID = "lust-glass-panel";
    var STYLE_ID = "lust-glass-panel-style";
    var menuOpen = false;
    var minimized = false;
    var activePage = "Beranda";
    var hiddenForMessage = false;

    function stopEvent(event) {
        event.preventDefault();
        event.stopPropagation();
    }

    function bindClick(element, action) {
        element.addEventListener("click", function(event) {
            stopEvent(event);
            action();
        });
        element.addEventListener("pointerdown", function(event) {
            event.stopPropagation();
        });
        element.addEventListener("touchstart", function(event) {
            event.stopPropagation();
        }, { passive: true });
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
            "#" + BUTTON_ID + "{position:fixed;left:calc(7.6vw + 28px);top:calc(50% - 28px);z-index:2147483000;box-sizing:border-box;width:56px;height:56px;padding:0;border:1px solid rgba(255,220,239,.62);border-radius:16px;background:linear-gradient(145deg,rgba(255,132,195,.96),rgba(166,43,111,.95));box-shadow:inset 0 1px 0 rgba(255,255,255,.36),0 8px 24px rgba(25,8,22,.4);color:#fff;font:700 24px Arial,sans-serif;cursor:pointer;touch-action:manipulation}",
            "#" + PANEL_ID + "{position:fixed;left:8px;top:8px;z-index:2147482999;box-sizing:border-box;width:390px;max-width:calc(100vw - 24px);max-height:calc(100vh - 24px);overflow:hidden;border:1px solid rgba(255,226,241,.38);border-radius:24px;background:linear-gradient(145deg,rgba(54,37,52,.94),rgba(24,21,31,.94));box-shadow:inset 0 1px 0 rgba(255,255,255,.22),0 22px 58px rgba(0,0,0,.46);color:#fff;font:14px Arial,sans-serif}",
            "#" + PANEL_ID + " *{box-sizing:border-box}",
            "#" + PANEL_ID + " .lg-header{display:flex;align-items:center;gap:8px;padding:12px 14px;background:rgba(255,255,255,.075);border-bottom:1px solid rgba(255,255,255,.12)}",
            "#" + PANEL_ID + " .lg-brand{flex:1;font-size:17px;font-weight:700;letter-spacing:.5px}",
            "#" + PANEL_ID + " .lg-icon{width:38px;height:38px;border:1px solid rgba(255,255,255,.25);border-radius:12px;background:rgba(255,255,255,.09);color:#fff;font-size:20px;cursor:pointer}",
            "#" + PANEL_ID + " .lg-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;padding:10px 10px 6px}",
            "#" + PANEL_ID + " .lg-tab{min-height:38px;padding:7px 3px;border:1px solid transparent;border-radius:11px;background:transparent;color:#e8dce5;font-size:11px;cursor:pointer}",
            "#" + PANEL_ID + " .lg-tab[aria-selected=true]{border-color:rgba(255,183,218,.32);background:rgba(244,76,160,.2);color:#fff}",
            "#" + PANEL_ID + " .lg-content{max-height:calc(100vh - 150px);overflow:auto;padding:8px 16px 16px;overscroll-behavior:contain}",
            "#" + PANEL_ID + " .lg-title{margin:4px 0 12px;font-size:21px;font-weight:700}",
            "#" + PANEL_ID + " .lg-copy{margin:0 0 12px;color:#ddd1dc;line-height:1.5}",
            "#" + PANEL_ID + " .lg-card{margin:0 0 10px;padding:12px;border:1px solid rgba(255,255,255,.15);border-radius:16px;background:rgba(255,255,255,.075);box-shadow:inset 0 1px 0 rgba(255,255,255,.08)}",
            "#" + PANEL_ID + " .lg-label{display:block;margin:0 0 8px;font-weight:700}",
            "#" + PANEL_ID + " .lg-input{width:100%;height:42px;padding:0 12px;border:1px solid rgba(255,255,255,.19);border-radius:11px;background:rgba(255,255,255,.09);color:#fff;font:14px Arial,sans-serif}",
            "#" + PANEL_ID + " .lg-input::placeholder{color:#b8abb5}",
            "#" + PANEL_ID + " .lg-apply{width:100%;min-height:42px;margin-top:7px;border:1px solid rgba(255,191,221,.45);border-radius:12px;background:linear-gradient(145deg,rgba(244,76,160,.85),rgba(172,45,116,.9));color:#fff;font-weight:700;cursor:pointer}",
            "#" + PANEL_ID + " .lg-status{min-height:18px;margin:8px 0 0;color:#ffd3e9;font-size:11px;line-height:1.4}",
            "#" + PANEL_ID + " .lg-minimized .lg-tabs,#" + PANEL_ID + " .lg-minimized .lg-content{display:none}",
            "@media(max-width:420px){#" + PANEL_ID + "{border-radius:20px}#" + BUTTON_ID + "{left:12px;width:52px;height:52px}}"
        ].join("\n");
        document.head.appendChild(style);
    }

    function setStatus(message) {
        var status = document.getElementById("lust-glass-panel-status");
        if (status) status.textContent = message;
    }

    function makeResourceCard(name) {
        var card = make("section", "lg-card");
        var label = make("label", "lg-label", name);
        var input = make("input", "lg-input");
        input.type = "number";
        input.inputMode = "numeric";
        input.placeholder = "Masukkan angka";
        input.setAttribute("aria-label", name);
        var apply = make("button", "lg-apply", "APPLY");
        apply.type = "button";
        bindClick(apply, function() {
            setStatus("UI siap. Integrasi game untuk " + name + " belum dipasang.");
        });
        card.appendChild(label);
        card.appendChild(input);
        card.appendChild(apply);
        return card;
    }

    function addInfoCard(container, title, description) {
        var card = make("section", "lg-card");
        card.appendChild(make("div", "lg-label", title));
        card.appendChild(make("p", "lg-copy", description));
        container.appendChild(card);
    }

    function renderPage(page) {
        activePage = page;
        var content = document.getElementById("lust-glass-panel-content");
        if (!content) return;
        content.textContent = "";
        content.appendChild(make("h2", "lg-title", page));

        if (page === "Beranda") {
            content.appendChild(make("p", "lg-copy", "Selamat datang di LUST MOD"));
            addInfoCard(content, "Liquid Glass", "Panel UI untuk RPG Maker MV.");
            addInfoCard(content, "Status integrasi", "Tampilan siap; fungsi mod belum dihubungkan ke data game.");
        } else if (page === "Main") {
            content.appendChild(makeResourceCard("Uang"));
            content.appendChild(makeResourceCard("Stamina"));
            content.appendChild(makeResourceCard("Poin Kehidupan"));
            content.appendChild(make("p", "lg-status", "UI saja: Apply belum mengubah nilai game."));
            var status = content.lastChild;
            status.id = "lust-glass-panel-status";
        } else if (page === "Pengaturan") {
            addInfoCard(content, "Accent Color", "Pink · #F44CA0");
            addInfoCard(content, "UI Scale", "Tampilan menyesuaikan lebar layar.");
            addInfoCard(content, "Menu Transparency", "Panel memakai warna kaca transparan.");
        } else {
            addInfoCard(content, "LUST MOD", "Panel UI Liquid Glass untuk RPG Maker MV.");
            addInfoCard(content, "Integrasi game", "Belum dikonfigurasi karena pemetaan nilai game belum diverifikasi.");
        }

        var tabs = document.querySelectorAll("#" + PANEL_ID + " .lg-tab");
        for (var i = 0; i < tabs.length; i++) {
            tabs[i].setAttribute("aria-selected", tabs[i].textContent === page ? "true" : "false");
        }
    }

    function centerPanel(panel) {
        var viewportWidth = window.innerWidth || document.documentElement.clientWidth;
        var viewportHeight = window.innerHeight || document.documentElement.clientHeight;
        var left = Math.max(8, Math.round((viewportWidth - panel.offsetWidth) / 2));
        var top = Math.max(8, Math.round((viewportHeight - panel.offsetHeight) / 2));
        panel.style.left = left + "px";
        panel.style.top = top + "px";
    }

    function removePanel() {
        var panel = document.getElementById(PANEL_ID);
        if (panel && panel.parentNode) panel.parentNode.removeChild(panel);
        menuOpen = false;
        minimized = false;
        var button = document.getElementById(BUTTON_ID);
        if (button) button.setAttribute("aria-expanded", "false");
    }

    function setOpen(open) {
        if (!open) {
            removePanel();
            return;
        }
        if (!document.getElementById(PANEL_ID)) createPanel();
    }

    function createPanel() {
        if (document.getElementById(PANEL_ID)) return;
        var panel = make("div");
        panel.id = PANEL_ID;
        panel.setAttribute("role", "dialog");
        panel.setAttribute("aria-label", "Panel mod LUST");

        var header = make("header", "lg-header");
        header.appendChild(make("div", "lg-brand", "LUST MOD"));
        var minimize = make("button", "lg-icon", "−");
        minimize.type = "button";
        minimize.setAttribute("aria-label", "Minimalkan panel");
        bindClick(minimize, function() {
            minimized = !minimized;
            panel.classList.toggle("lg-minimized", minimized);
            minimize.textContent = minimized ? "+" : "−";
            minimize.setAttribute("aria-label", minimized ? "Perluas panel" : "Minimalkan panel");
            centerPanel(panel);
        });
        var close = make("button", "lg-icon", "×");
        close.type = "button";
        close.setAttribute("aria-label", "Tutup panel");
        bindClick(close, function() { setOpen(false); });
        header.appendChild(minimize);
        header.appendChild(close);

        var tabs = make("nav", "lg-tabs");
        tabs.setAttribute("aria-label", "Bagian panel");
        ["Beranda", "Main", "Pengaturan", "Tentang"].forEach(function(page) {
            var tab = make("button", "lg-tab", page);
            tab.type = "button";
            tab.setAttribute("aria-selected", "false");
            bindClick(tab, function() { renderPage(page); });
            tabs.appendChild(tab);
        });
        var content = make("main", "lg-content");
        content.id = "lust-glass-panel-content";

        panel.appendChild(header);
        panel.appendChild(tabs);
        panel.appendChild(content);
        document.body.appendChild(panel);
        menuOpen = true;
        var button = document.getElementById(BUTTON_ID);
        if (button) button.setAttribute("aria-expanded", "true");
        renderPage(activePage);
        centerPanel(panel);
    }

    function createControls() {
        installStyle();
        if (document.getElementById(BUTTON_ID)) return;

        var button = make("button", "", "V");
        button.id = BUTTON_ID;
        button.type = "button";
        button.setAttribute("aria-label", "Buka panel mod LUST");
        button.setAttribute("aria-expanded", "false");
        bindClick(button, function() {
            setOpen(!document.getElementById(PANEL_ID));
        });
        document.body.appendChild(button);
    }

    function setControlsVisible(visible) {
        var button = document.getElementById(BUTTON_ID);
        var panel = document.getElementById(PANEL_ID);
        if (button) button.style.display = visible ? "block" : "none";
        if (!visible && panel) removePanel();
        if (visible && panel && menuOpen) centerPanel(panel);
    }

    if (typeof Scene_Map !== "undefined") {
        var mapStart = Scene_Map.prototype.start;
        Scene_Map.prototype.start = function() {
            mapStart.apply(this, arguments);
            createControls();
            setControlsVisible(true);
        };

        var mapUpdate = Scene_Map.prototype.update;
        Scene_Map.prototype.update = function() {
            mapUpdate.apply(this, arguments);
            var busy = !!(window.$gameMessage && $gameMessage.isBusy());
            if (busy !== hiddenForMessage) {
                hiddenForMessage = busy;
                setControlsVisible(!busy);
            }
        };
    }

    if (typeof Scene_Base !== "undefined") {
        var baseSceneStart = Scene_Base.prototype.start;
        Scene_Base.prototype.start = function() {
            baseSceneStart.apply(this, arguments);
            if (!(this instanceof Scene_Map)) setControlsVisible(false);
        };
    }

    window.addEventListener("resize", function() {
        var panel = document.getElementById(PANEL_ID);
        if (panel && menuOpen) centerPanel(panel);
    });
})();
