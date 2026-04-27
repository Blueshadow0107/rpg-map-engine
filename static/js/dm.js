// DM Panel JavaScript

const socket = io();
let tileEngine = null;
let objectPalette = null;
let customBuilder = new CustomObjectBuilder();
let selectedToken = null;

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    initTabs();
    initTileEngine();
    initSocketListeners();
});

// Tab switching
function initTabs() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
            
            btn.classList.add('active');
            document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
            
            // Handle builder tab special case
            const isBuilderTab = btn.dataset.tab === 'builder';
            const mapView = document.getElementById('map-view');
            const builderWorkspace = document.getElementById('builder-workspace');
            
            if (mapView && builderWorkspace) {
                if (isBuilderTab) {
                    mapView.style.display = 'none';
                    builderWorkspace.style.display = 'flex';
                    // Initialize or refresh builder
                    if (unifiedBuilder) {
                        unifiedBuilder.renderToWorkspace();
                    }
                } else {
                    mapView.style.display = 'flex';
                    builderWorkspace.style.display = 'none';
                    // Trigger map resize when coming back
                    if (tileEngine) {
                        setTimeout(() => resizeMap(), 50);
                    }
                }
            }
        });
    });
}

// Initialize Tile Engine
function initTileEngine() {
    tileEngine = new TileEngine('dm-canvas', {
        tileSize: 16,
        scale: 2,
        mapWidth: 40,
        mapHeight: 30
    });
    
    // Add canvas click handler for tile placement
    tileEngine.canvas.addEventListener('click', (e) => {
        handleCanvasClick(e);
    });
    
    tileEngine.loadTileset('/static/assets/tilesets/primary/dungeon/tiles.png')
        .then(() => {
            console.log('Dungeon tileset loaded');
            generateSampleMap();
            initEditors();
            resizeMap();
        })
        .catch(err => console.error('Tileset error:', err));
}

// Handle canvas clicks for tile/object placement
function handleCanvasClick(e) {
    // Don't place if dragging (mouse moved between down and up)
    if (tileEngine.isDragging) return;
    
    // Get click position relative to canvas
    const rect = tileEngine.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Convert to map coordinates
    const mapX = Math.floor((x + tileEngine.camera.x) / tileEngine.scaledTileSize);
    const mapY = Math.floor((y + tileEngine.camera.y) / tileEngine.scaledTileSize);
    
    // Check bounds
    if (mapX < 0 || mapX >= tileEngine.map.width || mapY < 0 || mapY >= tileEngine.map.height) {
        return;
    }
    
    // Handle based on current mode
    const mode = window.mapEditor?.currentMode || 'pan';
    
    if (mode === 'paint' || mode === 'terrain') {
        // Place selected tile
        const tileId = window.mapEditor?.selectedTileId ?? window.objectPalette?.selectedTileId ?? 0;
        tileEngine.map.tiles[mapY][mapX] = tileId;
        console.log(`Placed tile ${tileId} at (${mapX}, ${mapY})`);
    } else if (mode === 'erase') {
        // Erase tile (set to 0)
        tileEngine.map.tiles[mapY][mapX] = 0;
        console.log(`Erased tile at (${mapX}, ${mapY})`);
    } else if (mode === 'fill') {
        // Fill connected area with selected tile
        const tileId = window.mapEditor?.selectedTileId ?? window.objectPalette?.selectedTileId ?? 0;
        const targetTile = tileEngine.map.tiles[mapY][mapX];
        floodFill(mapX, mapY, targetTile, tileId);
    } else if (mode === 'object' && window.mapEditor?.selectedObject) {
        // Place custom object
        placeObjectOnMap(tileEngine, window.mapEditor.selectedObject, mapX, mapY);
        console.log(`Placed object at (${mapX}, ${mapY})`);
    }
}

// Flood fill algorithm for fill tool
function floodFill(startX, startY, targetTile, fillTile) {
    if (targetTile === fillTile) return;
    
    const width = tileEngine.map.width;
    const height = tileEngine.map.height;
    const stack = [[startX, startY]];
    
    while (stack.length > 0) {
        const [x, y] = stack.pop();
        
        if (x < 0 || x >= width || y < 0 || y >= height) continue;
        if (tileEngine.map.tiles[y][x] !== targetTile) continue;
        
        tileEngine.map.tiles[y][x] = fillTile;
        
        stack.push([x + 1, y]);
        stack.push([x - 1, y]);
        stack.push([x, y + 1]);
        stack.push([x, y - 1]);
    }
}

function generateSampleMap() {
    const tiles = [];
    for (let y = 0; y < 30; y++) {
        const row = [];
        for (let x = 0; x < 40; x++) {
            row.push(0);
        }
        tiles.push(row);
    }
    tileEngine.setMapData(tiles);
}

function initEditors() {
    // Init object palette
    const op = document.getElementById('object-palette');
    if (op && tileEngine.tilesetImage) {
        objectPalette = new ObjectPalette('object-palette');
        objectPalette.setTilesetImage(tileEngine.tilesetImage);
        window.objectPalette = objectPalette;
    }
    
    // Init unified builder
    if (unifiedBuilder && tileEngine.tilesetImage) {
        unifiedBuilder.setTileset(tileEngine.tilesetImage);
    }
    
    // Init my objects list
    updateMyObjectsList();
}

