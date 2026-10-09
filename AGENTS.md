# RPG Map Engine — Agent Guide

A **tile-based tabletop RPG map builder** with Pokémon Emerald-style assets (16×16 tiles, Hoenn tilesets, overworld sprites; personal/educational use only).

**Intended product:** a dual-screen tool — a DM builds scenes on a laptop (`/dm`) while players watch a TV (`/scene`), synced over SocketIO.

> **⚠ What exists today (re-verified 2026-10-09):** the backend is a **22-line Flask dev server** (`server.py`). There is no SocketIO server, no REST API and no `/scene` route. Treat `README.md`, `PROJECT_SUMMARY.md`, `BUILDER_README.md` and the `GAME_CONCEPT*.md` files as *aspirational design*, not as a description of the code.

## Running

```bash
./start.sh          # or: python server.py   (own venv/)
```

Serves on **0.0.0.0:5000**, which collides with `piper-tts.service` (localhost:5000) — stop piper-tts first or change the port in `server.py`.

| Route | Template | What |
|---|---|---|
| `/` | `simple_builder.html` | Self-contained "0x72 Dungeon Builder" (inline JS/CSS, save/export built in) — the page you actually get |
| `/dm` | `dm.html` + `static/js/dm.js` | Client-side tile painter: paint/fill/erase, searchable Tiles/Sprites palette, zoom, floor + object layers, import. **No fetch, no SocketIO, no localStorage — state is lost on reload** |
| `/static/<path>` | — | Static files |

`landing.html` and `scene.html` exist but have **no route**.

## Code status

- **`static/js/tile-engine.js`** (`TileEngine`) — real, usable canvas engine: `init`, `loadTileset`, `addToken` / `removeToken` / `moveToken`, `setMapData`, `centerCamera`, `fitToScreen`, camera clamping, grid + selection rendering.
- **Scene viewer** (`scene.html` + `scene.js`) — dead: loads socket.io from a CDN and listens for `game_state`, `map_updated`, `tiles_updated`, `scene_loaded`… but no server emits them. Only `F` (fullscreen) works. Not routed.
- **Orphaned JS** (referenced by no template — verify before resurrecting): `unified-builder.js` (later-gen builder, superseded?), `subtile-editor.js` (8×8 subtile editor), `tile-objects.js` (object palette).
- `requirements.txt` lists flask-socketio / eventlet, which are **not wired into** `server.py`.
- Assets: `static/assets/` — `sprites/people` (161+), `sprites/pokemon_old` (60+), `tilesets/primary/general` (+ `tiles_pal00..15.png`) and `secondary/` (petalburg, rustboro, mauville, fortree), `ui/`, `fonts/`. `maps/scene1.json` is a saved sample; `assets_ref/constants/` holds pokeemerald headers; `generate_*tilesets.py` produce tilesets.

## Planned design (not implemented)

Flask-SocketIO server holding `game_state` (map, tokens, fog, lighting); REST-ish `/api/map/*`, `/api/token/*`, `/api/roll`, `/api/scene/*`; events `game_state`, `map_updated`, `tiles_updated`, `token_*`, `dice_rolled`, `scene_loaded`, `fog_updated`, `dm_command`; a DM panel (Scene, Map, Builder, Rolls, Tables, Stats, Tokens), fog of war, day/dusk/night/dungeon lighting. `scene.js` and `tile-engine.js` were written against this — **if you build the backend, match those client expectations first.**

## Guidelines

Python PEP 8 (4-space); JS ES6+, 4-space, semicolons. The user is visual-first — look at pages in the browser rather than describing them. There are no automated tests; verify manually in the browser.
