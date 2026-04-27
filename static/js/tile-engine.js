// Pokemon Emerald Style Tile Engine
// Replaces Google Maps with a canvas-based tile renderer

class TileEngine {
    constructor(canvasId, options = {}) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        
        // Tile settings (16x16 tiles like Pokemon Emerald)
        this.tileSize = options.tileSize || 16;
        this.scale = options.scale || 3; // Scale up for visibility
        this.scaledTileSize = this.tileSize * this.scale;
        
        // Camera/viewport
        this.camera = {
            x: 0,
            y: 0
        };
        
        // Map data
        this.map = {
            width: options.mapWidth || 40,
            height: options.mapHeight || 30,
            tiles: [], // 2D array of tile IDs
            tileset: null
        };
        
        // Tokens on the map
        this.tokens = [];
        
        // Animation frame
        this.lastTime = 0;
        this.animationFrame = null;
        
        // Input handling
        this.isDragging = false;
        this.lastMousePos = { x: 0, y: 0 };
        this.selectedToken = null;
        
        // Load default tileset
        this.tilesetImage = null;
        this.tilesetLoaded = false;
        
        this.init();
    }
    
    init() {
        this.resize();
        window.addEventListener('resize', () => this.resize());
        
        // Initialize empty map
        this.generateEmptyMap();
        
        // Setup input handlers
        this.setupInputHandlers();
        
        // Start render loop
        this.animate();
        
        // Auto-fit map to screen on init
        setTimeout(() => this.fitToScreen(), 100);
    }
    
    fitToScreen() {
        // Calculate scale to fit the entire map in the viewport
        const mapPixelWidth = this.map.width * this.tileSize;
        const mapPixelHeight = this.map.height * this.tileSize;
        
        const scaleX = this.canvas.width / mapPixelWidth;
        const scaleY = this.canvas.height / mapPixelHeight;
        
        // Use the smaller scale to ensure entire map fits, with some padding
        this.scale = Math.min(scaleX, scaleY) * 0.95;
        this.scaledTileSize = this.tileSize * this.scale;
        
        // Center the map
        this.centerCamera();
    }
    
    resize() {
        // Canvas size is managed by the parent (dm.js fitMapToContainer)
        // Just update internal camera/clamping
        this.clampCamera();
    }
    
    generateEmptyMap() {
        // Create a simple grass map by default
        this.map.tiles = [];
        for (let y = 0; y < this.map.height; y++) {
            const row = [];
            for (let x = 0; x < this.map.width; x++) {
                // Default grass tile (varied for visual interest)
                row.push(Math.random() > 0.8 ? 1 : 0);
            }
            this.map.tiles.push(row);
        }
    }
    
    loadTileset(url) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                this.tilesetImage = img;
                this.tilesetLoaded = true;
                resolve(img);
            };
            img.onerror = reject;
            img.src = url;
        });
    }
    
    setupInputHandlers() {
        // Mouse/Touch dragging for camera pan
        this.canvas.addEventListener('mousedown', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            // Check if clicked on a token
            const clickedToken = this.getTokenAt(x, y);
            if (clickedToken) {
                this.selectedToken = clickedToken;
                this.isDragging = true;
                this.lastMousePos = { x, y };
                
                // Emit selection event
                const event = new CustomEvent('token:selected', {
                    detail: { token: clickedToken }
                });
                this.canvas.dispatchEvent(event);
                return;
            }
            
            // Otherwise pan camera
            this.isDragging = true;
            this.lastMousePos = { x, y };
        });
        
        this.canvas.addEventListener('mousemove', (e) => {
            if (!this.isDragging) return;
            
            const rect = this.canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const dx = x - this.lastMousePos.x;
            const dy = y - this.lastMousePos.y;
            
            if (this.selectedToken) {
                // Move token
                this.moveTokenByPixels(this.selectedToken, dx, dy);
            } else {
                // Pan camera
                this.camera.x -= dx;
                this.camera.y -= dy;
                this.clampCamera();
            }
            
            this.lastMousePos = { x, y };
        });
        
        this.canvas.addEventListener('mouseup', () => {
            if (this.selectedToken) {
                // Snap to grid
                this.snapTokenToGrid(this.selectedToken);
                
                // Emit move event
                if (window.socket) {
                    window.socket.emit('token_moved', {
                        token_id: this.selectedToken.id,
                        from: this.selectedToken.lastPosition,
                        to: { x: this.selectedToken.x, y: this.selectedToken.y },
                        duration: 300
                    });
                }
            }
            this.isDragging = false;
            this.selectedToken = null;
        });
        
        this.canvas.addEventListener('mouseleave', () => {
            this.isDragging = false;
            this.selectedToken = null;
        });
        
        // Zoom with scroll - only when Ctrl/Cmd is held
        this.canvas.addEventListener('wheel', (e) => {
            if (!e.ctrlKey && !e.metaKey) {
                // Allow normal scroll without zooming
                return;
            }
            e.preventDefault();
            const zoomSpeed = 0.1;
            if (e.deltaY < 0) {
                this.scale = Math.min(this.scale + zoomSpeed, 5);
            } else {
                this.scale = Math.max(this.scale - zoomSpeed, 1);
            }
            this.scaledTileSize = this.tileSize * this.scale;
        });
        
        // Right-click to place token (for DM)
        this.canvas.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            const rect = this.canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            this.showContextMenu(x, y);
        });
    }
    
    getTokenAt(screenX, screenY) {
        // Convert screen to world coordinates
        const worldX = screenX + this.camera.x;
        const worldY = screenY + this.camera.y;
        
        // Check tokens from top to bottom
        for (let i = this.tokens.length - 1; i >= 0; i--) {
            const token = this.tokens[i];
            
            // Token is 2 tiles tall, positioned 1 tile higher
            const hitWidth = this.scaledTileSize;
            const hitHeight = this.scaledTileSize * 2;
            const tokenPixelX = token.x * this.scaledTileSize;
            const tokenPixelY = (token.y - 1) * this.scaledTileSize; // Offset by 1 tile
            
            if (worldX >= tokenPixelX &&
                worldX <= tokenPixelX + hitWidth &&
                worldY >= tokenPixelY &&
                worldY <= tokenPixelY + hitHeight) {
                return token;
            }
        }
        return null;
    }
    
    moveTokenByPixels(token, dx, dy) {
        token.lastPosition = { x: token.x, y: token.y };
        token.x += dx / this.scaledTileSize;
        token.y += dy / this.scaledTileSize;
    }
    
    snapTokenToGrid(token) {
        token.x = Math.round(token.x);
        token.y = Math.round(token.y);
    }
    
    clampCamera() {
        const maxX = this.map.width * this.scaledTileSize - this.canvas.width;
        const maxY = this.map.height * this.scaledTileSize - this.canvas.height;
        
        this.camera.x = Math.max(0, Math.min(this.camera.x, Math.max(0, maxX)));
        this.camera.y = Math.max(0, Math.min(this.camera.y, Math.max(0, maxY)));
    }
    
    centerCamera() {
        this.camera.x = (this.map.width * this.scaledTileSize - this.canvas.width) / 2;
        this.camera.y = (this.map.height * this.scaledTileSize - this.canvas.height) / 2;
        this.clampCamera();
    }
    
    animate(time = 0) {
        const deltaTime = time - this.lastTime;
        this.lastTime = time;
        
        this.render(deltaTime);
        this.animationFrame = requestAnimationFrame((t) => this.animate(t));
    }
    
    render(deltaTime) {
        // Clear canvas
        this.ctx.fillStyle = '#202020';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Calculate visible tile range
        const startCol = Math.floor(this.camera.x / this.scaledTileSize);
        const endCol = startCol + Math.ceil(this.canvas.width / this.scaledTileSize) + 1;
        const startRow = Math.floor(this.camera.y / this.scaledTileSize);
        const endRow = startRow + Math.ceil(this.canvas.height / this.scaledTileSize) + 1;
        
        // Clamp to map bounds
        const clampedStartCol = Math.max(0, startCol);
        const clampedEndCol = Math.min(this.map.width, endCol);
        const clampedStartRow = Math.max(0, startRow);
        const clampedEndRow = Math.min(this.map.height, endRow);
        
        // Draw map tiles
        this.renderTiles(clampedStartCol, clampedEndCol, clampedStartRow, clampedEndRow);
        
        // Draw grid overlay (optional)
        this.renderGrid(clampedStartCol, clampedEndCol, clampedStartRow, clampedEndRow);
        
        // Draw tokens
        this.renderTokens(deltaTime);
        
        // Draw selection highlight
        if (this.selectedToken) {
            this.renderSelectionHighlight();
        }
    }
    
    renderTiles(startCol, endCol, startRow, endRow) {
        if (!this.tilesetLoaded || !this.tilesetImage) {
            // Draw placeholder tiles
            for (let row = startRow; row < endRow; row++) {
                for (let col = startCol; col < endCol; col++) {
                    const x = col * this.scaledTileSize - this.camera.x;
                    const y = row * this.scaledTileSize - this.camera.y;
                    
                    // Checkerboard pattern for placeholder
                    this.ctx.fillStyle = (col + row) % 2 === 0 ? '#4a7c4e' : '#3d6b40';
                    this.ctx.fillRect(x, y, this.scaledTileSize, this.scaledTileSize);
                }
            }
            return;
        }
        
        // Draw from tileset
        for (let row = startRow; row < endRow; row++) {
            for (let col = startCol; col < endCol; col++) {
                if (row >= 0 && row < this.map.height && col >= 0 && col < this.map.width) {
                    const tileId = this.map.tiles[row][col];
                    const x = col * this.scaledTileSize - this.camera.x;
                    const y = row * this.scaledTileSize - this.camera.y;
                    
                    this.drawTile(tileId, x, y);
                }
            }
        }
    }
    
    drawTile(tileId, x, y) {
        // Pokemon tiles are composed of 4 8x8 subtiles arranged as 2x2
        // We need to extract and draw each subtile separately
        const tilesPerRow = Math.floor(this.tilesetImage.width / this.tileSize);
        const tileCol = tileId % tilesPerRow;
        const tileRow = Math.floor(tileId / tilesPerRow);
        
        const srcBaseX = tileCol * this.tileSize;
        const srcBaseY = tileRow * this.tileSize;
        const subSize = this.scaledTileSize / 2;
        
        // Top-left subtile (0)
        this.ctx.drawImage(
            this.tilesetImage,
            srcBaseX, srcBaseY, 8, 8,
            x, y, subSize, subSize
        );
        
        // Top-right subtile (1)
        this.ctx.drawImage(
            this.tilesetImage,
            srcBaseX + 8, srcBaseY, 8, 8,
            x + subSize, y, subSize, subSize
        );
        
        // Bottom-left subtile (2)
        this.ctx.drawImage(
            this.tilesetImage,
            srcBaseX, srcBaseY + 8, 8, 8,
            x, y + subSize, subSize, subSize
        );
        
        // Bottom-right subtile (3)
        this.ctx.drawImage(
            this.tilesetImage,
            srcBaseX + 8, srcBaseY + 8, 8, 8,
            x + subSize, y + subSize, subSize, subSize
        );
    }
    
    renderGrid(startCol, endCol, startRow, endRow) {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        this.ctx.lineWidth = 1;
        
        for (let col = startCol; col <= endCol; col++) {
            const x = col * this.scaledTileSize - this.camera.x;
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }
        
        for (let row = startRow; row <= endRow; row++) {
            const y = row * this.scaledTileSize - this.camera.y;
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
            this.ctx.stroke();
        }
    }
    
    renderTokens(deltaTime) {
        // Sort tokens by Y for depth
        const sortedTokens = [...this.tokens].sort((a, b) => a.y - b.y);
        
        sortedTokens.forEach(token => {
            this.renderToken(token, deltaTime);
        });
    }
    
    renderToken(token, deltaTime) {
        const x = token.x * this.scaledTileSize - this.camera.x;
        // Position token 1 tile higher so they stand ON the tile, not IN it
        // Pokemon sprites are 32px tall (2 tiles), so we offset by 1 tile
        const y = (token.y - 1) * this.scaledTileSize - this.camera.y;
        const tokenHeight = this.scaledTileSize * 2; // 2 tiles tall
        
        // Don't render if off-screen
        if (x + this.scaledTileSize < 0 || x > this.canvas.width ||
            y + tokenHeight < 0 || y > this.canvas.height) {
            return;
        }
        
        if (token.sprite && token.sprite.complete) {
            // Pokemon sprites are 16x32 (2 tiles tall)
            // Sprite sheets have multiple frames horizontally
            const frameWidth = 16;
            const frameHeight = 32; // 2 tiles tall
            const frameX = 0; // First frame (standing)
            const frameY = 0;
            
            this.ctx.drawImage(
                token.sprite,
                frameX, frameY, frameWidth, frameHeight,
                x, y, this.scaledTileSize, tokenHeight
            );
        } else {
            // Draw placeholder circle with color
            const centerX = x + this.scaledTileSize / 2;
            const centerY = y + this.scaledTileSize / 2;
            const radius = this.scaledTileSize / 2 - 2;
            
            this.ctx.beginPath();
            this.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
            this.ctx.fillStyle = token.color || '#888';
            this.ctx.fill();
            
            // White border
            this.ctx.strokeStyle = '#fff';
            this.ctx.lineWidth = 2;
            this.ctx.stroke();
        }
        
        // Draw name label (above the token)
        if (token.name) {
            this.ctx.fillStyle = '#fff';
            this.ctx.font = 'bold 12px sans-serif';
            this.ctx.textAlign = 'center';
            this.ctx.shadowColor = 'rgba(0,0,0,0.8)';
            this.ctx.shadowBlur = 3;
            this.ctx.fillText(token.name, x + this.scaledTileSize / 2, y - 5);
            this.ctx.shadowBlur = 0;
        }
    }
    
    renderSelectionHighlight() {
        if (!this.selectedToken) return;
        
        const x = this.selectedToken.x * this.scaledTileSize - this.camera.x;
        const y = this.selectedToken.y * this.scaledTileSize - this.camera.y;
        
        this.ctx.strokeStyle = '#e94560';
        this.ctx.lineWidth = 3;
        this.ctx.setLineDash([5, 5]);
        this.ctx.strokeRect(x - 2, y - 2, this.scaledTileSize + 4, this.scaledTileSize + 4);
        this.ctx.setLineDash([]);
    }
    
    // Public API methods
    
    addToken(tokenData) {
        const token = {
            id: tokenData.id || Date.now().toString(),
            x: tokenData.x || 5,
            y: tokenData.y || 5,
            name: tokenData.name || 'Token',
            type: tokenData.type || 'npc',
            color: tokenData.color || '#888',
            sprite: null,
            direction: 'down',
            frame: 0
        };
        
        // Load sprite if provided
        if (tokenData.spriteUrl) {
            const img = new Image();
            img.onload = () => {
                token.sprite = img;
            };
            img.src = tokenData.spriteUrl;
        }
        
        this.tokens.push(token);
        return token;
    }
    
    removeToken(id) {
        this.tokens = this.tokens.filter(t => t.id !== id);
        if (this.selectedToken && this.selectedToken.id === id) {
            this.selectedToken = null;
        }
    }
    
    moveToken(id, x, y, duration = 300) {
        const token = this.tokens.find(t => t.id === id);
        if (!token) return;
        
        // Animate movement
        const startX = token.x;
        const startY = token.y;
        const startTime = Date.now();
        
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const ease = 1 - Math.pow(1 - progress, 3);
            
            token.x = startX + (x - startX) * ease;
            token.y = startY + (y - startY) * ease;
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        
        animate();
    }
    
    setMapData(tiles) {
        this.map.tiles = tiles;
        this.map.height = tiles.length;
        this.map.width = tiles[0]?.length || 0;
    }
    
    showContextMenu(x, y) {
        // This can be overridden or emit an event
        const event = new CustomEvent('tileengine:contextmenu', {
            detail: { x, y, worldX: x + this.camera.x, worldY: y + this.camera.y }
        });
        this.canvas.dispatchEvent(event);
    }
    
    worldToTile(worldX, worldY) {
        return {
            x: Math.floor((worldX + this.camera.x) / this.scaledTileSize),
            y: Math.floor((worldY + this.camera.y) / this.scaledTileSize)
        };
    }
    
    tileToWorld(tileX, tileY) {
        return {
            x: tileX * this.scaledTileSize - this.camera.x,
            y: tileY * this.scaledTileSize - this.camera.y
        };
    }
    
    destroy() {
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
        }
    }
}

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TileEngine;
}
