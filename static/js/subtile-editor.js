// Subtile Editor - Shows all 8x8 subtiles for manual assembly

class SubtileEditor {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.tilesetImage = null;
        this.selectedSubtiles = [null, null, null, null]; // TL, TR, BL, BR
        this.currentTileId = 0;
        this.selectedPalette = '00';
        this.palettePreviewVisible = false;
        this.hoveredPalette = null;
        this.tempTilesetImage = null;
        
        this.init();
    }
    
    init() {
        this.render();
    }
    
    setTilesetImage(img) {
        if (!img) return;
        this.tilesetImage = img;
        console.log('SubtileEditor: tileset loaded', img.width, 'x', img.height);
        this.render();
    }
    
    render() {
        if (!this.tilesetImage) {
            this.container.innerHTML = `
                <div class="subtile-header">
                    <span class="help-text">Loading tileset...</span>
                </div>
                <div style="padding: 2rem; text-align: center; color: #666;">
                    <p>Tileset not loaded yet.</p>
                    <p>Please wait or refresh the page.</p>
                </div>
            `;
            return;
        }
        
        this.container.innerHTML = '';
        
        // Header with info and palette selector
        const header = document.createElement('div');
        header.className = 'subtile-header';
        header.innerHTML = `
            <span class="help-text">Click subtiles to build a 16x16 tile</span>
            <select id="subtile-palette-select" onchange="subtileEditor.changePalette(this.value)" class="palette-select">
                <option value="00">Palette 00 (Day)</option>
                <option value="01">Palette 01</option>
                <option value="02">Palette 02 (Green)</option>
                <option value="03">Palette 03</option>
                <option value="04">Palette 04</option>
                <option value="05">Palette 05</option>
                <option value="06">Palette 06</option>
                <option value="07">Palette 07</option>
                <option value="08">Palette 08</option>
                <option value="09">Palette 09</option>
                <option value="10">Palette 10</option>
                <option value="11">Palette 11</option>
                <option value="12">Palette 12</option>
                <option value="13">Palette 13</option>
                <option value="14">Palette 14</option>
                <option value="15">Palette 15</option>
            </select>
            <button onclick="subtileEditor.togglePalettePreview()" class="palette-preview-btn" title="Preview all palettes">
                👁️ Preview All
            </button>
            <span class="tile-count">512 subtiles</span>
        `;
        this.container.appendChild(header);
        
        // Palette Preview Panel (initially hidden)
        const palettePreviewPanel = document.createElement('div');
        palettePreviewPanel.id = 'palette-preview-panel';
        palettePreviewPanel.className = 'palette-preview-panel';
        palettePreviewPanel.style.display = 'none';
        this.container.appendChild(palettePreviewPanel);
        
        // Preview of assembled tile
        const previewSection = document.createElement('div');
        previewSection.className = 'subtile-preview-section';
        previewSection.innerHTML = `
            <label>Assembled Tile Preview</label>
            <div class="assembled-tile-container">
                <canvas id="assembled-tile-preview" width="64" height="64"></canvas>
                <div class="subtile-indicators">
                    <span class="indicator" data-pos="0">TL</span>
                    <span class="indicator" data-pos="1">TR</span>
                    <span class="indicator" data-pos="2">BL</span>
                    <span class="indicator" data-pos="3">BR</span>
                </div>
            </div>
            <button onclick="subtileEditor.useAssembledTile()" class="use-tile-btn">Use This Tile</button>
        `;
        this.container.appendChild(previewSection);
        
        // Full subtile grid
        const gridContainer = document.createElement('div');
        gridContainer.className = 'subtile-grid-container';
        
        const grid = document.createElement('div');
        grid.className = 'subtile-grid';
        
        // Subtile dimensions
        const subtileWidth = 8;
        const subtileHeight = 8;
        const tilesPerRow = this.tilesetImage.width / 16; // 16x16 tiles per row
        const subtilesPerRow = this.tilesetImage.width / subtileWidth; // 8x8 subtiles per row = 16
        const totalRows = this.tilesetImage.height / subtileHeight; // 32 rows
        const totalSubtiles = subtilesPerRow * totalRows; // 512 subtiles
        
        for (let subtileId = 0; subtileId < totalSubtiles; subtileId++) {
            const btn = document.createElement('button');
            btn.className = 'subtile-btn';
            
            // Calculate which 16x16 tile this subtile belongs to
            const subtileRow = Math.floor(subtileId / subtilesPerRow);
            const subtileCol = subtileId % subtilesPerRow;
            const tileRow = Math.floor(subtileRow / 2);
            const tileCol = Math.floor(subtileCol / 2);
            const tileId = tileRow * tilesPerRow + tileCol;
            
            // Calculate position within the 16x16 tile (0=TL, 1=TR, 2=BL, 3=BR)
            const subtileInTileRow = subtileRow % 2;
            const subtileInTileCol = subtileCol % 2;
            const subtilePosition = subtileInTileRow * 2 + subtileInTileCol; // 0, 1, 2, 3
            
            btn.title = `Subtile #${subtileId} (Tile ${tileId}, Pos ${subtilePosition})`;
            btn.onclick = () => this.selectSubtile(subtileId, subtilePosition);
            
            const canvas = document.createElement('canvas');
            canvas.width = 24;
            canvas.height = 24;
            
            const ctx = canvas.getContext('2d');
            ctx.imageSmoothingEnabled = false;
            
            // Draw the 8x8 subtile
            const srcX = subtileCol * subtileWidth;
            const srcY = subtileRow * subtileHeight;
            
            ctx.drawImage(
                this.tilesetImage,
                srcX, srcY, subtileWidth, subtileHeight,
                0, 0, 24, 24
            );
            
            btn.appendChild(canvas);
            grid.appendChild(btn);
        }
        
        gridContainer.appendChild(grid);
        this.container.appendChild(gridContainer);
        
        // Position selector
        const positionSelector = document.createElement('div');
        positionSelector.className = 'position-selector';
        positionSelector.innerHTML = `
            <label>Click to set subtile position:</label>
            <div class="position-buttons">
                <button class="pos-btn active" data-pos="0" onclick="subtileEditor.setTargetPosition(0)">Top-Left</button>
                <button class="pos-btn" data-pos="1" onclick="subtileEditor.setTargetPosition(1)">Top-Right</button>
                <button class="pos-btn" data-pos="2" onclick="subtileEditor.setTargetPosition(2)">Bottom-Left</button>
                <button class="pos-btn" data-pos="3" onclick="subtileEditor.setTargetPosition(3)">Bottom-Right</button>
            </div>
        `;
        this.container.appendChild(positionSelector);
        
        // Render palette preview if enabled
        if (this.palettePreviewVisible) {
            this.renderPalettePreview();
        }
        
        this.updatePreview();
    }
    
    setTargetPosition(pos) {
        // Update UI
        document.querySelectorAll('.pos-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`.pos-btn[data-pos="${pos}"]`).classList.add('active');
        
        this.currentTargetPosition = pos;
    }
    
    selectSubtile(subtileId, subtilePosition) {
        // Store the subtile for the currently selected position
        const targetPos = this.currentTargetPosition !== undefined ? this.currentTargetPosition : subtilePosition;
        this.selectedSubtiles[targetPos] = { id: subtileId, srcPos: subtilePosition };
        
        // Update UI
        this.updatePreview();
        
        // Highlight selected
        document.querySelectorAll('.subtile-btn').forEach((btn, idx) => {
            btn.classList.remove('selected');
        });
        event.currentTarget.classList.add('selected');
        
        console.log(`Set subtile ${subtileId} (pos ${subtilePosition}) to target position ${targetPos}`);
    }
    
    updatePreview() {
        const canvas = document.getElementById('assembled-tile-preview');
        if (!canvas || !this.tilesetImage) return;
        
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Draw grid lines
        ctx.strokeStyle = '#444';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(32, 0); ctx.lineTo(32, 64);
        ctx.moveTo(0, 32); ctx.lineTo(64, 32);
        ctx.stroke();
        
        // Draw each selected subtile
        const positions = [
            { x: 0, y: 0 },    // TL
            { x: 32, y: 0 },   // TR
            { x: 0, y: 32 },   // BL
            { x: 32, y: 32 }   // BR
        ];
        
        this.selectedSubtiles.forEach((subtile, idx) => {
            if (subtile && subtile.id !== null) {
                const subtilesPerRow = this.tilesetImage.width / 8;
                const srcRow = Math.floor(subtile.id / subtilesPerRow);
                const srcCol = subtile.id % subtilesPerRow;
                const srcX = srcCol * 8;
                const srcY = srcRow * 8;
                const pos = positions[idx];
                
                ctx.drawImage(
                    this.tilesetImage,
                    srcX, srcY, 8, 8,
                    pos.x, pos.y, 32, 32
                );
            } else {
                // Draw placeholder
                const pos = positions[idx];
                ctx.fillStyle = '#333';
                ctx.fillRect(pos.x + 8, pos.y + 8, 16, 16);
                ctx.fillStyle = '#666';
                ctx.font = '10px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText('?', pos.x + 16, pos.y + 20);
            }
        });
        
        // Update indicators
        document.querySelectorAll('.indicator').forEach((ind, idx) => {
            if (this.selectedSubtiles[idx]) {
                ind.classList.add('filled');
            } else {
                ind.classList.remove('filled');
            }
        });
    }
    
    useAssembledTile() {
        // Check if all 4 subtiles are selected
        if (this.selectedSubtiles.some(s => s === null)) {
            alert('Please select all 4 subtiles first!');
            return;
        }
        
        // Create a custom tile entry with palette info
        const customTileId = 'custom_' + Date.now();
        
        // Store the subtile IDs and palette for rendering
        window.customTiles = window.customTiles || {};
        window.customTiles[customTileId] = {
            subtiles: this.selectedSubtiles.map(s => s.id),
            palette: this.selectedPalette || '00'
        };
        
        // Set this as the current tile for painting
        if (window.mapEditor) {
            window.mapEditor.currentMode = 'custom';
            window.mapEditor.selectedCustomTile = customTileId;
        }
        
        showNotification(`Custom tile created with palette ${this.selectedPalette}! Click map to place.`);
        console.log('Created custom tile:', customTileId, window.customTiles[customTileId]);
    }
    
    clear() {
        this.selectedSubtiles = [null, null, null, null];
        this.updatePreview();
    }
    
    togglePalettePreview() {
        this.palettePreviewVisible = !this.palettePreviewVisible;
        const panel = document.getElementById('palette-preview-panel');
        if (panel) {
            panel.style.display = this.palettePreviewVisible ? 'block' : 'none';
            if (this.palettePreviewVisible) {
                this.renderPalettePreview();
            }
        }
    }
    
    renderPalettePreview() {
        const panel = document.getElementById('palette-preview-panel');
        if (!panel) return;
        
        panel.innerHTML = '<label>Palette Comparison (hover to compare, click to select):</label>';
        
        const grid = document.createElement('div');
        grid.className = 'palette-preview-grid';
        
        // Create preview for each of the 16 palettes
        for (let p = 0; p < 16; p++) {
            const paletteId = p.toString().padStart(2, '0');
            const previewDiv = document.createElement('div');
            previewDiv.className = 'palette-preview-item';
            previewDiv.dataset.palette = paletteId;
            previewDiv.innerHTML = `
                <span class="palette-label">Pal ${paletteId}</span>
                <canvas class="palette-preview-canvas" data-palette="${paletteId}" width="32" height="32"></canvas>
            `;
            previewDiv.onclick = () => {
                document.getElementById('subtile-palette-select').value = paletteId;
                this.changePalette(paletteId);
            };
            previewDiv.onmouseenter = () => {
                this.showPaletteComparison(paletteId);
            };
            previewDiv.onmouseleave = () => {
                this.hidePaletteComparison();
            };
            grid.appendChild(previewDiv);
        }
        
        panel.appendChild(grid);
        
        // Load preview images for all palettes
        this.loadPalettePreviews();
    }
    
    loadPalettePreviews() {
        const tilesetName = document.getElementById('tileset-select')?.value || 'general';
        
        for (let p = 0; p < 16; p++) {
            const paletteId = p.toString().padStart(2, '0');
            const canvas = document.querySelector(`.palette-preview-canvas[data-palette="${paletteId}"]`);
            if (!canvas) continue;
            
            const ctx = canvas.getContext('2d');
            ctx.imageSmoothingEnabled = false;
            
            // Load the palette variant
            const url = `/static/assets/tilesets/primary/general/tiles_pal${paletteId}.png`;
            const img = new Image();
            img.onload = () => {
                // Draw first 4 subtiles as a 2x2 tile preview
                ctx.clearRect(0, 0, 32, 32);
                // Draw the first tile (subtiles 0,1,16,17 form tile 0)
                ctx.drawImage(img, 0, 0, 8, 8, 0, 0, 16, 16);     // TL
                ctx.drawImage(img, 8, 0, 8, 8, 16, 0, 16, 16);    // TR
                ctx.drawImage(img, 0, 8, 8, 8, 0, 16, 16, 16);   // BL
                ctx.drawImage(img, 8, 8, 8, 8, 16, 16, 16, 16);  // BR
            };
            img.onerror = () => {
                // Show placeholder if palette image doesn't exist
                ctx.fillStyle = '#333';
                ctx.fillRect(0, 0, 32, 32);
                ctx.fillStyle = '#666';
                ctx.font = '10px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(paletteId, 16, 20);
            };
            img.src = url;
        }
    }
    
    showPaletteComparison(paletteId) {
        // Temporarily show the hovered palette in the main grid
        this.hoveredPalette = paletteId;
        const tilesetName = document.getElementById('tileset-select')?.value || 'general';
        const url = `/static/assets/tilesets/primary/general/tiles_pal${paletteId}.png`;
        
        const img = new Image();
        img.onload = () => {
            if (this.hoveredPalette === paletteId) {
                this.tempTilesetImage = this.tilesetImage;
                this.tilesetImage = img;
                this.renderSubtileGrid();
            }
        };
        img.src = url;
    }
    
    hidePaletteComparison() {
        this.hoveredPalette = null;
        if (this.tempTilesetImage) {
            this.tilesetImage = this.tempTilesetImage;
            this.tempTilesetImage = null;
            this.renderSubtileGrid();
        }
    }
    
    renderSubtileGrid() {
        // Re-render just the grid portion without rebuilding everything
        const grid = document.querySelector('.subtile-grid');
        if (!grid || !this.tilesetImage) return;
        
        grid.innerHTML = '';
        
        const subtileWidth = 8;
        const subtileHeight = 8;
        const tilesPerRow = this.tilesetImage.width / 16;
        const subtilesPerRow = this.tilesetImage.width / subtileWidth;
        const totalRows = this.tilesetImage.height / subtileHeight;
        const totalSubtiles = subtilesPerRow * totalRows;
        
        for (let subtileId = 0; subtileId < totalSubtiles; subtileId++) {
            const btn = document.createElement('button');
            btn.className = 'subtile-btn';
            
            const subtileRow = Math.floor(subtileId / subtilesPerRow);
            const subtileCol = subtileId % subtilesPerRow;
            const tileRow = Math.floor(subtileRow / 2);
            const tileCol = Math.floor(subtileCol / 2);
            const tileId = tileRow * tilesPerRow + tileCol;
            
            const subtileInTileRow = subtileRow % 2;
            const subtileInTileCol = subtileCol % 2;
            const subtilePosition = subtileInTileRow * 2 + subtileInTileCol;
            
            btn.title = `Subtile #${subtileId} (Tile ${tileId})`;
            btn.onclick = () => this.selectSubtile(subtileId, subtilePosition);
            
            const canvas = document.createElement('canvas');
            canvas.width = 24;
            canvas.height = 24;
            
            const ctx = canvas.getContext('2d');
            ctx.imageSmoothingEnabled = false;
            
            const srcX = subtileCol * subtileWidth;
            const srcY = subtileRow * subtileHeight;
            
            ctx.drawImage(
                this.tilesetImage,
                srcX, srcY, subtileWidth, subtileHeight,
                0, 0, 24, 24
            );
            
            btn.appendChild(canvas);
            grid.appendChild(btn);
        }
    }
    
    changePalette(paletteId) {
        this.selectedPalette = paletteId;
        
        // Load the pre-converted tileset with this palette
        const tilesetName = document.getElementById('tileset-select')?.value || 'general';
        let url;
        
        if (tilesetName === 'general') {
            url = `/static/assets/tilesets/primary/general/tiles_pal${paletteId}.png`;
        } else {
            // For secondary, use default for now (we only pre-converted primary)
            url = `/static/assets/tilesets/secondary/${tilesetName}/tiles.png`;
        }
        
        // Load the new image
        const img = new Image();
        img.onload = () => {
            this.tilesetImage = img;
            this.render();
            showNotification(`Loaded palette ${paletteId}`);
        };
        img.onerror = () => {
            showNotification(`Failed to load palette ${paletteId}`);
        };
        img.src = url;
    }

}

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SubtileEditor };
}