function resizeMap() {
    if (!tileEngine) return;
    
    const mapView = document.querySelector('.dm-map-view');
    if (!mapView) return;
    
    // Get the available space in the map view panel
    const availableWidth = mapView.clientWidth - 20;  // 10px padding on each side
    const availableHeight = mapView.clientHeight - 20; // 10px padding on each side
    
    // Calculate the map's native pixel dimensions at scale=1
    const mapPixelWidth = tileEngine.map.width * tileEngine.tileSize;
    const mapPixelHeight = tileEngine.map.height * tileEngine.tileSize;
    
    // Calculate scale to fit the map within available space
    const scaleX = availableWidth / mapPixelWidth;
    const scaleY = availableHeight / mapPixelHeight;
    
    // Use the smaller scale to ensure entire map fits, clamped to reasonable bounds
    let finalScale = Math.min(scaleX, scaleY);
    finalScale = Math.max(1.5, Math.min(5, finalScale));
    
    // Apply the scale
    tileEngine.scale = finalScale;
    tileEngine.scaledTileSize = tileEngine.tileSize * finalScale;
    
    // Calculate canvas dimensions
    const canvasWidth = tileEngine.map.width * tileEngine.tileSize * finalScale;
    const canvasHeight = tileEngine.map.height * tileEngine.tileSize * finalScale;
    
    // Set canvas size
    tileEngine.canvas.width = canvasWidth;
    tileEngine.canvas.height = canvasHeight;
    tileEngine.canvas.style.width = canvasWidth + 'px';
    tileEngine.canvas.style.height = canvasHeight + 'px';
    
    // Center the camera on the map
    tileEngine.centerCamera();
    
    console.log(`Map resized: ${canvasWidth}x${canvasHeight} (scale: ${finalScale.toFixed(2)}x)`);
}

// Simple button handlers
function startBuildingObject() {
    customBuilder.start();
    const el = document.getElementById('custom-object-builder');
    if (el) el.style.display = 'block';
    updateObjectPreview();
    alert('Click tiles on map to build object');
}

function saveCustomObject() {
    const name = document.getElementById('custom-obj-name')?.value || 'Object';
    const obj = customBuilder.build(name);
    if (!obj) return alert('No tiles selected');
    
    CUSTOM_OBJECTS['obj_' + Date.now()] = obj;
    customBuilder.clear();
    
    document.getElementById('custom-object-builder').style.display = 'none';
    document.getElementById('custom-obj-name').value = '';
    
    updateMyObjectsList();
    alert('Saved: ' + name);
}

function clearObjectSelection() {
    customBuilder.clear();
    document.getElementById('custom-object-builder').style.display = 'none';
}

function updateMyObjectsList() {
    const list = document.getElementById('my-objects-list');
    if (!list) return;
    
    const keys = Object.keys(CUSTOM_OBJECTS);
    if (keys.length === 0) {
        list.innerHTML = '<p style="color:#666;font-size:0.8rem;">No objects yet</p>';
        return;
    }
    
    list.innerHTML = keys.map(k => {
        const obj = CUSTOM_OBJECTS[k];
        return `<div style="display:flex;justify-content:space-between;padding:0.3rem;background:var(--bg-card);margin-bottom:0.3rem;border-radius:4px;">
            <span>${obj.name}</span>
            <button onclick="selectObject('${k}')" style="padding:0.2rem 0.5rem;background:var(--accent);border:none;border-radius:4px;color:white;cursor:pointer;">Place</button>
        </div>`;
    }).join('');
}

function selectObject(key) {
    window.mapEditor = { currentMode: 'object', selectedObject: CUSTOM_OBJECTS[key] };
    alert('Object selected, click map to place');
}

function updateObjectPreview() {
    const canvas = document.getElementById('object-preview-canvas');
    if (!canvas || !tileEngine?.tilesetImage) return;
    
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 120, 120);
    
    if (customBuilder.tiles.length === 0) {
        ctx.fillStyle = '#444';
        ctx.textAlign = 'center';
        ctx.fillText('No tiles', 60, 60);
        return;
    }
    
    // Draw preview
    const minX = Math.min(...customBuilder.tiles.map(t => t.x));
    const minY = Math.min(...customBuilder.tiles.map(t => t.y));
    const maxX = Math.max(...customBuilder.tiles.map(t => t.x));
    const maxY = Math.max(...customBuilder.tiles.map(t => t.y));
    
    const w = maxX - minX + 1;
    const h = maxY - minY + 1;
    const tileSize = Math.min(120 / w, 120 / h);
    
    customBuilder.tiles.forEach(t => {
        const tx = (t.x - minX) * tileSize;
        const ty = (t.y - minY) * tileSize;
        ctx.fillStyle = '#666';
        ctx.fillRect(tx, ty, tileSize, tileSize);
    });
}

