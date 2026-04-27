// Scene View JavaScript - Player-facing display (READ-ONLY)
// No interactions, just display what the DM controls

const socket = io();
let tileEngine = null;
let tokens = [];
let animations = [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initTileEngine();
    initSocketListeners();
    // No keyboard controls - scene is display only
    // No mouse interactions - scene is display only
});

// Initialize Tile Engine
function initTileEngine() {
    tileEngine = new TileEngine('scene-canvas', {
        tileSize: 16,
        scale: 3,
        mapWidth: 40,
        mapHeight: 30
    });
    
    // Disable all input handling for scene view
    tileEngine.setupInputHandlers = function() {
        // Scene view is read-only - no input handlers
        this.canvas.style.cursor = 'default';
    };
    
    // Load the general tileset as default
    tileEngine.loadTileset('/static/assets/tilesets/primary/general/tiles.png')
        .then(() => {
            console.log('Tileset loaded');
            generateSampleMap();
            fitSceneMapToScreen();
        })
        .catch(err => {
            console.warn('Failed to load tileset, using placeholders:', err);
        });
    
    // Handle window resize
    window.addEventListener('resize', fitSceneMapToScreen);
}

// Generate a sample Pokemon-style map
function generateSampleMap() {
    const width = 40;
    const height = 30;
    const tiles = [];
    
    // Simple grass map with some paths
    for (let y = 0; y < height; y++) {
        const row = [];
        for (let x = 0; x < width; x++) {
            let tileId = 0; // Default grass
            
            // Create a path in the middle
            if (y === 14 || y === 15) {
                tileId = 8; // Path tile
            }
            
            // Add some random variation
            if (Math.random() > 0.95) {
                tileId = 1; // Flower/grass variation
            }
            
            row.push(tileId);
        }
        tiles.push(row);
    }
    
    tileEngine.setMapData(tiles);
    
    // Fix camera in place - no scrolling allowed
    fixCameraPosition();
}

// Fit scene map to screen - maintains 40x30 aspect ratio
function fitSceneMapToScreen() {
    if (!tileEngine) return;
    
    const container = document.querySelector('.scene-container');
    const canvas = document.getElementById('scene-canvas');
    if (!container || !canvas) return;
    
    const availableWidth = container.clientWidth;
    const availableHeight = container.clientHeight;
    
    // Map is 40x30 tiles = 4:3 ratio
    const mapPixelWidth = tileEngine.map.width * tileEngine.scaledTileSize;
    const mapPixelHeight = tileEngine.map.height * tileEngine.scaledTileSize;
    
    // Scale to fit screen
    const scaleX = availableWidth / mapPixelWidth;
    const scaleY = availableHeight / mapPixelHeight;
    const scale = Math.min(scaleX, scaleY);
    
    const displayWidth = mapPixelWidth * scale;
    const displayHeight = mapPixelHeight * scale;
    
    // Position centered
    canvas.style.width = displayWidth + 'px';
    canvas.style.height = displayHeight + 'px';
    canvas.style.left = ((availableWidth - displayWidth) / 2) + 'px';
    canvas.style.top = ((availableHeight - displayHeight) / 2) + 'px';
}

// Socket listeners
function initSocketListeners() {
    socket.on('connect', () => {
        console.log('Scene view connected');
        showNotification('Connected to DM');
    });

    socket.on('map_updated', (mapData) => {
        // Handle map data updates from server
        if (mapData.tiles) {
            tileEngine.setMapData(mapData.tiles);
        }
        if (mapData.tileset) {
            tileEngine.loadTileset(mapData.tileset);
        }
    });
    
    // Also listen for direct tile updates from DM paint tool
    socket.on('tiles_updated', (tiles) => {
        if (tileEngine && tiles) {
            tileEngine.setMapData(tiles);
        }
    });

    socket.on('scene_loaded', (state) => {
        updateFromState(state);
        showNotification(`Scene loaded: ${state.scene_name}`);
    });

    socket.on('token_added', (token) => {
        addTokenToEngine(token);
    });

    socket.on('token_moved', (animation) => {
        if (tileEngine) {
            tileEngine.moveToken(animation.token_id, animation.to.x, animation.to.y, animation.duration);
        }
    });

    socket.on('token_removed', (data) => {
        if (tileEngine) {
            tileEngine.removeToken(data.id);
        }
        tokens = tokens.filter(t => t.id !== data.id);
    });

    socket.on('dice_rolled', (roll) => {
        showDiceRoll(roll);
    });

    socket.on('show_ping', (position) => {
        showPing(position);
    });

    socket.on('drawing_added', (drawing) => {
        // Add to drawings layer
    });

    socket.on('drawings_cleared', () => {
        // Clear drawings
    });

    socket.on('lighting', (data) => {
        updateLighting(data.mode);
    });
}

