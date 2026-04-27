# Tilesets Directory

Place your tileset PNG files here.

## Directory Structure

```
static/assets/tilesets/
├── primary/           # Floor/wall tiles (16x16 grid)
│   ├── dungeon/tiles.png
│   ├── forest/tiles.png
│   ├── city/tiles.png
│   └── cave/tiles.png
│
└── sprites/           # Animated characters/objects
    └── dungeon/
        ├── slime.png
        ├── hero.png
        ├── chest.png
        └── [more...]
```

---

## 🎨 WHERE TO DOWNLOAD FREE TILESETS

### 1. **itch.io** (Best Quality)
**Direct free downloads, artist-supported**

| Tileset | Style | Link |
|---------|-------|------|
| **0x72's Dungeon** | Dungeon | https://0x72.itch.io/dungeontileset-ii |
| **0x72's Roguelike** | Fantasy | https://0x72.itch.io/16x16-dungeon-tileset |
| **Kenney RPG Pack** | RPG/City | https://kenney.nl/assets/rpg-base-pack |
| **Pixel Poem** | Nature | https://pixel-poem.itch.io/ |
| **Zegley** | Various | https://zegley.itch.io/ |

**How to download from itch.io:**
1. Click the link
2. Look for "Download Now" button
3. Enter $0 (or donate if you want)
4. Download the ZIP
5. Extract PNG files

---

### 2. **OpenGameArt.org** (Huge Collection)
**Community-made, free licenses**

| Search Terms | URL |
|--------------|-----|
| 16x16 RPG tiles | https://opengameart.org/art-search?keys=16x16+rpg+tileset |
| Forest/nature | https://opengameart.org/art-search?keys=forest+tileset |
| Dungeon/cave | https://opengameart.org/art-search?keys=dungeon+tileset |
| City/urban | https://opengameart.org/art-search?keys=city+tileset |

**Popular artists:**
- **Buch** - https://opengameart.org/users/buch
- **Cethiel** - https://opengameart.org/users/cethiel
- **Calciumtrice** - https://opengameart.org/users/calciumtrice

---

### 3. **GitHub** (Open Source)
**Free, often CC0 licenses**

| Repository | Contains |
|------------|----------|
| https://github.com/kenney-assets | Kenney's complete asset library |
| https://github.com/summonings/16x16-rpg-tiles | RPG tiles pack |

---

## 📥 HOW TO ADD NEW TILESETS

### Step 1: Create Folder
```bash
mkdir static/assets/tilesets/primary/YOUR_NAME
```

### Step 2: Download & Place
Download a tileset PNG and save it as:
```
static/assets/tilesets/primary/YOUR_NAME/tiles.png
```

### Step 3: Update Dropdown
Edit `templates/dm.html` and add your tileset to the dropdown:
```html
<select class="tileset-select" id="tileset-select" onchange="changeTileset()">
    <option value="dungeon">Dungeon</option>
    <option value="forest">Forest</option>  <!-- Add this -->
</select>
```

### Step 4: Refresh
Reload the page and select your new tileset!

---

## 🎭 ADDING SPRITES

Sprites go in `static/assets/tilesets/sprites/dungeon/`

### Sprite Format:
- **PNG with transparency**
- **Horizontal strip layout**
- Each frame: **16x16 pixels**
- Example: 64x16 = 4 animation frames

### Example Sprite Sheets:

| Name | Size | Frames |
|------|------|--------|
| hero.png | 64x16 | 4 (walk animation) |
| slime.png | 64x16 | 4 (bounce animation) |
| chest.png | 48x16 | 3 (open animation) |

### To Add a New Sprite:

1. Save PNG to `static/assets/tilesets/sprites/dungeon/YOUR_SPRITE.png`
2. It will automatically appear in the Sprites palette!

---

## 🎨 RECOMMENDED TILESETS TO DOWNLOAD

### Essential Pack (Start Here):
1. **0x72 Dungeon Tileset** - Dark stone floors, walls, doors
2. **0x72 Roguelike Pack** - Grass, dirt, trees, water
3. **Kenney RPG Pack** - Buildings, roads, city elements

### Expansion Pack:
4. **Forest/Nature** - Trees, grass, flowers
5. **Snow/Ice** - Winter themed
6. **Desert** - Sand, cactus, ruins
7. **Cave** - Rock, crystals, lava
8. **Interior** - Floors, furniture, walls

---

## 📋 TILESET REQUIREMENTS

### Floor Tiles:
- **Format:** PNG
- **Tile size:** 16x16 pixels
- **Layout:** Grid (8 tiles wide recommended)
- **Example:** 128x128 = 64 tiles

### What Makes a Good Tileset:
- ✅ Consistent 16x16 grid
- ✅ Seamless edges on floor tiles
- ✅ Variations (light/dark/texture)
- ✅ Transparent background for objects

---

## 🔗 QUICK LINKS

**Best sites for 16x16 RPG tiles:**
- https://itch.io/game-assets/free/tag-16x16
- https://opengameart.org/art-search?keys=16x16
- https://www.patreon.com/andremari (Toen's Medieval Strategy)

**Want me to download one for you?** Just paste the link!
