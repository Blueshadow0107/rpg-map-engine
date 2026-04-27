#!/usr/bin/env python3
"""Generate simple alternative tilesets for RPG Map Engine."""

from PIL import Image, ImageDraw
import os

TILESET_DIR = "static/assets/tilesets/primary"

def create_simple_tileset():
    """Create a simple colored tileset with basic terrain types."""
    # 128x256 = 8x16 tiles of 16x16 each
    img = Image.new('RGBA', (128, 256), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Define terrain colors
    terrains = [
        # Row 0: Grass variants
        [(34, 139, 34), (46, 125, 50), (60, 150, 60), (40, 130, 40)],
        # Row 1: Dirt/Sand variants  
        [(194, 178, 128), (166, 150, 100), (139, 125, 80), (160, 145, 95)],
        # Row 2: Water variants
        [(65, 105, 225), (50, 90, 200), (70, 130, 240), (55, 100, 210)],
        # Row 3: Stone/Pavement variants
        [(128, 128, 128), (150, 150, 150), (100, 100, 100), (120, 120, 120)],
        # Row 4: Wood variants
        [(139, 90, 43), (160, 110, 60), (120, 80, 40), (150, 100, 55)],
        # Row 5: Dark/Shadow variants
        [(60, 60, 70), (50, 50, 60), (70, 70, 80), (45, 45, 55)],
        # Row 6: Snow/Ice variants
        [(240, 248, 255), (230, 240, 250), (220, 230, 240), (235, 245, 255)],
        # Row 7: Special/Lava
        [(220, 50, 50), (200, 40, 40), (180, 30, 30), (160, 20, 20)],
        # Row 8-15: Mixed/Transition tiles
        [(100, 150, 100), (120, 100, 80), (80, 100, 150), (150, 120, 100)],
        [(90, 140, 90), (110, 90, 70), (70, 90, 140), (140, 110, 90)],
        [(80, 130, 80), (100, 80, 60), (60, 80, 130), (130, 100, 80)],
        [(70, 120, 70), (90, 70, 50), (50, 70, 120), (120, 90, 70)],
        [(100, 100, 100), (120, 120, 120), (140, 140, 140), (160, 160, 160)],
        [(90, 90, 90), (110, 110, 110), (130, 130, 130), (150, 150, 150)],
        [(80, 80, 80), (100, 100, 100), (120, 120, 120), (140, 140, 140)],
        [(70, 70, 70), (90, 90, 90), (110, 110, 110), (130, 130, 130)],
    ]
    
    tile_size = 16
    tiles_per_row = 8
    
    for row in range(16):
        for col in range(8):
            x = col * tile_size
            y = row * tile_size
            
            if row < len(terrains):
                base_color = terrains[row][col % 4]
            else:
                base_color = (100, 100, 100)
            
            # Draw base tile
            draw.rectangle([x, y, x + tile_size - 1, y + tile_size - 1], fill=base_color)
            
            # Add some texture/noise
            for _ in range(8):
                noise_x = x + (hash(f"{row}_{col}_{_}") % tile_size)
                noise_y = y + (hash(f"{col}_{row}_{_}") % tile_size)
                noise_color = tuple(max(0, min(255, c + (hash(f"noise_{_}") % 40) - 20)) for c in base_color)
                if 0 <= noise_x < x + tile_size and 0 <= noise_y < y + tile_size:
                    draw.point((noise_x, noise_y), fill=noise_color)
            
            # Add border
            draw.rectangle([x, y, x + tile_size - 1, y + tile_size - 1], outline=(0, 0, 0, 30))
    
    return img

def create_geometric_tileset():
    """Create a geometric tileset with patterns."""
    img = Image.new('RGBA', (128, 256), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    tile_size = 16
    tiles_per_row = 8
    
    patterns = [
        # Checkerboard
        lambda d, x, y, c1, c2: draw_checkerboard(d, x, y, c1, c2),
        # Diagonal stripes
        lambda d, x, y, c1, c2: draw_stripes(d, x, y, c1, c2, True),
        # Horizontal stripes
        lambda d, x, y, c1, c2: draw_stripes(d, x, y, c1, c2, False),
        # Dots
        lambda d, x, y, c1, c2: draw_dots(d, x, y, c1, c2),
        # Cross
        lambda d, x, y, c1, c2: draw_cross(d, x, y, c1, c2),
        # Circle
        lambda d, x, y, c1, c2: draw_circle(d, x, y, c1, c2),
        # Diamond
        lambda d, x, y, c1, c2: draw_diamond(d, x, y, c1, c2),
        # Grid
        lambda d, x, y, c1, c2: draw_grid(d, x, y, c1, c2),
    ]
    
    color_pairs = [
        ((100, 150, 100), (50, 100, 50)),      # Green
        ((150, 120, 100), (100, 80, 60)),      # Brown
        ((100, 100, 150), (60, 60, 100)),      # Blue
        ((150, 150, 150), (100, 100, 100)),    # Gray
        ((200, 180, 150), (150, 130, 100)),    # Tan
        ((180, 100, 100), (130, 60, 60)),      # Red
        ((180, 180, 100), (130, 130, 60)),     # Yellow
        ((150, 100, 150), (100, 60, 100)),     # Purple
    ]
    
    for row in range(16):
        for col in range(8):
            x = col * tile_size
            y = row * tile_size
            
            pattern_idx = row % len(patterns)
            color_idx = col % len(color_pairs)
            
            c1, c2 = color_pairs[color_idx]
            
            # Draw pattern
            draw.rectangle([x, y, x + tile_size - 1, y + tile_size - 1], fill=c1)
            patterns[pattern_idx](draw, x, y, c2, c1)
    
    return img

def draw_checkerboard(draw, x, y, c1, c2):
    size = 8
    for i in range(2):
        for j in range(2):
            if (i + j) % 2 == 0:
                draw.rectangle([x + i*size, y + j*size, x + (i+1)*size - 1, y + (j+1)*size - 1], fill=c1)

def draw_stripes(draw, x, y, c1, c2, diagonal):
    if diagonal:
        for i in range(0, 16, 4):
            draw.polygon([(x+i, y), (x+i+2, y), (x, y+i+2), (x, y+i)], fill=c1)
            draw.polygon([(x+i+16, y), (x+i+18, y), (x+16, y+i+2), (x+16, y+i)], fill=c1)
    else:
        for i in range(0, 16, 4):
            draw.rectangle([x, y+i, x+15, y+i+1], fill=c1)

def draw_dots(draw, x, y, c1, c2):
    draw.ellipse([x+4, y+4, x+11, y+11], fill=c1)

def draw_cross(draw, x, y, c1, c2):
    draw.rectangle([x+6, y, x+9, y+15], fill=c1)
    draw.rectangle([x, y+6, x+15, y+9], fill=c1)

def draw_circle(draw, x, y, c1, c2):
    draw.ellipse([x+2, y+2, x+13, y+13], outline=c1, width=2)

def draw_diamond(draw, x, y, c1, c2):
    draw.polygon([(x+8, y), (x+16, y+8), (x+8, y+16), (x, y+8)], outline=c1)

def draw_grid(draw, x, y, c1, c2):
    draw.rectangle([x+5, y, x+6, y+15], fill=c1)
    draw.rectangle([x+11, y, x+12, y+15], fill=c1)
    draw.rectangle([x, y+5, x+15, y+6], fill=c1)
    draw.rectangle([x, y+11, x+15, y+12], fill=c1)

def main():
    os.makedirs(f"{TILESET_DIR}/simple", exist_ok=True)
    os.makedirs(f"{TILESET_DIR}/geometric", exist_ok=True)
    
    # Create simple tileset
    simple = create_simple_tileset()
    simple.save(f"{TILESET_DIR}/simple/tiles.png")
    print(f"Created: {TILESET_DIR}/simple/tiles.png")
    
    # Create geometric tileset
    geometric = create_geometric_tileset()
    geometric.save(f"{TILESET_DIR}/geometric/tiles.png")
    print(f"Created: {TILESET_DIR}/geometric/tiles.png")
    
    print("\nTilesets created successfully!")
    print("Available tilesets:")
    print("  - general (Pokemon-style)")
    print("  - simple (Colored terrain)")
    print("  - geometric (Patterns)")

if __name__ == "__main__":
    main()