function addTokenToEngine(tokenData) {
    // Convert from server format to engine format
    const engineToken = {
        id: tokenData.id,
        x: tokenData.position?.x || tokenData.x || 5,
        y: tokenData.position?.y || tokenData.y || 5,
        name: tokenData.name,
        type: tokenData.type,
        color: tokenData.color,
        spriteUrl: tokenData.spriteUrl || getTokenSpriteUrl(tokenData.type, tokenData.sprite)
    };
    
    const token = tileEngine.addToken(engineToken);
    tokens.push({ ...tokenData, engineId: token.id });
}

function getTokenSpriteUrl(type, spriteName) {
    // Return appropriate sprite based on type
    if (spriteName) {
        return `/static/assets/sprites/people/${spriteName}.png`;
    }
    
    // Default sprites for types
    const defaultSprites = {
        player: '/static/assets/sprites/people/red.png',
        npc: '/static/assets/sprites/people/blue.png',
        enemy: '/static/assets/sprites/people/agatha.png',
        monster: '/static/assets/sprites/pokemon_old/rayquaza.png',
        item: '/static/assets/sprites/pokemon_old/potion.png'
    };
    
    return defaultSprites[type] || '/static/assets/sprites/people/red.png';
}

function showDiceRoll(roll) {
    const display = document.getElementById('roll-display');
    
    display.innerHTML = `
        <div class="roll-type">${roll.type}</div>
        <div class="roll-value">${roll.result}</div>
        ${roll.description ? `<div class="roll-desc">${roll.description}</div>` : ''}
    `;
    
    display.classList.add('active');
    
    setTimeout(() => {
        display.classList.remove('active');
    }, 3000);
    
    // Also show as notification
    showNotification(`Roll: ${roll.type} = ${roll.result}`);
}

function showPing(position) {
    // Create ping animation at tile position
    const pingDiv = document.createElement('div');
    pingDiv.className = 'ping-marker';
    document.getElementById('effects-layer').appendChild(pingDiv);
    
    // Convert tile position to screen position
    const screenPos = tileEngine.tileToWorld(position.x, position.y);
    pingDiv.style.left = screenPos.x + 'px';
    pingDiv.style.top = screenPos.y + 'px';
    
    // Remove after animation
    setTimeout(() => {
        pingDiv.remove();
    }, 1000);
}

function updateLighting(mode) {
    const overlay = document.getElementById('lighting-overlay');
    overlay.className = 'lighting-overlay ' + mode;
}

function showNotification(message) {
    const area = document.getElementById('notification-area');
    
    const notif = document.createElement('div');
    notif.className = 'notification';
    notif.textContent = message;
    
    area.appendChild(notif);
    
    // Remove after 5 seconds
    setTimeout(() => {
        notif.classList.add('fade-out');
        setTimeout(() => notif.remove(), 500);
    }, 5000);
}

function updateFromState(state) {
    // Update map
    if (state.map) {
        if (state.map.tiles) {
            tileEngine.setMapData(state.map.tiles);
        }
        if (state.map.tileset) {
            tileEngine.loadTileset(mapData.tileset);
        }
    }
    
    // Update tokens
    if (state.tokens) {
        // Clear existing tokens
        tileEngine.tokens = [];
        tokens = [];
        
        // Add new tokens
        state.tokens.forEach(token => {
            addTokenToEngine(token);
        });
    }
    
    // Update lighting
    if (state.lighting) {
        updateLighting(state.lighting);
    }
    
    // Update scene name
    if (state.scene_name) {
        document.getElementById('scene-name-display').textContent = state.scene_name;
    }
}

// Keep fullscreen shortcut only
function initKeyboardControls() {
    document.addEventListener('keydown', (e) => {
        // Only allow fullscreen toggle
        if (e.key === 'f' || e.key === 'F') {
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen();
            } else {
                document.exitFullscreen();
            }
        }
    });
}
