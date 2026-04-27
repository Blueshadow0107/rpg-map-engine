// Full Tileset Palette - Show all tiles for custom object assembly

// User's custom objects
let CUSTOM_OBJECTS = {};

// Object Palette Manager - Shows full tileset
class ObjectPalette {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.currentTab = 'tileset';
        this.selectedTileId = 0;
        this.selectedObject = null;
        this.tilesetImage = null;
        this.totalTiles = 128; // 8x16 grid of 16x16 tiles
        
        this.init();
    }
    
    init() {
        this.renderTabs();
        this.renderContent();
    }
    
    renderTabs() {
        const tabs = document.createElement('div');
        tabs.className = 'palette-tabs';
        tabs.innerHTML = `
            <button class="palette-tab ${this.currentTab === 'tileset' ? 'active' : ''}" 
                    onclick="objectPalette.switchTab('tileset')">
                🎨 Full Tileset
            </button>
            <button class="palette-tab ${this.currentTab === 'objects' ? 'active' : ''}" 
                    onclick="objectPalette.switchTab('objects')">
                📦 My Objects (${Object.keys(CUSTOM_OBJECTS).length})
            </button>
        `;
        this.container.innerHTML = '';
        this.container.appendChild(tabs);
        
        this.contentContainer = document.createElement('div');
        this.contentContainer.className = 'palette-content';
        this.container.appendChild(this.contentContainer);
    }
    
    switchTab(tab) {
        this.currentTab = tab;
        this.renderTabs();
        this.renderContent();
    }
    
    renderContent() {
        this.contentContainer.innerHTML = '';
        
        if (this.currentTab === 'tileset') {
            this.renderFullTileset();
        } else {
            this.renderObjects();
        }
    }
    
    renderFullTileset() {
        if (!this.tilesetImage) {
            this.contentContainer.innerHTML = '<p class="help-text">Loading tileset...</p>';
            return;
        }
        
        // Calculate how many tiles are in the tileset
        const tilesPerRow = Math.floor(this.tilesetImage.width / 16);
        const totalRows = Math.floor(this.tilesetImage.height / 16);
        const totalTiles = tilesPerRow * totalRows;
        
        // Info text
        const info = document.createElement('div');
        info.className = 'tileset-info';
        info.innerHTML = `
            <span class="help-text">Click any tile to select it</span>
            <span class="tile-count">${totalTiles} tiles (${tilesPerRow}x${totalRows})</span>
        `;
        this.contentContainer.appendChild(info);
        
        // Full tileset grid - responsive, auto-wraps
        const grid = document.createElement('div');
        grid.className = 'full-tileset-grid';
        
        for (let tileId = 0; tileId < totalTiles; tileId++) {
            const btn = document.createElement('button');
            btn.className = 'tileset-tile-btn' + (this.selectedTileId === tileId ? ' selected' : '');
            btn.title = `Tile #${tileId}`;
            btn.onclick = () => this.selectTile(tileId);
            
            const canvas = document.createElement('canvas');
            canvas.width = 64;
            canvas.height = 64;
            
            const ctx = canvas.getContext('2d');
            ctx.imageSmoothingEnabled = false;
            
            // Extract 16x16 tile with proper subtile ordering
            // Pokemon stores tiles as 8x8 subtiles in a specific arrangement
            const tileCol = tileId % tilesPerRow;
            const tileRow = Math.floor(tileId / tilesPerRow);
            
            // Source position (each tile is 16x16, but subtiles are 8x8)
            const srcBaseX = tileCol * 16;
            const srcBaseY = tileRow * 16;
            
            // Draw the 4 subtiles (each 8x8) arranged as 2x2
            // In Pokemon format, the subtiles are stored as:
            // [subtile 0] [subtile 1]
            // [subtile 2] [subtile 3]
            // Where each subtile is 8x8 pixels
            
            // Top-left subtile (0)
            ctx.drawImage(
                this.tilesetImage,
                srcBaseX, srcBaseY, 8, 8,
                0, 0, 32, 32
            );
            
            // Top-right subtile (1)
            ctx.drawImage(
                this.tilesetImage,
                srcBaseX + 8, srcBaseY, 8, 8,
                32, 0, 32, 32
            );
            
            // Bottom-left subtile (2)
            ctx.drawImage(
                this.tilesetImage,
                srcBaseX, srcBaseY + 8, 8, 8,
                0, 32, 32, 32
            );
            
            // Bottom-right subtile (3)
            ctx.drawImage(
                this.tilesetImage,
                srcBaseX + 8, srcBaseY + 8, 8, 8,
                32, 32, 32, 32
            );
            
            btn.appendChild(canvas);
            grid.appendChild(btn);
        }
        
        this.contentContainer.appendChild(grid);
    }
    
    renderObjects() {
        const objKeys = Object.keys(CUSTOM_OBJECTS);
        
        if (objKeys.length === 0) {
            this.contentContainer.innerHTML = `
                <div class="palette-section">
                    <p class="help-text">No custom objects yet.</p>
                    <p class="help-text">Build one from the Full Tileset tab!</p>
                </div>
            `;
            return;
        }
        
        const grid = document.createElement('div');
        grid.className = 'object-grid';
        
        objKeys.forEach(key => {
            const obj = CUSTOM_OBJECTS[key];
            const btn = document.createElement('button');
            btn.className = 'object-btn' + (this.selectedObject === key ? ' selected' : '');
            btn.onclick = () => this.selectObject(key);
            
            const preview = document.createElement('canvas');
            preview.width = 48;
            preview.height = 48;
            preview.className = 'object-preview';
            
            this.drawObjectPreview(preview, obj);
            btn.appendChild(preview);
            
            const label = document.createElement('span');
            label.className = 'object-label';
            label.textContent = obj.name;
            btn.appendChild(label);
            
            grid.appendChild(btn);
        });
        
        this.contentContainer.appendChild(grid);
    }
    
    drawObjectPreview(canvas, obj) {
        if (!this.tilesetImage) return;
        
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, 48, 48);
        
        const tileSize = Math.min(48 / obj.width, 48 / obj.height);
        const subSize = tileSize / 2;
        const offsetX = (48 - obj.width * tileSize) / 2;
        const offsetY = (48 - obj.height * tileSize) / 2;
        
        const tilesPerRow = Math.floor(this.tilesetImage.width / 16);
        
        for (let y = 0; y < obj.height; y++) {
            for (let x = 0; x < obj.width; x++) {
                const tileId = obj.tiles[y * obj.width + x];
                if (tileId === null) continue;
                
                const tileCol = tileId % tilesPerRow;
                const tileRow = Math.floor(tileId / tilesPerRow);
                const srcBaseX = tileCol * 16;
                const srcBaseY = tileRow * 16;
                const drawX = offsetX + x * tileSize;
                const drawY = offsetY + y * tileSize;
                
                // Draw 4 subtiles
                ctx.drawImage(this.tilesetImage, srcBaseX, srcBaseY, 8, 8, drawX, drawY, subSize, subSize);
                ctx.drawImage(this.tilesetImage, srcBaseX + 8, srcBaseY, 8, 8, drawX + subSize, drawY, subSize, subSize);
                ctx.drawImage(this.tilesetImage, srcBaseX, srcBaseY + 8, 8, 8, drawX, drawY + subSize, subSize, subSize);
                ctx.drawImage(this.tilesetImage, srcBaseX + 8, srcBaseY + 8, 8, 8, drawX + subSize, drawY + subSize, subSize, subSize);
            }
        }
    }
    
    selectTile(tileId) {
        this.selectedTileId = tileId;
        this.selectedObject = null;
        
        if (window.mapEditor) {
            window.mapEditor.currentMode = 'terrain';
            window.mapEditor.selectedTileId = tileId;
        }
        
        this.renderContent();
        console.log('Selected tile:', tileId);
    }
    
    selectObject(key) {
        this.selectedObject = key;
        this.selectedTileId = null;
        
        if (window.mapEditor) {
            window.mapEditor.currentMode = 'object';
            window.mapEditor.selectedObject = CUSTOM_OBJECTS[key];
        }
        
        this.renderContent();
    }
    
    setTilesetImage(img) {
        this.tilesetImage = img;
        this.renderContent();
    }
    
    refresh() {
        this.renderTabs();
        this.renderContent();
    }
}

