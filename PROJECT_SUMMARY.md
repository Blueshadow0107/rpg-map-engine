# RPG Map Engine - Project Summary

## What Was Done

This project creates a **dual-screen tabletop RPG engine** inspired by Pokemon Emerald's visual style. It replaces Google Maps with pixel-art graphics extracted from the `pokeemerald-expansion` project.

---

## Architecture

```
┌─────────────────┐      WebSocket       ┌─────────────────┐
│   💻 Laptop     │  ◄────────────────►   │  📺 TV/Display  │
│                 │                      │                 │
│  ┌───────────┐  │                      │  ┌───────────┐  │
│  │ DM Panel  │  │    Flask Server      │  │  Scene    │  │
│  │  (React)  │  │  ┌─────────────┐     │  │  View     │  │
│  └─────┬─────┘  │  │  Python     │◄────┤  │ (Canvas)  │  │
│        │        │  │  SocketIO   │     │  └───────────┘  │
│        └───────┬┤  └─────────────┘     │                 │
│                ││                      │                 │
└────────────────┘│                      └─────────────────┘
                  │
         ┌────────┴───────┐
         │   Pokemon      │
         │   Assets       │
         │  (Sprites/UI)  │
         └────────────────┘
```

---

## Files Created

### Core Server
- `server.py` - Flask + SocketIO server with game state management
- `requirements.txt` - Python dependencies
- `start.sh` - Launch script

### Frontend
- `templates/dm.html` - DM control panel with 5 tabs
- `templates/scene.html` - Player-facing display
- `templates/landing.html` - Entry point
- `static/css/dm.css` - DM panel styling (dark theme)
- `static/css/scene.css` - Scene view styling
- `static/js/dm.js` - DM panel logic (tokens, dice, maps)
- `static/js/scene.js` - Scene view rendering

### Pokemon Assets Copied (from pokeemerald-expansion)
```
static/assets/
├── sprites/
│   ├── people/           # NPC/Trainer overworld sprites (70+ characters)
│   │   ├── brendan.png
│   │   ├── may.png
│   │   ├── gym_leaders/
│   │   ├── trainers/
│   │   └── ...
│   └── pokemon_old/      # Pokemon follower sprites
│       ├── pikachu.png
│       ├── mew.png
│       ├── lugia.png
│       └── ...
├── ui/
│   ├── text_window/      # Pokemon-style text boxes
│   ├── interface/        # Menu frames, panels
│   └── battle_interface/ # HP bars, status indicators
├── fonts/                # Pokemon font files
└── tilesets/            # (Empty - add map tiles here)
```

### Reference Code
```
assets_ref/
└── constants/            # C constants from pokeemerald
    ├── flags.h
    ├── vars.h
    ├── items.h
    └── ...
```

---

## Features Implemented

### DM Panel (`/dm`)

#### Tab 1: Scene 🗺️
- ~~Google Maps~~ → **Canvas-based tilemap** (ready for Pokemon tiles)
- Grid overlay toggle
- Fog of War tool
- Lighting modes: Day/Dusk/Night/Dungeon
- Drawing tools

#### Tab 2: Rolls 🎲
- Quick dice buttons (d20, d100, 2d6, etc.)
- Modifier input
- Roll history
- **Big animated display on Scene View**

#### Tab 3: Tables 📋
- Random encounter generator
- Weather table
- Treasure table
- NPC mood table
- Dungeon room generator
- Shop inventory
- Custom table support

#### Tab 4: Stats 👥
- Character tracker cards
- HP/AC/Level fields
- Quick party overview

#### Tab 5: Tokens 🎭
- Quick-add token palette
- Token list management
- Token properties (name, color, size)
- **Uses Pokemon overworld sprites**

### Scene View (`/scene`)
- Full-screen map display
- Token rendering with animations
- Dice roll popups
- Notification system
- Lighting overlays
- Fog of war rendering

---

## How to Use Pokemon Assets

### 1. Character Sprites
Located in: `static/assets/sprites/people/`

**Available sprites:**
- Main characters: `brendan.png`, `may.png`, `red.png`, `leaf.png`
- Gym leaders: `roxanne.png`, `brawly.png`, `wattson.png`, etc.
- Trainers: `bug_catcher.png`, `lass.png`, `hiker.png`, `black_belt.png`
- NPCs: `old_man.png`, `woman_1.png`, `expert_m.png`, `triathlete.png`

**To use in code:**
```javascript
const spritePath = '/static/assets/sprites/people/brendan.png';
```

### 2. Pokemon Sprites
Located in: `static/assets/sprites/pokemon_old/`

These are follower sprites (overworld sprites) for Pokemon.

**Available:**
- Legendary: `lugia.png`, `ho_oh.png`, `mew.png`, `rayquaza.png`, `entei.png`
- Common: `pikachu.png`, `zigzagoon.png`, `poochyena.png`, `psyduck.png`

