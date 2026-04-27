# RPG Map Engine - Agent Documentation

## Project Overview

RPG Map Engine is a **dual-screen tabletop RPG tool** with real-time map sharing, featuring a **Pokemon Emerald-style tile-based map engine**. It enables Dungeon Masters to control game scenes from a laptop while players view the action on a TV or projector.

### Key Features
- Pokemon Emerald-style tile-based maps (16x16 tiles, scaled up for visibility)
- Real-time WebSocket synchronization between DM and Scene views
- Token management with Pokemon-style overworld sprites (160+ sprites)
- Built-in dice roller with animated display
- Random table generator (encounters, weather, treasure, etc.)
- Fog of war and lighting modes (day, dusk, night, dungeon)
- Custom tile/object builder with subtile editor
- Scene save/load functionality

### Architecture Overview
```
┌─────────────────┐      WebSocket       ┌─────────────────┐
│   💻 Laptop     │  ◄────────────────►   │  📺 TV/Display  │
│                 │                      │                 │
│  ┌───────────┐  │    Flask Server      │  ┌───────────┐  │
│  │ DM Panel  │  │  ┌─────────────┐     │  │  Scene    │  │
│  │ (/dm)     │  │  │  Python     │◄────┤  │  View     │  │
│  └─────┬─────┘  │  │  SocketIO   │     │  │ (/scene)  │  │
│        │        │  └─────────────┘     │  └───────────┘  │
└────────┼────────┘                      └─────────────────┘
         │
    ┌────┴──────────────────────┐
    │   Pokemon Assets          │
    │  - Sprites (161+ chars)   │
    │  - Tilesets (Hoenn)       │
    │  - UI elements            │
    └───────────────────────────┘
```

---

## Technology Stack

| Layer | Technology | Version |
|-------|------------|---------|
| Backend | Python | 3.x |
| Web Framework | Flask | 3.0.0 |
| Real-time | Flask-SocketIO | 5.3.6 |
| WebSocket Server | python-socketio | 5.9.0 |
| Async Server | eventlet | 0.33.3 |
| Frontend | Vanilla JavaScript | ES6+ |
| Templating | Jinja2 | (via Flask) |
| Graphics | HTML5 Canvas | - |
| Assets | Pokemon Emerald sprites | pokeemerald-expansion |

### Python Dependencies
```
flask==3.0.0
flask-socketio==5.3.6
python-socketio==5.9.0
eventlet==0.33.3
requests==2.31.0
pillow==10.1.0
```

---

## Project Structure

```
rpg-map-engine/
├── server.py                   # Flask + SocketIO server (main entry point)
├── start.sh                    # Bash startup script with venv management
├── requirements.txt            # Python dependencies
├── README.md                   # User-facing documentation
├── PROJECT_SUMMARY.md          # Development progress summary
├── QUICK_START.txt             # Quick reference guide
├── AGENTS.md                   # This file - AI agent documentation
│
├── templates/                  # Jinja2 HTML templates
│   ├── landing.html            # Entry page with launch options
│   ├── dm.html                 # DM control panel (7 tabs)
│   └── scene.html              # Player-facing display
│
├── static/
│   ├── css/
│   │   ├── dm.css              # DM panel styles (dark theme)
│   │   └── scene.css           # Scene view styles
│   │
│   ├── js/
│   │   ├── tile-engine.js      # Core tile rendering engine (568 lines)
│   │   ├── tile-objects.js     # Object palette & custom builder (387 lines)
│   │   ├── subtile-editor.js   # 8x8 subtile editor (312 lines)
│   │   ├── dm.js               # DM panel logic (376 lines)
│   │   └── scene.js            # Scene view logic (314 lines)
│   │
│   └── assets/
│       ├── sprites/
│       │   ├── people/         # 161+ NPC/character overworld sprites
│       │   │   ├── red.png, blue.png
│       │   │   ├── brendan.png, may.png
│       │   │   ├── gym_leaders/ (brock, misty, etc.)
│       │   │   └── trainers/ (various trainer classes)
│       │   └── pokemon_old/    # 60+ Pokemon follower sprites
│       │
│       ├── tilesets/
│       │   ├── primary/
│       │   │   └── general/    # Main outdoor tileset + palette variants
│       │   └── secondary/
│       │       ├── petalburg/
│       │       ├── rustboro/
│       │       ├── mauville/
│       │       └── fortree/
│       │
│       ├── ui/
│       │   ├── text_window/    # Dialog boxes
│       │   ├── interface/      # Menu frames
│       │   └── battle_interface/ # HP bars, status
│       │
│       └── fonts/              # Pokemon font files
│
├── maps/                       # Saved scenes (JSON format)
│   └── scene1.json
│
├── assets_ref/                 # Reference constants from pokeemerald
│   └── constants/
│       ├── flags.h
│       ├── vars.h
│       └── items.h
│
└── venv/                       # Python virtual environment
```

