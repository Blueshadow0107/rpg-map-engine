// Unified Builder - Assemble metatiles from full tileset view

class UnifiedBuilder {
    constructor() {
        this.tilesetImage = null;
        this.currentPalette = '00';
        
        // Canvas state
        this.gridWidth = 12;
        this.gridHeight = 10;
        this.workingGrid = []; // Each cell contains {subtiles: Map of "x,y" -> subtileId}
        
        // Drag and drop state
        this.isDraggingTile = false;
        this.draggedTile = null;
        this.dragSourcePos = null;
        this.dragCurrentPos = null;
        
        // Selection state for building metatiles
        // Each slot stores: {subtileId, flipH, flipV}
        this.selectedSlots = new Map(); // Key: "slotX,slotY", Value: {subtileId, flipH, flipV}
        this.selectedPaletteSubtile = null; // Currently selected subtile from palette
        this.selectedAssemblySlot = null;
        
        // Multi-select from tileset
        this.multiSelectedSubtiles = new Map(); // Key: "relX,relY", Value: subtileId (for shift+drag selection)
        this.isShiftSelecting = false;
        this.shiftSelectStart = null;
        
        // Tileset zoom level
        this.tilesetZoom = 2; // Default zoom (1-5)
        
        // Metatile assembly view
        this.metatileWidth = 4;  // In subtiles (8px each)
        this.metatileHeight = 4;
        
        this.init();
    }
    
    init() {
        this.initGrid();
    }
    
    initGrid() {
        this.workingGrid = [];
        for (let y = 0; y < this.gridHeight; y++) {
            const row = [];
            for (let x = 0; x < this.gridWidth; x++) {
                row.push(null);
            }
            this.workingGrid.push(row);
        }
    }
    
    setTileset(img) {
        this.tilesetImage = img;
        this.renderToWorkspace();
        setTimeout(() => this.initResizeHandle(), 100);
    }
    
    initResizeHandle() {
        const handle = document.getElementById('builder-resize-handle');
        const panel = document.getElementById('builder-source-panel');
        if (!handle || !panel) return;
        
        let isResizing = false;
        let startX = 0;
        let startWidth = 0;
        
        handle.addEventListener('mousedown', (e) => {
            isResizing = true;
            startX = e.clientX;
            startWidth = panel.offsetWidth;
            handle.classList.add('resizing');
            document.body.style.cursor = 'ew-resize';
            e.preventDefault();
        });
        
        document.addEventListener('mousemove', (e) => {
            if (!isResizing) return;
            const newWidth = startWidth + (e.clientX - startX);
            if (newWidth >= 200 && newWidth <= 600) {
                panel.style.width = newWidth + 'px';
            }
        });
        
        document.addEventListener('mouseup', () => {
            if (isResizing) {
                isResizing = false;
                handle.classList.remove('resizing');
                document.body.style.cursor = '';
            }
        });
    }
    
    changePalette(paletteId) {
        this.currentPalette = paletteId;
        const tilesetName = document.getElementById('tileset-select')?.value || 'general';
        
        let url;
        if (tilesetName === 'general') {
            url = `/static/assets/tilesets/primary/general/tiles_pal${paletteId}.png`;
        } else {
            url = `/static/assets/tilesets/secondary/${tilesetName}/tiles.png`;
        }
        
        const img = new Image();
        img.onload = () => {
            this.tilesetImage = img;
            this.renderTilesetView();
            this.drawCanvas();
            this.updateAssemblyView();
            showNotification(`Loaded palette ${paletteId}`);
        };
        img.onerror = () => {
            showNotification(`Failed to load palette ${paletteId}`);
        };
        img.src = url;
    }
    
    renderToWorkspace() {
        // Show no-tileset message if no tileset loaded
        if (!this.tilesetImage) {
            const container = document.getElementById('builder-source-content');
            if (container) {
                container.innerHTML = `
                    <div class="no-tileset-message" style="padding: 2rem; text-align: center; color: var(--text-muted);">
                        <p style="font-size: 1.2rem; margin-bottom: 0.5rem;">📂 No tilesets loaded</p>
                        <p style="font-size: 0.85rem;">Add tileset images to <code>static/assets/tilesets/primary/</code> or <code>secondary/</code></p>
                    </div>
                `;
            }
            this.drawCanvas();
            this.updateAssemblyView();
            return;
        }
        
        this.renderTilesetView();
        this.drawCanvas();
        this.updateAssemblyView();
        this.updateSizeDisplay();
    }
    