// Other required functions
function initSocketListeners() {
    socket.on('connect', () => console.log('Connected'));
}

function changeTileset() {
    const name = document.getElementById('tileset-select')?.value || 'dungeon';
    let url;
    
    // Primary tilesets (dungeon, overworld, interior, urban)
    if (['dungeon', 'overworld', 'interior', 'urban'].includes(name)) {
        url = `/static/assets/tilesets/primary/${name}/tiles.png`;
    } else {
        // Fallback
        url = `/static/assets/tilesets/primary/dungeon/tiles.png`;
    }
    
    tileEngine.loadTileset(url).then(() => {
        if (objectPalette) objectPalette.setTilesetImage(tileEngine.tilesetImage);
        if (window.subtileEditor) window.subtileEditor.setTilesetImage(tileEngine.tilesetImage);
        if (unifiedBuilder) unifiedBuilder.setTileset(tileEngine.tilesetImage);
        showNotification(`Loaded ${name} tileset`);
    }).catch(err => {
        console.error('Failed to load tileset:', err);
        showNotification('Failed to load tileset');
    });
}

function updateZoom() {
    const val = parseFloat(document.getElementById('zoom-level')?.value) || 2;
    document.getElementById('zoom-val').textContent = val + 'x';
    if (tileEngine) {
        tileEngine.scale = val;
        tileEngine.scaledTileSize = 16 * val;
    }
}

function updateLighting() {
    socket.emit('dm_command', { command: 'lighting', mode: document.getElementById('lighting-mode')?.value || 'day' });
}

function saveScene() {
    const name = prompt('Scene name:', 'scene1');
    if (!name) return;
    fetch('/api/scene/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name })
    });
}

function loadScene() {
    const name = prompt('Load scene:', 'scene1');
    if (!name) return;
    fetch('/api/scene/load', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scene: name })
    });
}

function broadcastToScene() {
    socket.emit('dm_command', { command: 'sync_all' });
}

function toggleFullscreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen();
    } else {
        document.exitFullscreen();
    }
}

// Token functions
function addToken(type, name) {
    fetch('/api/token/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            type: type,
            name: name,
            position: { x: 20, y: 15 },
            color: type === 'player' ? '#4CAF50' : type === 'enemy' ? '#f44336' : '#2196F3'
        })
    });
}

function selectSpriteForToken(spriteName) {
    if (selectedToken) {
        selectedToken.sprite = spriteName;
        alert('Sprite changed to ' + spriteName);
    } else {
        alert('Select a token first');
    }
}

function deleteSelectedToken() {
    if (!selectedToken) return;
    fetch('/api/token/remove', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: selectedToken.id })
    });
}

function duplicateToken() {
    if (!selectedToken) return;
    fetch('/api/token/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            type: selectedToken.type,
            name: selectedToken.name + ' (Copy)',
            position: { x: selectedToken.x + 1, y: selectedToken.y },
            color: selectedToken.color
        })
    });
}

function rollDice(type) {
    fetch('/api/roll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            type: type,
            modifier: 0,
            description: ''
        })
    });
}

function rollOnTable(name) {
    const tables = {
        encounter: ['Wolves', 'Bandits', 'Merchant', 'Nothing'],
        weather: ['Sunny', 'Rain', 'Fog', 'Storm']
    };
    const result = tables[name]?.[Math.floor(Math.random() * tables[name].length)];
    document.getElementById('table-result').innerHTML = `<strong>${name}</strong><br>${result}`;
}

function setMapTool(tool) {
    if (window.mapEditor) window.mapEditor.currentMode = tool;
}

function clearMap() {
    if (!tileEngine) return;
    for (let y = 0; y < 30; y++) {
        for (let x = 0; x < 40; x++) {
            tileEngine.map.tiles[y][x] = 0;
        }
    }
}

function fillMap(tileId) {
    if (!tileEngine) return;
    for (let y = 0; y < 30; y++) {
        for (let x = 0; x < 40; x++) {
            tileEngine.map.tiles[y][x] = tileId;
        }
    }
}

function resizeMapInput() {
    const w = parseInt(document.getElementById('map-width')?.value) || 40;
    const h = parseInt(document.getElementById('map-height')?.value) || 30;
    
    const tiles = [];
    for (let y = 0; y < h; y++) {
        const row = [];
        for (let x = 0; x < w; x++) {
            row.push(y < tileEngine.map.height && x < tileEngine.map.width 
                ? tileEngine.map.tiles[y]?.[x] || 0 
                : 0);
        }
        tiles.push(row);
    }
    
    tileEngine.mapWidth = w;
    tileEngine.mapHeight = h;
    tileEngine.setMapData(tiles);
}

function toggleFogMode() {
    alert('Fog mode toggled');
}

function clearFog() {
    socket.emit('dm_command', { command: 'clear_fog' });
}

function setTool(tool) {
    currentTool = tool;
}

function clearDrawings() {
    socket.emit('dm_command', { command: 'clear_drawings' });
}

window.addEventListener('resize', resizeMap);