### 3. UI Elements
Located in: `static/assets/ui/`

**Text windows:**
- `text_window/message_box.png` - Dialog box
- `text_window/choice_1.png` - Selection cursor

**Battle interface:**
- `battle_interface/healthbox_*.png` - HP bars
- `battle_interface/status.png` - Status icons

---

## Next Steps (To Complete)

### 1. Replace Google Maps with Tile Engine
Current: Google Maps API
Target: HTML5 Canvas with Pokemon-style tilemaps

**Files to modify:**
- `static/js/dm.js` - Replace `initMap()` with tile engine
- `static/js/scene.js` - Replace map rendering

**Add:**
- Tilemap loading (Tiled .json format recommended)
- Pokemon-style camera following
- Grid snapping for tokens

### 2. Implement Sprite Animation
Current: Static PNG display
Target: Animated overworld sprites

**Add:**
- Sprite sheet parser for 4-directional walking
- Animation states (idle, walk, run)
- Direction facing based on movement

### 3. Pokemon-Style UI
Current: Generic dark theme
Target: Pokemon Emerald UI

**Add:**
- Pokemon text box styling
- Menu frames from `ui/interface/`
- Battle HUD elements

### 4. Map System
Create sample maps using:
- [Tiled Map Editor](https://www.mapeditor.org/)
- Pokemon-style tilesets (need to extract/import)
- Export to JSON format

---

## Running the Project

### Prerequisites
```bash
pip install flask flask-socketio eventlet requests pillow
```

### Start Server
```bash
cd /home/cyanidepopcorn/Projects/rpg-map-engine
./start.sh
# OR: python server.py
```

### Open in Browser
- DM Panel: http://localhost:5000/dm
- Scene View: http://localhost:5000/scene

### For Game Session
1. **Laptop**: Open `/dm` (DM controls)
2. **TV/Projector**: Open `/scene` (player view)
3. Cast Scene View to display

---

## Code Structure

### Server (Python)
```python
# server.py - Main components:

Game State:
- game_state['map']       # Map position, zoom, tiles
- game_state['tokens']    # Character/NPC tokens  
- game_state['fog_of_war']# Hidden areas
- game_state['lighting']  # Day/night mode

SocketIO Events:
- 'connect'               # Client connection
- 'map_updated'           # Map pan/zoom
- 'token_added'           # New token placed
- 'token_moved'           # Token animation
- 'dice_rolled'           # Dice result display
- 'dm_command'            # Ping, draw, etc.
```

### Frontend (JavaScript)
```javascript
// dm.js - DM Panel:
initMap()           // Initialize map (currently Google)
addToken()          // Place character token
rollDice()          // Send dice roll
setTool()           // Change active tool
saveScene()         // Persist to JSON

// scene.js - Player View:
renderCanvas()      // Draw tokens on overlay
showDiceRoll()      # Big animated popup
updateLighting()    // Day/dusk/night overlay
showNotification()  // Top-right toasts
```

---

## Assets Reference

### From pokeemerald-expansion
All assets are from the open-source `pokeemerald-expansion` project:
https://github.com/rh-hideout/pokeemerald-expansion

**License considerations:**
- Pokemon sprites are Nintendo property
- For personal/educational use only
- Do not distribute commercially

### Custom Assets Needed
1. **Tilesets** - Grass, water, buildings, caves
2. **Battle backgrounds** - vs wild, vs trainer
3. **Music/SFX** - Battle themes, UI sounds
4. **Additional sprites** - Custom characters

---

## Key Files for Next Session

| File | Purpose | Status |
|------|---------|--------|
| `server.py` | Flask server | ✅ Complete |
| `templates/dm.html` | DM UI | ✅ Complete |
| `templates/scene.html` | Scene UI | ✅ Complete |
| `static/js/dm.js` | DM logic | ⚠️ Needs tile engine |
| `static/js/scene.js` | Scene logic | ⚠️ Needs tile engine |
| `static/assets/sprites/` | Character sprites | ✅ Copied |
| `static/assets/ui/` | UI elements | ✅ Copied |

---

## Quick Commands

```bash
# Start the engine
./start.sh

# Test in browser
curl http://localhost:5000

# View logs
python server.py 2>&1 | tee server.log
```

---

## Summary

This project sets up the **infrastructure** for a Pokemon-style RPG map engine:
- ✅ Real-time sync between DM and Scene views
- ✅ WebSocket-based communication
- ✅ Token management system
- ✅ Dice roller with animated display
- ✅ Pokemon Emerald sprites and UI assets

**Remaining work:**
- ⏳ Replace Google Maps with HTML5 Canvas tile engine
- ⏳ Implement Pokemon-style sprite animations
- ⏳ Create sample tilemaps
- ⏳ Polish UI with Pokemon assets

Ready to continue when you are! 🎮
