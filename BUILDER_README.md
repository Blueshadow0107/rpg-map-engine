# Unified Builder - Feature Summary

## Overview
The Unified Builder is a drag-and-drop tile/object building system that combines subtile editing and multi-tile object creation into a single interface. It replaces the old separate "Subtile Editor" and "Object Builder" tabs.

## How It Works

### Layout (3 Panels)
```
┌─────────────────┬──────────────────┬─────────────────┐
│  Source Panel   │  Canvas Panel    │ Assembly Panel  │
│  (Full Tileset) │  (Build Canvas)  │ (Metatile Asm)  │
├─────────────────┼──────────────────┼─────────────────┤
│ • Full tileset  │ • Place tiles    │ • Size controls │
│   view (2x-6x)  │ • Right-click    │ • Mirror H/V    │
│ • Click subtiles│   to delete      │ • Multi-select  │
│ • Zoom slider   │                  │ • Assembly grid │
└─────────────────┴──────────────────┴─────────────────┘
```

### Basic Workflow

1. **Select Tileset & Palette**
   - Choose tileset from dropdown (General, Petalburg, etc.)
   - Choose palette (00-15) for color variations

2. **Build Your Metatile** (Right Panel)
   - Adjust size (W/H buttons) - default is 4x4 subtiles
   - Click a slot in the assembly grid (turns red)
   - Click a subtile from the tileset on the left
   - Repeat for each slot

3. **Multi-Select** (Shift+Click)
   - Shift+Click a subtile to start multi-selection
   - Shift+Click another subtile to select the rectangle
   - Click any assembly slot to place all at once (preserves relative positions)

4. **Mirror** (Flip Graphics)
   - **↔ Mirror H**: Flips horizontally (left-right + mirrors each subtile)
   - **↕ Mirror V**: Flips vertically (top-bottom + mirrors each subtile)
   - Flip indicators show on each subtile (↔, ↕, or ↻ for both)

5. **Place on Canvas**
   - Click "Place on Canvas" button
   - Or click directly on center canvas
   - Right-click to delete

6. **Save Object**
   - Enter name in text field
   - Click "Save Work"
   - Object appears in "My Saved Objects" list below

### Data Format

Each slot in the assembly stores:
```javascript
{
    subtileId: number,  // Which subtile from tileset (0-511)
    flipH: boolean,     // Horizontally flipped?
    flipV: boolean      // Vertically flipped?
}
```

## Files Modified/Created

### JavaScript
- `static/js/unified-builder.js` - Main builder logic (NEW)
  - Tileset rendering with zoom
  - Subtile selection and highlighting
  - Assembly grid management
  - Mirror functionality with canvas transforms
  - Multi-select with shift+click
  - Canvas placement and rendering

### CSS
- `static/css/dm.css` - Builder workspace styles (APPENDED)
  - `.builder-workspace-inner` - 3-column grid layout
  - `.tileset-viewport` - Scrollable tileset container
  - `.assembly-controls` - Size and mirror buttons
  - `.assembly-slot` - Clickable assembly grid cells
  - `.subtile-highlight` - Hover/selection indicators
  - `.builder-resize-handle` - Draggable sidebar resize

### HTML
- `templates/dm.html` - Builder workspace markup (MODIFIED)
  - Added `#builder-workspace` main container
  - Source panel with tileset view
  - Canvas panel with working area
  - Assembly panel with controls
  - Moved tileset selector from Map tab to Builder tab

### Key Features

| Feature | Implementation |
|---------|---------------|
| **Zoom Slider** | Range 1x-6x, default 2x. Scales tileset canvas. |
| **Draggable Sidebar** | Grab right edge of source panel, drag to resize (200-600px) |
| **Subtile Highlight** | Red border on hover, green if already used |
| **Mirror** | Canvas transform: translate + scale(-1,1) for H, scale(1,-1) for V |
| **Multi-Select** | Shift+click stores rectangle bounds, places relative to clicked slot |
| **Auto-Advance** | After placing subtile, automatically selects next slot (left-to-right, top-to-bottom) |

### Rendering Pipeline

1. **Tileset View** (`renderTilesetView()`)
   - Draw tileset image scaled up
   - Draw grid overlay (8px subtile, 16px metatile lines)
   - Highlight hover and selection

2. **Assembly View** (`updateAssemblyView()`)
   - Draw assembly canvas (4x scale)
   - Apply flip transforms per subtile
   - Draw flip indicators (↔↕↻)
   - Overlay clickable slot grid

3. **Canvas View** (`drawCanvas()`)
   - Draw placed metatiles
   - Apply stored flip transforms
   - Draw selection highlights

### Keyboard Shortcuts

| Key | Action |
|-----|--------|
| Shift+Click (start) | Begin multi-selection |
| Shift+Click (end) | End multi-selection, select rectangle |

### Future Enhancements (Ideas)

- [ ] Rotate 90° button
- [ ] Copy/paste metatiles
- [ ] Undo/redo
- [ ] Save/load assembly presets
- [ ] Export metatile data as JSON

## Troubleshooting

**"Tiles look jumbled"**
- Hard refresh browser (Ctrl+Shift+R)
- Check CSS isn't cached

**"Mirror doesn't flip graphics"**
- Ensure you're using the new `unified-builder.js` with flip transforms
- Check browser console for errors

**"Can't see full tileset"**
- Use zoom slider to zoom out (1x-2x)
- Or drag sidebar wider

## API Reference

### UnifiedBuilder Class Methods

```javascript
// Core
setTileset(img)           // Load tileset image
changePalette(paletteId)  // Switch color palette (00-15)
renderToWorkspace()       // Refresh all panels

// Assembly
selectAssemblySlot(key)   // Select slot "x,y"
resizeMetatile(dw, dh)    // Change assembly size
clearAssembly()           // Clear all slots
mirrorAssembly(direction) // 'horizontal' or 'vertical'

// Selection
onTilesetClick(e)         // Handle subtile click
highlightSubtile(st, used)// Show hover highlight

// Canvas
placeAssemblyOnCanvas()   // Place on build canvas
drawCanvas()              // Render canvas
saveCurrentWork()         // Save to CUSTOM_OBJECTS
```

## Context for AI Re-Init

When re-initializing this project, the AI should know:

1. **The unified builder replaces old subtile-editor.js functionality**
   - Old `SubtileEditor` class is no longer used in Builder tab
   - New `UnifiedBuilder` class handles everything

2. **Three-panel layout is the core UI pattern**
   - Source (left): Full tileset, zoomable
   - Canvas (center): Working area for placing tiles
   - Assembly (right): Where metatiles are constructed

3. **Key data structures**
   - `selectedSlots`: Map of "x,y" -> {subtileId, flipH, flipV}
   - `multiSelectedSubtiles`: Map for shift+drag selection
   - `workingGrid`: 2D array of placed metatiles

4. **Tileset rendering uses canvas transforms for flipping**
   - Not just position swapping, actual pixel flipping via ctx.scale(-1, 1)

5. **CSS has conflicting .palette-tile rules**
   - Use `.builder-source-content .palette-tile` to override
   - Or add !important to builder-specific styles

---

*Last updated: After mirror and multi-select features added*