    // Left panel: Full tileset view with zoom slider
    renderTilesetView() {
        const container = document.getElementById('builder-source-content');
        if (!container || !this.tilesetImage) return;
        
        const scale = this.tilesetZoom;
        const displayWidth = this.tilesetImage.width * scale;
        const displayHeight = this.tilesetImage.height * scale;
        
        container.innerHTML = `
            <div class="tileset-zoom-controls">
                <label>Zoom:</label>
                <input type="range" min="1" max="6" step="0.5" value="${this.tilesetZoom}" 
                       oninput="unifiedBuilder.setTilesetZoom(this.value)">
                <span>${this.tilesetZoom}x</span>
            </div>
            <div class="tileset-viewport">
                <div class="tileset-container" style="width: ${displayWidth}px; height: ${displayHeight}px;">
                    <canvas id="tileset-display" width="${displayWidth}" height="${displayHeight}"></canvas>
                    <div class="tileset-overlay" id="tileset-overlay" style="width: ${displayWidth}px; height: ${displayHeight}px;"></div>
                </div>
            </div>
            <div class="selection-info">
                <span id="hover-info">Click a subtile to select it</span>
            </div>
        `;
        
        // Draw scaled-up tileset
        const canvas = document.getElementById('tileset-display');
        if (canvas) {
            const ctx = canvas.getContext('2d');
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(this.tilesetImage, 0, 0, displayWidth, displayHeight);
            
            // Draw grid at scaled size
            this.drawScaledTilesetGrid(ctx, scale);
        }
        
        // Simple click handler
        const overlay = document.getElementById('tileset-overlay');
        if (overlay) {
            overlay.addEventListener('mousemove', (e) => this.onTilesetHover(e));
            overlay.addEventListener('click', (e) => this.onTilesetClick(e));
        }
    }
    
    drawScaledTilesetGrid(ctx, scale) {
        ctx.strokeStyle = 'rgba(233, 69, 96, 0.4)';
        ctx.lineWidth = Math.max(1, scale / 2);
        
        // 8x8 subtile grid
        for (let x = 0; x <= this.tilesetImage.width; x += 8) {
            ctx.beginPath();
            ctx.moveTo(x * scale, 0);
            ctx.lineTo(x * scale, this.tilesetImage.height * scale);
            ctx.stroke();
        }
        for (let y = 0; y <= this.tilesetImage.height; y += 8) {
            ctx.beginPath();
            ctx.moveTo(0, y * scale);
            ctx.lineTo(this.tilesetImage.width * scale, y * scale);
            ctx.stroke();
        }
        
        // 16x16 metatile grid (thicker)
        ctx.strokeStyle = 'rgba(233, 69, 96, 0.8)';
        ctx.lineWidth = Math.max(2, scale);
        for (let x = 0; x <= this.tilesetImage.width; x += 16) {
            ctx.beginPath();
            ctx.moveTo(x * scale, 0);
            ctx.lineTo(x * scale, this.tilesetImage.height * scale);
            ctx.stroke();
        }
        for (let y = 0; y <= this.tilesetImage.height; y += 16) {
            ctx.beginPath();
            ctx.moveTo(0, y * scale);
            ctx.lineTo(this.tilesetImage.width * scale, y * scale);
            ctx.stroke();
        }
    }
    