// Custom Object Builder
class CustomObjectBuilder {
    constructor() {
        this.tiles = []; // {x, y, tileId}
        this.isBuilding = false;
        this.currentTileId = 0;
    }
    
    start() {
        this.tiles = [];
        this.isBuilding = true;
    }
    
    addTile(x, y, tileId) {
        const existing = this.tiles.find(t => t.x === x && t.y === y);
        if (existing) {
            existing.tileId = tileId;
        } else {
            this.tiles.push({ x, y, tileId });
        }
    }
    
    removeTile(x, y) {
        this.tiles = this.tiles.filter(t => !(t.x === x && t.y === y));
    }
    
    build(name) {
        if (this.tiles.length === 0) return null;
        
        const minX = Math.min(...this.tiles.map(t => t.x));
        const maxX = Math.max(...this.tiles.map(t => t.x));
        const minY = Math.min(...this.tiles.map(t => t.y));
        const maxY = Math.max(...this.tiles.map(t => t.y));
        
        const width = maxX - minX + 1;
        const height = maxY - minY + 1;
        
        const tiles = [];
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const tile = this.tiles.find(t => 
                    t.x === minX + x && t.y === minY + y
                );
                tiles.push(tile ? tile.tileId : null);
            }
        }
        
        return { name, width, height, tiles };
    }
    
    clear() {
        this.tiles = [];
        this.isBuilding = false;
    }
}

