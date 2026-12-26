# RPG Maker MV Liquid Glass Panel Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox syntax.

**Goal:** Port the supplied Android panel's visual style into a standalone RPG Maker MV plugin UI.

**Architecture:** A single dependency-free JavaScript plugin mounts a fixed DOM launcher and dialog on the map scene. It preserves the pink translucent cards, four sections, and resource labels, while clearly showing that Apply has no verified game integration.

**Tech Stack:** RPG Maker MV 1.6.1 runtime APIs, browser DOM, ES5-compatible JavaScript.

**Spec:** User request to adapt the panel for the game while preserving its design.

## Global Constraints

- Do not use unverified game variables, offsets, or resource mappings.
- Keep the original Android source in the repository.
- UI must work without animation and fit small viewports.
- Do not modify the game asset repository as part of this panel-source change.

## Review Focus

- Missing RPG Maker plugin globals: plugin should wait for Scene_Map availability and avoid duplicate controls.
- Small or resized viewport: dialog should stay within viewport and content should scroll.
- Scene/message transitions: controls should hide outside map and during active messages.
- Touch activation: one tap should trigger one action.
- Game integration unknown: Apply must report that no connection is configured.

---

### Task 1: Add the RPG Maker MV panel plugin and usage notes

**Files:**
- Create: `rpg-maker-mv/LustGlassPanel.js`
- Create: `rpg-maker-mv/README.md`
- Modify: `Readme.md`

- [x] Port Liquid Glass styling to a standalone MV DOM plugin.
- [x] Add launcher, centered dialog, four tabs, resource input cards, minimize and close.
- [x] Keep Apply visibly unintegrated and avoid all game data writes.
- [x] Document loading it after MV core scripts and the lack of runtime verification.
- [x] Run repository whitespace check (`git diff --check`, exit 0). Attempted `node --check`, but Termux Node could not start because its `libc++_shared.so` is missing symbol `_ZNSt6__ndk113__hash_memoryEPKvm`; JavaScript syntax remains unverified.