    drawTilesetGrid(ctx) {
        ctx.strokeStyle = 'rgba(233, 69, 96, 0.3)';
        ctx.lineWidth = 0.5;
        
        // Draw 8x8 subtile grid
        for (let x = 0; x <= this.tilesetImage.width; x += 8) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, this.tilesetImage.height);
            ctx.stroke();
        }
        for (let y = 0; y <= this.tilesetImage.height; y += 8) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(this.tilesetImage.width, y);
            ctx.stroke();
        }
        
        // Draw 16x16 metatile grid (thicker)
        ctx.strokeStyle = 'rgba(233, 69, 96, 0.6)';
        ctx.lineWidth = 1;
        for (let x = 0; x <= this.tilesetImage.width; x += 16) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, this.tilesetImage.height);
            ctx.stroke();
        }
        for (let y = 0; y <= this.tilesetImage.height; y += 16) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(this.tilesetImage.width, y);
            ctx.stroke();
        }
    }
    
    getSubtileFromEvent(e) {
        const overlay = document.getElementById('tileset-overlay');
        if (!overlay) return null;
        
        const rect = overlay.getBoundingClientRect();
        const scale = this.tilesetZoom;
        const x = Math.floor((e.clientX - rect.left) / scale / 8);
        const y = Math.floor((e.clientY - rect.top) / scale / 8);
        
        const subtilesPerRow = this.tilesetImage.width / 8;
        const subtileId = y * subtilesPerRow + x;
        
        return { x, y, subtileId, pixelX: x * 8, pixelY: y * 8 };
    }
    
    onTilesetHover(e) {
        const subtile = this.getSubtileFromEvent(e);
        if (!subtile) return;
        
        const tilesPerRow = this.tilesetImage.width / 16;
        const tileX = Math.floor(subtile.x / 2);
        const tileY = Math.floor(subtile.y / 2);
        const tileId = tileY * tilesPerRow + tileX;
        
        const hoverInfo = document.getElementById('hover-info');
        const isUsed = Array.from(this.selectedSlots.values()).some(v => v.subtileId === subtile.subtileId);
        
        if (hoverInfo) {
            let text = `Subtile ${subtile.subtileId} (Tile ${tileId})`;
            if (isUsed) text += ' ✓ USED';
            if (this.isShiftSelecting) text += ' | Shift+Click to end selection';
            else text += ' | Shift+Click for multi-select';
            hoverInfo.textContent = text;
        }
        
        this.highlightSubtile(subtile, isUsed);
    }
    
    highlightSubtile(subtile, isUsed) {
        document.querySelectorAll('.subtile-highlight').forEach(el => el.remove());
        
        const overlay = document.getElementById('tileset-overlay');
        if (!overlay) return;
        
        const scale = this.tilesetZoom;
        
        // Draw multi-selection rectangle if in progress
        if (this.isShiftSelecting && this.shiftSelectStart) {
            const minX = Math.min(this.shiftSelectStart.x, subtile.x);
            const maxX = Math.max(this.shiftSelectStart.x, subtile.x);
            const minY = Math.min(this.shiftSelectStart.y, subtile.y);
            const maxY = Math.max(this.shiftSelectStart.y, subtile.y);
            
            const rect = document.createElement('div');
            rect.className = 'subtile-highlight multi-select';
            rect.style.cssText = `
                position: absolute;
                left: ${minX * 8 * scale}px;
                top: ${minY * 8 * scale}px;
                width: ${(maxX - minX + 1) * 8 * scale}px;
                height: ${(maxY - minY + 1) * 8 * scale}px;
                border: 2px dashed var(--accent);
                background: rgba(233, 69, 96, 0.15);
                pointer-events: none;
                z-index: 5;
            `;
            overlay.appendChild(rect);
        }
        
        // Draw hover highlight
        const highlight = document.createElement('div');
        highlight.className = 'subtile-highlight' + (isUsed ? ' filled' : '');
        highlight.style.cssText = `
            position: absolute;
            left: ${subtile.x * 8 * scale}px;
            top: ${subtile.y * 8 * scale}px;
            width: ${8 * scale}px;
            height: ${8 * scale}px;
            border: ${scale >= 3 ? 3 : 2}px solid ${isUsed ? '#4CAF50' : 'var(--accent)'};
            background: ${isUsed ? 'rgba(76, 175, 80, 0.2)' : 'rgba(233, 69, 96, 0.1)'};
            pointer-events: none;
            z-index: 10;
        `;
        overlay.appendChild(highlight);
    }
    
    onTilesetClick(e) {
        const subtile = this.getSubtileFromEvent(e);
        if (!subtile) return;
        
        // Handle shift+click for multi-select
        if (e.shiftKey) {
            if (!this.isShiftSelecting) {
                // First shift+click - start selection
                this.isShiftSelecting = true;
                this.shiftSelectStart = {x: subtile.x, y: subtile.y, subtileId: subtile.subtileId};
                this.multiSelectedSubtiles.clear();
                this.multiSelectedSubtiles.set('0,0', subtile.subtileId);
                showNotification('Shift+drag to select multiple subtiles');
            } else {
                // Second shift+click - end selection
                this.isShiftSelecting = false;
                // Calculate all subtiles in the rectangle
                this.calculateMultiSelection(this.shiftSelectStart, subtile);
                showNotification(`Selected ${this.multiSelectedSubtiles.size} subtiles. Click a slot to place.`);
            }
            this.renderTilesetView(); // Re-render to show selection
            return;
        }
        
        // Normal click - clear multi-selection
        this.isShiftSelecting = false;
        this.shiftSelectStart = null;
        
        // If we have multi-selected subtiles, place them all
        if (this.multiSelectedSubtiles.size > 0 && this.selectedAssemblySlot) {
            const [baseSlotX, baseSlotY] = this.selectedAssemblySlot.split(',').map(Number);
            
            // Find bounds of multi-selection
            let minX = Infinity, minY = Infinity;
            for (const key of this.multiSelectedSubtiles.keys()) {
                const [rx, ry] = key.split(',').map(Number);
                minX = Math.min(minX, rx);
                minY = Math.min(minY, ry);
            }
            
            // Place all selected subtiles relative to the clicked slot
            for (const [key, subtileId] of this.multiSelectedSubtiles.entries()) {
                const [rx, ry] = key.split(',').map(Number);
                const slotX = baseSlotX + (rx - minX);
                const slotY = baseSlotY + (ry - minY);
                
                if (slotX >= 0 && slotX < this.metatileWidth && slotY >= 0 && slotY < this.metatileHeight) {
                    this.selectedSlots.set(`${slotX},${slotY}`, {subtileId, flipH: false, flipV: false});
                }
            }
            
            this.multiSelectedSubtiles.clear();
            this.updateAssemblyView();
            return;
        }
        
        this.selectedPaletteSubtile = subtile.subtileId;
        
        // If a slot is selected in assembly, assign immediately
        if (this.selectedAssemblySlot) {
            const [slotX, slotY] = this.selectedAssemblySlot.split(',').map(Number);
            this.selectedSlots.set(`${slotX},${slotY}`, {subtileId: subtile.subtileId, flipH: false, flipV: false});
            this.updateAssemblyView();
            
            // Move to next slot automatically
            const nextX = (slotX + 1) % this.metatileWidth;
            const nextY = nextX === 0 ? Math.min(slotY + 1, this.metatileHeight - 1) : slotY;
            this.selectedAssemblySlot = `${nextX},${nextY}`;
            this.updateAssemblyView();
        }
    }
    
    calculateMultiSelection(start, end) {
        this.multiSelectedSubtiles.clear();
        
        const minX = Math.min(start.x, end.x);
        const maxX = Math.max(start.x, end.x);
        const minY = Math.min(start.y, end.y);
        const maxY = Math.max(start.y, end.y);
        
        const subtilesPerRow = this.tilesetImage.width / 8;
        
        for (let y = minY; y <= maxY; y++) {
            for (let x = minX; x <= maxX; x++) {
                const subtileId = y * subtilesPerRow + x;
                const relX = x - minX;
                const relY = y - minY;
                this.multiSelectedSubtiles.set(`${relX},${relY}`, subtileId);
            }
        }
    }
    
    setTilesetZoom(value) {
        this.tilesetZoom = parseFloat(value);
        this.renderTilesetView();
    }
    
    // Center canvas for placing assembled metatiles
    drawCanvas() {
        const container = document.getElementById('builder-canvas-area');
        if (!container || !this.tilesetImage) return;
        
        let canvas = document.getElementById('workspace-canvas');
        if (!canvas) {
            canvas = document.createElement('canvas');
            canvas.id = 'workspace-canvas';
            container.innerHTML = '';
            container.appendChild(canvas);
            
            canvas.addEventListener('mousedown', (e) => this.onCanvasMouseDown(e));
            canvas.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                this.onCanvasRightClick(e);
            });
        }
        
        const cellSize = 32; // Each cell shows a 16x16 metatile (or custom size)
        canvas.width = this.gridWidth * cellSize;
        canvas.height = this.gridHeight * cellSize;
        canvas.style.width = canvas.width + 'px';
        canvas.style.height = canvas.height + 'px';
        
        const ctx = canvas.getContext('2d');
        ctx.imageRenderingEnabled = false;
        
        // Background
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Grid lines
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 1;
        for (let x = 0; x <= this.gridWidth; x++) {
            ctx.beginPath();
            ctx.moveTo(x * cellSize, 0);
            ctx.lineTo(x * cellSize, canvas.height);
            ctx.stroke();
        }
        for (let y = 0; y <= this.gridHeight; y++) {
            ctx.beginPath();
            ctx.moveTo(0, y * cellSize);
            ctx.lineTo(canvas.width, y * cellSize);
            ctx.stroke();
        }
        
        // Draw placed metatiles
        for (let y = 0; y < this.gridHeight; y++) {
            for (let x = 0; x < this.gridWidth; x++) {
                const cell = this.workingGrid[y][x];
                if (cell && cell.subtiles) {
                    this.drawMetatile(ctx, cell.subtiles, x * cellSize, y * cellSize, cellSize);
                }
            }
        }
    }
    
    drawMetatile(ctx, subtilesMap, pixelX, pixelY, size) {
        const subtilesPerRow = this.tilesetImage.width / 8;
        const scale = size / (this.metatileWidth * 8); // Scale to fit
        
        // subtilesMap is an object with keys like "0,0", "1,0" etc
        // Values are either just subtileId (old format) or {subtileId, flipH, flipV} (new format)
        for (const [key, val] of Object.entries(subtilesMap)) {
            const [mx, my] = key.split(',').map(Number);
            
            // Handle both old format (number) and new format (object)
            let subtileId, flipH = false, flipV = false;
            if (typeof val === 'object' && val !== null) {
                subtileId = val.subtileId;
                flipH = val.flipH || false;
                flipV = val.flipV || false;
            } else {
                subtileId = val;
            }
            
            const col = subtileId % subtilesPerRow;
            const row = Math.floor(subtileId / subtilesPerRow);
            
            const destX = pixelX + mx * 8 * scale;
            const destY = pixelY + my * 8 * scale;
            const destSize = 8 * scale;
            
            ctx.save();
            
            // Apply flipping
            if (flipH && flipV) {
                ctx.translate(destX + destSize/2, destY + destSize/2);
                ctx.rotate(Math.PI);
                ctx.translate(-destSize/2, -destSize/2);
            } else if (flipH) {
                ctx.translate(destX + destSize, destY);
                ctx.scale(-1, 1);
            } else if (flipV) {
                ctx.translate(destX, destY + destSize);
                ctx.scale(1, -1);
            } else {
                ctx.translate(destX, destY);
            }
            
            ctx.drawImage(
                this.tilesetImage,
                col * 8, row * 8, 8, 8,
                0, 0, destSize, destSize
            );
            
            ctx.restore();
        }
    }
    
    // Right panel: Metatile assembly view
    updateAssemblyView() {
        const container = document.getElementById('builder-preview-content');
        if (!container) return;
        
        const scale = 4; // Scale for preview
        const pxSize = 8 * scale; // Each subtile is 8px, scaled up
        const canvasWidth = this.metatileWidth * pxSize;
        const canvasHeight = this.metatileHeight * pxSize;
        
        let html = `
            <div class="assembly-controls">
                <label>Size:</label>
                <button onclick="unifiedBuilder.resizeMetatile(-1, 0)">−W</button>
                <span>${this.metatileWidth}x${this.metatileHeight}</span>
                <button onclick="unifiedBuilder.resizeMetatile(1, 0)">+W</button>
                <button onclick="unifiedBuilder.resizeMetatile(0, -1)">−H</button>
                <button onclick="unifiedBuilder.resizeMetatile(0, 1)">+H</button>
                <button onclick="unifiedBuilder.clearAssembly()">Clear</button>
            </div>
            <div class="assembly-mirror-controls">
                <button onclick="unifiedBuilder.mirrorAssembly('horizontal')" title="Flip Left-Right">↔ Mirror H</button>
                <button onclick="unifiedBuilder.mirrorAssembly('vertical')" title="Flip Up-Down">↕ Mirror V</button>
            </div>
            <div class="assembly-canvas-container">
                <canvas id="assembly-canvas" width="${canvasWidth}" height="${canvasHeight}"></canvas>
        `;
        
        // Add slot grid overlay
        html += '<div class="assembly-slots" style="';
        html += `width: ${canvasWidth}px; height: ${canvasHeight}px; `;
        html += `grid-template-columns: repeat(${this.metatileWidth}, 1fr); `;
        html += `grid-template-rows: repeat(${this.metatileHeight}, 1fr);`;
        html += '">';
        
        for (let y = 0; y < this.metatileHeight; y++) {
            for (let x = 0; x < this.metatileWidth; x++) {
                const isSelected = this.selectedAssemblySlot === `${x},${y}`;
                const hasSubtile = this.selectedSlots.has(`${x},${y}`);
                html += `
                    <div class="assembly-slot ${isSelected ? 'selected' : ''} ${hasSubtile ? 'filled' : ''}" 
                         data-slot="${x},${y}"
                         onclick="unifiedBuilder.selectAssemblySlot('${x},${y}')">
                    </div>
                `;
            }
        }
        
        html += '</div></div>';
        html += '<button class="place-assembly-btn" onclick="unifiedBuilder.placeAssemblyOnCanvas()">Place on Canvas</button>';
        
        // Show current status
        const filledCount = this.selectedSlots.size;
        const totalSlots = this.metatileWidth * this.metatileHeight;
        html += `<p class="help-text">${filledCount}/${totalSlots} slots filled</p>`;
        
        if (filledCount === 0) {
            html += '<p class="help-text" style="color: var(--accent);">👆 Step 1: Click a slot above (grid on left)</p>';
        } else if (this.selectedAssemblySlot) {
            html += '<p class="help-text">👆 Step 2: Click a subtile from the tileset (left panel)</p>';
        }
        
        container.innerHTML = html;
        
        // Draw the assembly
        this.drawAssemblyCanvas();
    }
    
    drawAssemblyCanvas() {
        const canvas = document.getElementById('assembly-canvas');
        if (!canvas || !this.tilesetImage) return;
        
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        const scale = 4;
        const pxSize = 8 * scale;
        const subtilesPerRow = this.tilesetImage.width / 8;
        
        // Draw each selected subtile with flipping
        for (const [key, slotData] of this.selectedSlots.entries()) {
            const [x, y] = key.split(',').map(Number);
            const col = slotData.subtileId % subtilesPerRow;
            const row = Math.floor(slotData.subtileId / subtilesPerRow);
            const destX = x * pxSize;
            const destY = y * pxSize;
            
            ctx.save();
            
            // Set up transformation for flipping
            if (slotData.flipH && slotData.flipV) {
                // Flip both - rotate 180 degrees
                ctx.translate(destX + pxSize/2, destY + pxSize/2);
                ctx.rotate(Math.PI);
                ctx.translate(-pxSize/2, -pxSize/2);
            } else if (slotData.flipH) {
                // Flip horizontal
                ctx.translate(destX + pxSize, destY);
                ctx.scale(-1, 1);
            } else if (slotData.flipV) {
                // Flip vertical
                ctx.translate(destX, destY + pxSize);
                ctx.scale(1, -1);
            } else {
                ctx.translate(destX, destY);
            }
            
            ctx.drawImage(
                this.tilesetImage,
                col * 8, row * 8, 8, 8,
                0, 0, pxSize, pxSize
            );
            
            ctx.restore();
            
            // Draw flip indicators
            if (slotData.flipH || slotData.flipV) {
                ctx.fillStyle = 'rgba(233, 69, 96, 0.7)';
                ctx.font = '10px sans-serif';
                let label = '';
                if (slotData.flipH && slotData.flipV) label = '↻';
                else if (slotData.flipH) label = '↔';
                else if (slotData.flipV) label = '↕';
                ctx.fillText(label, destX + 2, destY + 12);
            }
        }
        
        // Draw grid
        ctx.strokeStyle = 'rgba(233, 69, 96, 0.5)';
        ctx.lineWidth = 1;
        for (let x = 0; x <= this.metatileWidth; x++) {
            ctx.beginPath();
            ctx.moveTo(x * pxSize, 0);
            ctx.lineTo(x * pxSize, canvas.height);
            ctx.stroke();
        }
        for (let y = 0; y <= this.metatileHeight; y++) {
            ctx.beginPath();
            ctx.moveTo(0, y * pxSize);
            ctx.lineTo(canvas.width, y * pxSize);
            ctx.stroke();
        }
    }
    
    selectAssemblySlot(slotKey) {
        this.selectedAssemblySlot = slotKey;
        this.updateAssemblyView();
    }
    
    resizeMetatile(dw, dh) {
        this.metatileWidth = Math.max(1, Math.min(8, this.metatileWidth + dw));
        this.metatileHeight = Math.max(1, Math.min(8, this.metatileHeight + dh));
        
        // Remove slots that are now out of bounds
        for (const key of this.selectedSlots.keys()) {
            const [x, y] = key.split(',').map(Number);
            if (x >= this.metatileWidth || y >= this.metatileHeight) {
                this.selectedSlots.delete(key);
            }
        }
        
        this.updateAssemblyView();
    }
    
    clearAssembly() {
        this.selectedSlots.clear();
        this.selectedAssemblySlot = null;
        this.updateAssemblyView();
    }
    
    mirrorAssembly(direction) {
        if (this.selectedSlots.size === 0) return;
        
        // Only flip graphics, don't move positions
        if (direction === 'horizontal') {
            for (const slotData of this.selectedSlots.values()) {
                slotData.flipH = !slotData.flipH;  // Toggle horizontal flip
            }
        } else if (direction === 'vertical') {
            for (const slotData of this.selectedSlots.values()) {
                slotData.flipV = !slotData.flipV;  // Toggle vertical flip
            }
        }
        
        this.updateAssemblyView();
    }
    
    placeAssemblyOnCanvas() {
        if (this.selectedSlots.size === 0) {
            showNotification('Assemble something first!');
            return;
        }
        
        // Find first empty cell
        for (let y = 0; y < this.gridHeight; y++) {
            for (let x = 0; x < this.gridWidth; x++) {
                if (!this.workingGrid[y][x]) {
                    // Convert Map to plain object for storage
                    const subtilesObj = {};
                    for (const [key, val] of this.selectedSlots.entries()) {
                        subtilesObj[key] = val;
                    }
                    
                    this.workingGrid[y][x] = {
                        subtiles: subtilesObj,
                        width: this.metatileWidth,
                        height: this.metatileHeight
                    };
                    this.drawCanvas();
                    return;
                }
            }
        }
        showNotification('Canvas is full!');
    }
    
    onCanvasMouseDown(e) {
        const canvas = document.getElementById('workspace-canvas');
        if (!canvas) return;
        
        const rect = canvas.getBoundingClientRect();
        const x = Math.floor((e.clientX - rect.left) / 32);
        const y = Math.floor((e.clientY - rect.top) / 32);
        
        if (x < 0 || x >= this.gridWidth || y < 0 || y >= this.gridHeight) return;
        
        if (e.button === 0) {
            // Check if clicking on an existing tile - start drag
            if (this.workingGrid[y][x]) {
                this.isDraggingTile = true;
                this.draggedTile = this.workingGrid[y][x];
                this.dragSourcePos = {x, y};
                this.dragCurrentPos = {x, y};
                this.workingGrid[y][x] = null; // Remove from source temporarily
                this.drawCanvas();
                this.startDragTracking(e);
                showNotification('Dragging tile - release to place');
                return;
            }
            
            // Left click on empty - place current assembly
            if (this.selectedSlots.size > 0) {
                const subtilesObj = {};
                for (const [key, val] of this.selectedSlots.entries()) {
                    subtilesObj[key] = val;
                }
                this.workingGrid[y][x] = {
                    subtiles: subtilesObj,
                    width: this.metatileWidth,
                    height: this.metatileHeight
                };
                this.drawCanvas();
                showNotification('Tile placed');
            }
        } else if (e.button === 2) {
            // Right click - delete
            this.workingGrid[y][x] = null;
            this.drawCanvas();
        }
    }
    
    startDragTracking(e) {
        const canvas = document.getElementById('workspace-canvas');
        if (!canvas) return;
        
        const onMouseMove = (moveEvent) => {
            if (!this.isDraggingTile) return;
            
            const rect = canvas.getBoundingClientRect();
            const x = Math.floor((moveEvent.clientX - rect.left) / 32);
            const y = Math.floor((moveEvent.clientY - rect.top) / 32);
            
            // Clamp to grid bounds
            this.dragCurrentPos = {
                x: Math.max(0, Math.min(this.gridWidth - 1, x)),
                y: Math.max(0, Math.min(this.gridHeight - 1, y))
            };
            
            // Redraw with drag preview
            this.drawCanvasWithDragPreview();
        };
        
        const onMouseUp = (upEvent) => {
            if (!this.isDraggingTile) return;
            
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
            
            const rect = canvas.getBoundingClientRect();
            const x = Math.floor((upEvent.clientX - rect.left) / 32);
            const y = Math.floor((upEvent.clientY - rect.top) / 32);
            
            // Check if drop position is valid
            if (x >= 0 && x < this.gridWidth && y >= 0 && y < this.gridHeight) {
                if (!this.workingGrid[y][x]) {
                    // Empty space - place tile
                    this.workingGrid[y][x] = this.draggedTile;
                    showNotification('Tile moved');
                } else if (x === this.dragSourcePos.x && y === this.dragSourcePos.y) {
                    // Dropped back at source - restore
                    this.workingGrid[y][x] = this.draggedTile;
                    showNotification('Tile returned to original position');
                } else {
                    // Occupied - swap or cancel
                    this.workingGrid[this.dragSourcePos.y][this.dragSourcePos.x] = this.draggedTile;
                    showNotification('Space occupied - tile returned');
                }
            } else {
                // Out of bounds - restore to source
                this.workingGrid[this.dragSourcePos.y][this.dragSourcePos.x] = this.draggedTile;
                showNotification('Dropped outside - tile returned');
            }
            
            this.isDraggingTile = false;
            this.draggedTile = null;
            this.dragSourcePos = null;
            this.dragCurrentPos = null;
            this.drawCanvas();
        };
        
        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    }
    
    drawCanvasWithDragPreview() {
        // First draw normal canvas
        this.drawCanvas();
        
        // Then overlay the dragged tile at current position
        const canvas = document.getElementById('workspace-canvas');
        if (!canvas || !this.draggedTile) return;
        
        const ctx = canvas.getContext('2d');
        const cellSize = 32;
        const destX = this.dragCurrentPos.x * cellSize;
        const destY = this.dragCurrentPos.y * cellSize;
        
        // Draw semi-transparent tile
        ctx.save();
        ctx.globalAlpha = 0.7;
        this.drawMetatile(ctx, this.draggedTile.subtiles, destX, destY, cellSize);
        
        // Draw highlight border
        ctx.globalAlpha = 1.0;
        ctx.strokeStyle = '#4CAF50';
        ctx.lineWidth = 3;
        ctx.strokeRect(destX + 1, destY + 1, cellSize - 2, cellSize - 2);
        ctx.restore();
    }
    
    onCanvasRightClick(e) {
        const canvas = document.getElementById('workspace-canvas');
        if (!canvas) return;
        
        const rect = canvas.getBoundingClientRect();
        const x = Math.floor((e.clientX - rect.left) / 32);
        const y = Math.floor((e.clientY - rect.top) / 32);
        
        if (x >= 0 && x < this.gridWidth && y >= 0 && y < this.gridHeight) {
            this.workingGrid[y][x] = null;
            this.drawCanvas();
        }
    }
    
    resizeCanvas(deltaW, deltaH) {
        const newWidth = Math.max(2, Math.min(20, this.gridWidth + deltaW));
        const newHeight = Math.max(2, Math.min(16, this.gridHeight + deltaH));
        
        const newGrid = [];
        for (let y = 0; y < newHeight; y++) {
            const row = [];
            for (let x = 0; x < newWidth; x++) {
                row.push(y < this.gridHeight && x < this.gridWidth ? this.workingGrid[y][x] : null);
            }
            newGrid.push(row);
        }
        
        this.gridWidth = newWidth;
        this.gridHeight = newHeight;
        this.workingGrid = newGrid;
        
        this.drawCanvas();
        this.updateSizeDisplay();
    }
    
    updateSizeDisplay() {
        const wDisplay = document.getElementById('canvas-width-display');
        const hDisplay = document.getElementById('canvas-height-display');
        if (wDisplay) wDisplay.textContent = this.gridWidth;
        if (hDisplay) hDisplay.textContent = this.gridHeight;
    }
    
    clearCanvas() {
        this.initGrid();
        this.drawCanvas();
    }
    
    saveCurrentWork() {
        const nameInput = document.getElementById('workspace-object-name');
        const name = nameInput?.value?.trim();
        
        if (!name) {
            showNotification('Please enter a name!');
            return;
        }
        
        // Collect all placed metatiles
        const tiles = [];
        let minX = this.gridWidth, minY = this.gridHeight;
        
        for (let y = 0; y < this.gridHeight; y++) {
            for (let x = 0; x < this.gridWidth; x++) {
                if (this.workingGrid[y][x]) {
                    tiles.push({
                        x, y,
                        subtiles: this.workingGrid[y][x].subtiles,
                        width: this.workingGrid[y][x].width,
                        height: this.workingGrid[y][x].height
                    });
                    minX = Math.min(minX, x);
                    minY = Math.min(minY, y);
                }
            }
        }
        
        if (tiles.length === 0) {
            showNotification('Place something on the canvas first!');
            return;
        }
        
        // Normalize positions
        const normalizedTiles = tiles.map(t => ({
            x: t.x - minX,
            y: t.y - minY,
            subtiles: t.subtiles,
            width: t.width,
            height: t.height
        }));
        
        const width = Math.max(...tiles.map(t => t.x)) - minX + 1;
        const height = Math.max(...tiles.map(t => t.y)) - minY + 1;
        
        const objId = 'obj_' + Date.now();
        CUSTOM_OBJECTS[objId] = {
            name: name,
            width: width,
            height: height,
            tiles: normalizedTiles,
            palette: this.currentPalette
        };
        
        updateMyObjectsList();
        if (nameInput) nameInput.value = '';
        showNotification(`Saved "${name}" (${width}×${height})`);
    }
}

// Global instance
let unifiedBuilder = null;

document.addEventListener('DOMContentLoaded', () => {
    unifiedBuilder = new UnifiedBuilder();
});

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { UnifiedBuilder };
}
