# 🎲 RPG Map Engine

A dual-screen tabletop RPG tool with real-time map sharing. Perfect for in-person or virtual tabletop gaming sessions.

## Features

- **🗺️ Google Maps Integration** - Use real-world locations as your battle maps
- **⚡ Real-time Sync** - DM controls instantly appear on the scene view
- **🎭 Token System** - Place and move player, enemy, NPC tokens
- **🎲 Built-in Dice Roller** - Roll dice with modifiers, visible to all players
- **📋 Random Tables** - Quick encounter, weather, treasure rolls
- **🌫️ Fog of War** - Reveal areas progressively
- **🌓 Lighting Modes** - Day, dusk, night, dungeon atmospheres
- **✏️ Drawing Tools** - Sketch on the map in real-time

## Quick Start

### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

### 2. Get Google Maps API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable the **Maps JavaScript API**
4. Create an API key
5. Replace `YOUR_API_KEY` in:
   - `templates/dm.html`
   - `templates/scene.html`

### 3. Run the Server

```bash
python server.py
```

Or use the startup script:
```bash
./start.sh
```

### 4. Open in Browser

- **DM Panel**: http://localhost:5000/dm
- **Scene View**: http://localhost:5000/scene

## Setup for Game Session

### Physical Tabletop (Recommended)
1. **Laptop**: Open DM Panel (`/dm`)
2. **TV/Projector**: Open Scene View (`/scene`)
3. **Cast** the Scene View tab to your display
4. Players see the map, you control everything from your laptop

### Virtual Session
1. Share your screen showing the Scene View
2. Use the DM Panel on a second monitor

## How to Use

### DM Panel Tabs

#### 🗺️ Scene Tab
- **Search Location**: Find real-world places to use as maps
- **Grid Size**: Adjust tactical grid overlay
- **Fog of War**: Hide/reveal areas
- **Lighting**: Set atmospheric lighting

#### 🎲 Rolls Tab
- Click dice buttons for quick rolls
- Set modifiers and descriptions
- All rolls appear on Scene View

#### 📋 Tables Tab
- Random encounter generator
- Weather, treasure, NPC mood tables
- Custom table support

#### 👥 Stats Tab
- Track character HP, AC, Level
- Quick party overview

#### 🎭 Tokens Tab
- Add tokens to the map
- Select and customize tokens
- Delete or duplicate tokens

### Token Controls
- **Click map** to place tokens (if tool selected)
- **Drag tokens** to move them
- **Click token** to select and edit

### Scene Management
- **Save Scene**: Save current map + tokens
- **Load Scene**: Restore saved scene
- **Push to Scene**: Force sync to scene view

## Architecture

```
┌─────────────┐      WebSocket       ┌─────────────┐
│   DM Panel  │ ◄──────────────────► │   Server    │
│  (Control)  │                      │  (Python)   │
└─────────────┘                      └──────┬──────┘
                                            │
┌─────────────┐      WebSocket            │
│  Scene View │ ◄─────────────────────────┘
│  (Display)  │
└─────────────┘
```

## Customization

### Adding Custom Tokens

Edit `static/js/dm.js` and add to the `addToken` function:

```javascript
function addToken(type, name) {
    // ... existing code
    const tokenTypes = {
        // Add your custom types
        dragon: { color: '#8B0000', icon: '🐉' },
        castle: { color: '#808080', icon: '🏰' }
    };
}
```

### Adding Random Tables

Edit the `tables` object in `static/js/dm.js`:

```javascript
const tables = {
    my_custom_table: [
        "Result 1", "Result 2", "Result 3"
    ]
};
```

Then add a button in `templates/dm.html`:

```html
<button class="table-btn" onclick="rollOnTable('my_custom_table')">
    🎲 My Table
</button>
```

### Changing Default Location

In `server.py`, modify the `game_state`:

```python
'center': {'lat': 51.5074, 'lng': -0.1278},  # London
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/map/update` | POST | Update map position/zoom |
| `/api/token/add` | POST | Add new token |
| `/api/token/move` | POST | Move existing token |
| `/api/token/remove` | POST | Delete token |
| `/api/roll` | POST | Roll dice |
| `/api/scene/save` | POST | Save scene to file |
| `/api/scene/load` | POST | Load scene from file |

## File Structure

```
rpg-map-engine/
├── server.py              # Flask + SocketIO server
├── requirements.txt       # Python dependencies
├── start.sh              # Startup script
├── README.md             # This file
├── static/
│   ├── css/
│   │   ├── dm.css        # DM panel styles
│   │   └── scene.css     # Scene view styles
│   ├── js/
│   │   ├── dm.js         # DM panel logic
│   │   └── scene.js      # Scene view logic
│   └── assets/           # Images, sounds
├── templates/
│   ├── dm.html           # DM panel HTML
│   ├── scene.html        # Scene view HTML
│   └── landing.html      # Landing page
└── maps/                 # Saved scenes
```

## Tips & Tricks

1. **Use Satellite View** for realistic terrain
2. **Zoom Levels**: 
   - City overview: 12-13
   - District: 15-16
   - Building: 18-20
3. **Grid Size**: 50px works well for most zoom levels
4. **Fog of War**: Draw slowly to reveal areas gradually

## Known Limitations

- Google Maps API has usage limits (free tier: $200/month credit)
- Token animations are simple (no pathfinding)
- No built-in character sheet integration (yet)

## Future Ideas

- [ ] Audio ambiance per location
- [ ] Weather effects overlay
- [ ] Initiative tracker
- [ ] Chat system
- [ ] Image upload for custom maps
- [ ] hex grid option
- [ ] 3D terrain view
- [ ] Player mobile app

## License

MIT License - Use for your games!

## Credits

Built with:
- Flask & SocketIO
- Google Maps API
- Love for tabletop RPGs ❤️
