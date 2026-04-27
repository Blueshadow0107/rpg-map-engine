# 🎮 The Crystal Caverns - Sprite Sheet Version

**For consistent character designs across all poses!**

---

## 👤 CHARACTER SPRITE SHEETS

Instead of generating separate images, generate **ONE image per character** containing multiple poses in a grid. Then we can split them programmatically!

**Layout:** 2x2 grid (4 poses) or 1x3 strip (3 poses)
**Each pose:** 16x16 pixels
**Total image size:** 32x32 (for 2x2) or 48x16 (for 1x3 strip)

---

### 1. The Player Character - "The Wanderer"

**Sprite Sheet Prompt (2x2 grid - 32x32 total):**
```
8-bit pixel art sprite sheet, 2x2 grid layout, 32x32 pixels total, four poses of the same character: top-left=idle standing, top-right=walking frame 1 legs apart, bottom-left=walking frame 2 legs together, bottom-right=battle stance with sword drawn. Consistent character: wandering adventurer hero, brown leather traveler's cloak, simple tunic and pants, small backpack, walking boots, short brown messy hair, determined expression. Same colors and design across all four poses. Transparent background between sprites, clear grid separation, game asset, vibrant colors, classic JRPG style
```

**Result:** One 32x32 image → Split into four 16x16 sprites

---

### 2. Elder Bramble - The Village Leader

**Sprite Sheet Prompt (1x3 strip - 48x16 total):**
```
8-bit pixel art sprite sheet, horizontal 1x3 strip layout, 48x16 pixels total, three poses of the same elderly character: left=standing idle with walking staff, center=talking/gesturing with hand, right=bowing/respect pose. Consistent character: village elder, long white beard and hair, hunched posture, simple brown robes, wooden walking staff, wise kind face, small round spectacles. Same colors and design across all three poses. Transparent background, clear separation between sprites, game asset, JRPG NPC style
```

**Result:** One 48x16 image → Split into three 16x16 sprites

---

### 3. Luna - The Missing Miner's Daughter

**Sprite Sheet Prompt (2x2 grid - 32x32 total):**
```
8-bit pixel art sprite sheet, 2x2 grid layout, 32x32 pixels total, four poses of the same young girl: top-left=standing with lantern, top-right=running/walking, bottom-left=waving hello, bottom-right=scared/cowering pose. Consistent character: village girl 12 years old, simple green dress, brown hair in braids, worried but hopeful expression, holding small lantern, barefoot. Same colors and design across all four poses. Transparent background between sprites, clear grid separation, game asset
```

**Result:** One 32x32 image → Split into four 16x16 sprites

---

### 4. Thorne - The Mysterious Stranger

**Sprite Sheet Prompt (1x3 strip - 48x16 total):**
```
8-bit pixel art sprite sheet, horizontal 1x3 strip layout, 48x16 pixels total, three poses of the same mysterious figure: left=standing still cloak closed, center=turning to look over shoulder, right=casting spell with hand raised. Consistent character: cloaked figure, dark purple-black hooded cloak, silver mask visible under hood, armored gloves. Same colors and design across all three poses. Ominous aura. Transparent background, clear separation between sprites, game asset, mysterious
```

**Result:** One 48x16 image → Split into three 16x16 sprites

---

### 5. Crystal Wisp - Enemy

**Sprite Sheet Prompt (1x4 strip - 64x16 total):**
```
8-bit pixel art sprite sheet, horizontal 1x4 strip layout, 64x16 pixels total, four animation frames of the same creature: frame 1=idle floating, frame 2=pulsing glow brighter, frame 3=shooting energy projectile, frame 4=damaged/flickering. Consistent creature: floating crystal wisp, glowing blue ethereal entity, geometric crystal shape center, particle effects trailing behind. Same blue glow color across all frames. Animation sequence for game. Transparent background, clear separation, game sprite, magical enemy
```

**Result:** One 64x16 image → Split into four 16x16 animation frames

---

### 6. The Cave Crawler - Boss Enemy

**Sprite Sheet Prompt (2x2 grid - 64x64 total, 32x32 per pose):**
```
8-bit pixel art sprite sheet, 2x2 grid layout, 64x64 pixels total, four poses of the same boss creature (each pose 32x32): top-left=idle stance wings folded, top-right=attack pose wings spread mouth open, bottom-left=taking damage recoiling, bottom-right=defeated/dying pose. Consistent creature: cave monster boss, bat-like wings with crystal growths, insectoid segmented body, multiple glowing blue eyes, dripping saliva. Same color scheme and crystal patterns across all poses. Animation frames for game boss. Transparent background, clear separation, game sprite, terrifying
```

**Result:** One 64x64 image → Split into four 32x32 sprites

---

## 🛠️ HOW TO SPLIT SPRITE SHEETS

After generating, I can write a simple Python script to split them:

```python
from PIL import Image

def split_sprite_sheet(input_path, output_prefix, cols, rows, tile_width=16, tile_height=16):
    """
    Split a sprite sheet into individual sprites.
    
    Args:
        input_path: Path to the sprite sheet PNG
        output_prefix: Prefix for output files (e.g., "player_")
        cols: Number of columns in the grid
        rows: Number of rows in the grid
        tile_width: Width of each sprite (default 16)
        tile_height: Height of each sprite (default 16)
    """
    img = Image.open(input_path)
    
    sprite_num = 0
    for row in range(rows):
        for col in range(cols):
            left = col * tile_width
            top = row * tile_height
            right = left + tile_width
            bottom = top + tile_height
            
            sprite = img.crop((left, top, right, bottom))
            sprite.save(f"{output_prefix}{sprite_num}.png")
            sprite_num += 1

# Examples:
# Player (2x2 grid, 32x32 sheet, 16x16 sprites)
# split_sprite_sheet("player_sheet.png", "player_", cols=2, rows=2)
# Result: player_0.png, player_1.png, player_2.png, player_3.png

# Elder Bramble (3x1 strip, 48x16 sheet, 16x16 sprites)  
# split_sprite_sheet("elder_sheet.png", "elder_", cols=3, rows=1)
# Result: elder_0.png, elder_1.png, elder_2.png

# Cave Crawler (2x2 grid, 64x64 sheet, 32x32 sprites)
# split_sprite_sheet("boss_sheet.png", "boss_", cols=2, rows=2, tile_width=32, tile_height=32)
```

---

## 📋 QUICK REFERENCE

| Character | Layout | Total Size | Sprite Size | # of Poses |
|-----------|--------|------------|-------------|------------|
| **The Wanderer** (Player) | 2x2 grid | 32x32 | 16x16 | 4 poses |
| **Elder Bramble** | 1x3 strip | 48x16 | 16x16 | 3 poses |
| **Luna** | 2x2 grid | 32x32 | 16x16 | 4 poses |
| **Thorne** | 1x3 strip | 48x16 | 16x16 | 3 poses |
| **Crystal Wisp** | 1x4 strip | 64x16 | 16x16 | 4 frames |
| **Cave Crawler** | 2x2 grid | 64x64 | 32x32 | 4 poses |

**Total character images to generate: 6** (instead of 21 separate poses!)

---

## 🌍 ENVIRONMENT ASSETS (Single Images)

Environment tiles don't need sprite sheets - they're single 16x16 tiles:

### Village of Misthaven
```
8-bit pixel art, village cobblestone path tile, gray-brown stones with grass growing between, quaint, top-down view, seamless pattern, 16x16 pixels, game asset
```

```
8-bit pixel art, village grass tile, well-maintained green lawn with small flowers, peaceful, top-down view, seamless pattern, 16x16 pixels, game asset
```

```
8-bit pixel art, top-down view, village cottage house, thatched brown roof, white plaster walls with wooden beams, chimney with smoke, small garden, cozy, 32x32 pixels, transparent background, game asset
```

### The Misty Forest
```
8-bit pixel art, forest floor tile, dark earth with pine needles, moss patches, mysterious, top-down view, seamless pattern, 16x16 pixels, game asset
```

```
8-bit pixel art, top-down view, ancient oak tree, massive trunk, spreading green canopy, old and wise looking, 16x16 pixels, transparent background, game asset
```

### Crystal Caverns
```
8-bit pixel art, cavern stone floor tile, gray-brown rock with cracks, ancient, top-down view, seamless pattern, 16x16 pixels, game asset
```

```
8-bit pixel art, cavern floor with glowing crystal veins, dark rock with blue light shining through cracks, magical, top-down view, seamless pattern, 16x16 pixels, game asset
```

---

## 📝 GENERATION CHECKLIST

### Character Sprite Sheets (6 images)
- [ ] **The Wanderer** (2x2 grid, 32x32) - 4 poses
- [ ] **Elder Bramble** (1x3 strip, 48x16) - 3 poses  
- [ ] **Luna** (2x2 grid, 32x32) - 4 poses
- [ ] **Thorne** (1x3 strip, 48x16) - 3 poses
- [ ] **Crystal Wisp** (1x4 strip, 64x16) - 4 animation frames
- [ ] **Cave Crawler** (2x2 grid, 64x64, 32x32 sprites) - 4 boss poses

### Environment Tiles (~20 images)
- [ ] Village: cobblestone path, grass tile, cottage house, tavern, well
- [ ] Forest: floor tile, path, oak tree, pine tree, dead log, mushroom circle
- [ ] Caverns: stone floor, crystal floor, wall, mine cart, lantern post, altar

**Total images to generate: ~26** (down from 41 with sprite sheets!)

---

## 💡 SPRITE SHEET TIPS

1. **Specify the grid layout** clearly: "2x2 grid" or "horizontal 1x3 strip"
2. **State total dimensions**: "32x32 pixels total"
3. **Emphasize consistency**: "Same colors and design across all poses"
4. **Ask for clear separation**: "Transparent background between sprites"
5. **Label poses**: "top-left=idle, top-right=walking" etc.

This way you get **perfectly consistent characters** across all poses, and I can split them automatically! 🎮