// Place object on map - stores tile IDs, rendering handles subtile extraction
function placeObjectOnMap(tileEngine, obj, startX, startY) {
    if (!obj || !tileEngine) return false;
    
    for (let y = 0; y < obj.height; y++) {
        for (let x = 0; x < obj.width; x++) {
            const tileId = obj.tiles[y * obj.width + x];
            if (tileId !== null) {
                const mapX = startX + x;
                const mapY = startY + y;
                if (mapX >= 0 && mapX < tileEngine.map.width &&
                    mapY >= 0 && mapY < tileEngine.map.height) {
                    tileEngine.map.tiles[mapY][mapX] = tileId;
                }
            }
        }
    }
    return true;
}

// Resizable Sidebar
function initResizableSidebar() {
    const sidebar = document.querySelector('.dm-sidebar');
    const main = document.querySelector('.dm-map-view');
    if (!sidebar || !main) return;
    
    // Create resize handle
    const handle = document.createElement('div');
    handle.className = 'sidebar-resize-handle';
    sidebar.appendChild(handle);
    
    let isResizing = false;
    let startX = 0;
    let startWidth = 0;
    
    handle.addEventListener('mousedown', (e) => {
        isResizing = true;
        startX = e.clientX;
        startWidth = sidebar.offsetWidth;
        document.body.style.cursor = 'ew-resize';
        document.body.style.userSelect = 'none';
    });
    
    document.addEventListener('mousemove', (e) => {
        if (!isResizing) return;
        
        const deltaX = e.clientX - startX;
        const newWidth = Math.max(280, Math.min(500, startWidth + deltaX));
        
        sidebar.style.width = newWidth + 'px';
        main.style.marginLeft = newWidth + 'px';
    });
    
    document.addEventListener('mouseup', () => {
        if (isResizing) {
            isResizing = false;
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
        }
    });
}

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { 
        CUSTOM_OBJECTS,
        ObjectPalette, 
        CustomObjectBuilder,
        placeObjectOnMap,
        initResizableSidebar
    };
}