---

## Running the Application

### Quick Start
```bash
./start.sh
```

### Manual Start
```bash
# Create virtual environment (first time)
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run server
python server.py
```

### Access URLs
- Landing Page: http://localhost:5000/
- DM Panel: http://localhost:5000/dm
- Scene View: http://localhost:5000/scene

---

## Core Components

### 1. Tile Engine (`static/js/tile-engine.js`)

The heart of the map system. Renders Pokemon-style tilemaps on HTML5 Canvas.

```javascript
const tileEngine = new TileEngine('canvas-id', {
    tileSize: 16,       // Base tile size (Pokemon Emerald standard)
    scale: 3,           // Scale factor for visibility
    mapWidth: 40,
    mapHeight: 30
});

// Load a tileset
tileEngine.loadTileset('/static/assets/tilesets/primary/general/tiles.png');

// Add a token with sprite
tileEngine.addToken({
    id: 'hero',
    x: 10,
    y: 15,
    name: 'Brendan',
    spriteUrl: '/static/assets/sprites/people/brendan.png'
});
```

**Key Features:**
- 16x16 pixel tiles with 4 subtiles (8x8 each) in Pokemon format
- Camera panning and zooming
- Token rendering with depth sorting (Y-sort)
- Sprite animation support (frame-based)
- Grid overlay
- Selection highlighting

### 2. Game State (Server-side in `server.py`)

```python
game_state = {
    'map': {
        'type': 'tile',
        'tileset': 'general',
        'width': 40,
        'height': 30,
        'tileSize': 16,
        'zoom': 3,
        'tiles': [[0, 0, 1, ...], ...],  # 2D array of tile IDs
        'overlay_image': None,
        'show_grid': True
    },
    'tokens': [],           # Character/NPC tokens
    'fog_of_war': [],       # Hidden areas
    'scene_name': 'Untitled Scene',
    'lighting': 'day',      # day, night, dusk, dungeon
    'animations': []
}
```

### 3. Token Format

```javascript
{
    id: 'token_0_1234567890',
    name: 'Brendan',
    type: 'player',         // player, enemy, npc, monster, item, trap
    position: { x: 10, y: 15 },
    spriteUrl: '/static/assets/sprites/people/brendan.png',
    color: '#4CAF50'
}
```

---

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | Landing page |
| `/dm` | GET | DM control panel |
| `/scene` | GET | Scene view (player display) |
| `/api/map/update` | POST | Update map configuration |
| `/api/map/resize` | POST | Resize map while preserving tiles |
| `/api/token/add` | POST | Add new token to map |
| `/api/token/move` | POST | Move token with animation |
| `/api/token/remove` | POST | Delete token |
| `/api/roll` | POST | Roll dice (d20, d100, 2d6, etc.) |
| `/api/scene/save` | POST | Save current scene to JSON |
| `/api/scene/load` | POST | Load scene from JSON |

### Example API Calls

**Add Token:**
```javascript
fetch('/api/token/add', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        type: 'player',
        name: 'Hero',
        position: { x: 20, y: 15 },
        color: '#4CAF50'
    })
});
```

**Roll Dice:**
```javascript
fetch('/api/roll', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        type: 'd20',
        modifier: 3,
        description: 'Attack roll'
    })
});
```

---

## SocketIO Events

### Server-to-Client Events

| Event | Payload | Description |
|-------|---------|-------------|
| `game_state` | Full state object | Initial state on connect |
| `map_updated` | Map config object | Map configuration changed |
| `tiles_updated` | 2D tile array | Tile data changed |
| `token_added` | Token object | New token placed |
| `token_moved` | Animation object | Token movement animation |
| `token_removed` | `{ id }` | Token deleted |
| `dice_rolled` | Roll result object | Dice roll result |
| `scene_loaded` | Full state object | Scene loaded |
| `lighting` | `{ mode }` | Lighting mode changed |
| `show_ping` | Position object | Ping animation |
| `drawing_added` | Drawing object | Drawing added |
| `drawings_cleared` | - | All drawings cleared |
| `fog_updated` | Fog array | Fog of war updated |

### Client-to-Server Events

| Event | Payload | Description |
|-------|---------|-------------|
| `dm_command` | `{ command, ... }` | DM control commands |

**DM Commands:**
- `ping` - Highlight location
- `draw` - Add drawing
- `clear_drawings` - Clear all drawings
- `fog_reveal` - Reveal fog area
- `clear_fog` - Clear all fog
- `lighting` - Change lighting mode
- `map_update` - Update map tiles
- `sync_all` - Force full state sync

---

## DM Panel Tabs

1. **Scene** - Scene overview, fog of war, lighting, drawings
2. **Map** - Tileset selection, map size, zoom, full tileset palette
3. **Builder** - Subtile editor, custom object builder
4. **Rolls** - Dice roller with multiple dice types
5. **Tables** - Random encounter, weather, treasure tables
6. **Stats** - Character tracker cards
7. **Tokens** - Token management, sprite selection

---

## Asset System

### Sprites Location
- **People**: `static/assets/sprites/people/` (161+ sprites)
- **Pokemon**: `static/assets/sprites/pokemon_old/` (60+ sprites)

### Using Sprites
```javascript
// In token creation
spriteUrl: '/static/assets/sprites/people/red.png'
spriteUrl: '/static/assets/sprites/people/blue.png'
spriteUrl: '/static/assets/sprites/people/brendan.png'

// Pokemon
spriteUrl: '/static/assets/sprites/pokemon_old/pikachu.png'
spriteUrl: '/static/assets/sprites/pokemon_old/rayquaza_still.png'
```

### Tilesets
- **Primary**: `static/assets/tilesets/primary/general/tiles.png`
- **Palettes**: `tiles_pal00.png` through `tiles_pal15.png`
- **Secondary**: Town/city specific tilesets

---

## Controls

### Scene View
- **Arrow Keys / WASD**: Pan camera
- **+ / -**: Zoom in/out
- **F**: Toggle fullscreen

### DM Panel
- **Click + Drag**: Pan camera or move token
- **Scroll + Ctrl/Cmd**: Zoom
- **Right-click**: Context menu

---

## Development Guidelines

### Code Style
- **Python**: PEP 8 compliant, 4-space indentation
- **JavaScript**: ES6+, 4-space indentation, semicolons
- **CSS**: Custom properties for theming, BEM-like naming

### Adding New Features

**New Tileset:**
1. Add tileset PNG to `static/assets/tilesets/primary/` or `secondary/[name]/`
2. Update `tileset-select` dropdown in `templates/dm.html`
3. Handle in `changeTileset()` function in `static/js/dm.js`

**New Sprite:**
1. Copy PNG to `static/assets/sprites/people/`
2. Add to sprite selector in `templates/dm.html` Tokens tab
3. Reference in `static/js/scene.js` `getTokenSpriteUrl()`

**New API Endpoint:**
1. Add route in `server.py`
2. Emit SocketIO event for real-time updates
3. Add handler in `static/js/scene.js`

### File Organization Rules
- Keep all game logic in `server.py`
- Keep all rendering in `tile-engine.js`
- Keep DM-specific UI in `dm.js`
- Keep scene-specific UI in `scene.js`
- CSS split by view: `dm.css` and `scene.css`

---

## Known Limitations

- Sprite animations are static (no walking animation yet)
- No audio/ambiance system
- Fog of war is area-based, not per-tile
- No initiative tracker
- No built-in character sheet integration

---

## License & Attribution

- **Pokemon assets**: Nintendo property, from `pokeemerald-expansion` project
  - For personal/educational use only
  - Do not distribute commercially
- **Original code**: MIT License

---

## Quick Reference

```bash
# Start server
./start.sh

# Access
DM Panel:   http://localhost:5000/dm
Scene View: http://localhost:5000/scene

# Key files to modify
templates/dm.html       - UI layout
static/js/dm.js         - DM logic
static/js/scene.js      - Scene logic
static/js/tile-engine.js - Rendering
server.py               - Backend
```
