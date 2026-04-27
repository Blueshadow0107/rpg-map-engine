#!/usr/bin/env python3
"""Generate more alternative tilesets for RPG Map Engine."""

from PIL import Image, ImageDraw
import os
import math

TILESET_DIR = "static/assets/tilesets/primary"

def create_dungeon_tileset():
    """Dark fantasy dungeon with stone walls, floors, doors."""
    img = Image.new('RGBA', (128, 256), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    tile_size = 16
    
    # Row 0-1: Stone floors (various wear patterns)
    for col in range(8):
        x = col * tile_size
        for row in range(2):
            y = row * tile_size
            base = (60, 58, 65) if row == 0 else (50, 48, 55)
            draw.rectangle([x, y, x+15, y+15], fill=base)
            # Add cracks and wear
            for _ in range(3 + col % 3):
                cx = x + (hash(f"crack_{col}_{row}_{_}") % 12) + 2
                cy = y + (hash(f"crack_{row}_{col}_{_}") % 12) + 2
                draw.line([(cx, cy), (cx+1, cy+2)], fill=(40, 38, 45), width=1)
    
    # Row 2-3: Stone walls
    for col in range(8):
        x = col * tile_size
        for row in range(2, 4):
            y = row * tile_size
            # Bricks pattern
            base = (45, 43, 50)
            draw.rectangle([x, y, x+15, y+15], fill=base)
            # Mortar lines
            draw.line([(x, y+7), (x+15, y+7)], fill=(35, 33, 40), width=1)
            draw.line([(x+7, y), (x+7, y+7)], fill=(35, 33, 40), width=1)
            draw.line([(x+3, y+8), (x+3, y+15)], fill=(35, 33, 40), width=1)
            draw.line([(x+11, y+8), (x+11, y+15)], fill=(35, 33, 40), width=1)
    
    # Row 4: Doors and archways
    for col in range(8):
        x = col * tile_size
        y = 4 * tile_size
        if col < 4:
            # Wooden door
            draw.rectangle([x, y, x+15, y+15], fill=(80, 50, 30))
            draw.line([(x+7, y), (x+7, y+15)], fill=(60, 35, 20), width=1)  # Door split
            draw.ellipse([x+5, y+6, x+7, y+9], fill=(200, 180, 100))  # Handle
        else:
            # Iron bars / gate
            draw.rectangle([x, y, x+15, y+15], fill=(30, 30, 35))
            for i in range(0, 16, 4):
                draw.line([(x+i, y), (x+i, y+15)], fill=(100, 100, 110), width=2)
    
    # Row 5: Traps and hazards
    for col in range(8):
        x = col * tile_size
        y = 5 * tile_size
        if col % 2 == 0:
            # Spike trap
            draw.rectangle([x, y, x+15, y+15], fill=(40, 40, 45))
            # Spikes
            draw.polygon([(x+4, y+12), (x+6, y+4), (x+8, y+12)], fill=(150, 150, 160))
            draw.polygon([(x+9, y+12), (x+11, y+3), (x+13, y+12)], fill=(150, 150, 160))
        else:
            # Pressure plate
            draw.rectangle([x, y, x+15, y+15], fill=(55, 53, 60))
            draw.rectangle([x+3, y+3, x+12, y+12], outline=(100, 95, 110), width=1)
    
    # Row 6-7: Water and lava
    for col in range(8):
        for row in range(6, 8):
            x = col * tile_size
            y = row * tile_size
            if row == 6:
                # Water
                base = (30, 60, 90)
                draw.rectangle([x, y, x+15, y+15], fill=base)
                # Ripples
                draw.arc([x+2, y+4, x+10, y+12], 0, 180, fill=(50, 90, 130), width=1)
            else:
                # Lava
                base = (180, 60, 20)
                draw.rectangle([x, y, x+15, y+15], fill=base)
                # Glow spots
                draw.ellipse([x+4, y+4, x+8, y+8], fill=(220, 100, 40))
    
    # Row 8-11: Decorative elements
    for col in range(8):
        for row in range(8, 12):
            x = col * tile_size
            y = row * tile_size
            if row == 8:
                # Torch holders on wall
                draw.rectangle([x, y, x+15, y+15], fill=(45, 43, 50))
                draw.rectangle([x+6, y+10, x+10, y+14], fill=(80, 50, 30))  # Bracket
            elif row == 9:
                # Chest
                draw.rectangle([x, y, x+15, y+15], fill=(60, 40, 25))
                draw.line([(x, y+5), (x+15, y+5)], fill=(100, 80, 50), width=1)
                draw.ellipse([x+6, y+6, x+10, y+10], fill=(200, 180, 50))  # Lock
            elif row == 10:
                # Stairs down
                for i in range(4):
                    draw.rectangle([x, y+i*4, x+15, y+i*4+3], fill=(50+i*3, 48+i*3, 55+i*3))
            else:
                # Pillar / column
                draw.rectangle([x, y, x+15, y+15], fill=(40, 38, 45))
                draw.rectangle([x+4, y, x+12, y+15], fill=(70, 68, 75))
    
    # Row 12-15: More variations
    for col in range(8):
        for row in range(12, 16):
            x = col * tile_size
            y = row * tile_size
            draw.rectangle([x, y, x+15, y+15], fill=(50, 48, 55))
            # Add random decorative elements
            if (col + row) % 3 == 0:
                draw.rectangle([x+4, y+4, x+12, y+12], outline=(80, 78, 85), width=1)
    
    return img

def create_scifi_tileset():
    """Sci-fi space station with metal panels and tech."""
    img = Image.new('RGBA', (128, 256), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    tile_size = 16
    
    # Row 0-1: Metal floor panels
    for col in range(8):
        for row in range(2):
            x = col * tile_size
            y = row * tile_size
            shade = 60 + (col % 3) * 10
            base = (shade, shade, shade + 5)
            draw.rectangle([x, y, x+15, y+15], fill=base)
            # Panel lines
            draw.rectangle([x+2, y+2, x+13, y+13], outline=(shade-20, shade-20, shade-15), width=1)
            # Rivets
            draw.ellipse([x+3, y+3, x+5, y+5], fill=(shade+30, shade+30, shade+35))
            draw.ellipse([x+11, y+11, x+13, y+13], fill=(shade+30, shade+30, shade+35))
    
    # Row 2-3: Walls with panels
    for col in range(8):
        for row in range(2, 4):
            x = col * tile_size
            y = row * tile_size
            base = (50, 55, 65)
            draw.rectangle([x, y, x+15, y+15], fill=base)
            # Horizontal panel lines
            draw.line([(x, y+5), (x+15, y+5)], fill=(70, 75, 85), width=1)
            draw.line([(x, y+10), (x+15, y+10)], fill=(70, 75, 85), width=1)
            # Vent or panel
            if col % 2 == 0:
                draw.rectangle([x+3, y+6, x+6, y+9], fill=(30, 35, 40))
                for i in range(3):
                    draw.line([(x+3, y+7+i), (x+6, y+7+i)], fill=(50, 55, 60), width=1)
    
    # Row 4: Doors and airlocks
    for col in range(8):
        x = col * tile_size
        y = 4 * tile_size
        if col < 4:
            # Airlock door
            draw.rectangle([x, y, x+15, y+15], fill=(70, 75, 85))
            draw.line([(x+7, y), (x+7, y+15)], fill=(200, 200, 210), width=2)  # Center seam
            draw.rectangle([x+5, y+6, x+11, y+10], fill=(0, 200, 255))  # Access panel
        else:
            # Blast door
            draw.rectangle([x, y, x+15, y+15], fill=(40, 45, 55))
            draw.line([(x, y+4), (x+15, y+4)], fill=(150, 150, 160), width=2)
            draw.line([(x, y+12), (x+15, y+12)], fill=(150, 150, 160), width=2)
    
    # Row 5: Computer terminals and consoles
    for col in range(8):
        x = col * tile_size
        y = 5 * tile_size
        draw.rectangle([x, y, x+15, y+15], fill=(55, 60, 70))
        if col % 2 == 0:
            # Terminal
            draw.rectangle([x+2, y+2, x+14, y+10], fill=(20, 25, 30))
            draw.rectangle([x+3, y+3, x+13, y+9], fill=(0, 255, 150))  # Screen glow
        else:
            # Control panel
            for i in range(3):
                for j in range(2):
                    color = (255, 50, 50) if (i+j)%2==0 else (50, 255, 50)
                    draw.ellipse([x+3+i*4, y+4+j*5, x+6+i*4, y+7+j*5], fill=color)
    
    # Row 6-7: Energy and hazards
    for col in range(8):
        for row in range(6, 8):
            x = col * tile_size
            y = row * tile_size
            if row == 6:
                # Energy floor
                draw.rectangle([x, y, x+15, y+15], fill=(20, 25, 35))
                draw.line([(x, y+8), (x+15, y+8)], fill=(0, 200, 255), width=2)
            else:
                # Warning stripes
                draw.rectangle([x, y, x+15, y+15], fill=(50, 50, 55))
                draw.polygon([(x, y), (x+8, y), (x, y+8)], fill=(255, 200, 0))
                draw.polygon([(x+8, y+16), (x+16, y+16), (x+16, y+8)], fill=(255, 200, 0))
    
    # Row 8-11: Various tech
    for col in range(8):
        for row in range(8, 12):
            x = col * tile_size
            y = row * tile_size
            draw.rectangle([x, y, x+15, y+15], fill=(55, 60, 70))
            if row == 8:
                # Pipe/vent
                draw.rectangle([x+4, y, x+12, y+15], fill=(80, 85, 95))
                draw.line([(x+4, y+4), (x+12, y+4)], fill=(100, 105, 115), width=1)
                draw.line([(x+4, y+11), (x+12, y+11)], fill=(100, 105, 115), width=1)
            elif row == 9:
                # Grate
                for i in range(0, 16, 4):
                    draw.line([(x+i, y), (x+i, y+15)], fill=(70, 75, 85), width=2)
            elif row == 10:
                # Light panel
                draw.rectangle([x+2, y+2, x+14, y+14], fill=(200, 220, 255))
                draw.rectangle([x+4, y+4, x+12, y+12], fill=(255, 255, 255))
            else:
                # Storage crate
                draw.rectangle([x+2, y+2, x+14, y+14], fill=(90, 65, 40))
                draw.line([(x+2, y+8), (x+14, y+8)], fill=(110, 85, 60), width=1)
    
    return img

def create_nature_tileset():
    """Nature wilderness with trees, grass, rocks, water."""
    img = Image.new('RGBA', (128, 256), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    tile_size = 16
    
    # Row 0-1: Grass variations
    grass_colors = [(60, 120, 60), (70, 140, 70), (50, 110, 50), (80, 150, 80)]
    for col in range(8):
        for row in range(2):
            x = col * tile_size
            y = row * tile_size
            base = grass_colors[col % 4]
            draw.rectangle([x, y, x+15, y+15], fill=base)
            # Grass blades
            for _ in range(5):
                gx = x + (hash(f"grass_{col}_{row}_{_}") % 14) + 1
                gy = y + (hash(f"grass_{row}_{col}_{_}") % 14) + 1
                draw.line([(gx, gy), (gx, gy-2)], fill=(base[0]+20, base[1]+20, base[2]+10), width=1)
    
    # Row 2-3: Dirt and paths
    dirt_colors = [(140, 110, 80), (150, 120, 90), (130, 100, 70), (160, 130, 100)]
    for col in range(8):
        for row in range(2, 4):
            x = col * tile_size
            y = row * tile_size
            base = dirt_colors[col % 4]
            draw.rectangle([x, y, x+15, y+15], fill=base)
            # Pebbles
            for _ in range(3):
                px = x + (hash(f"pebble_{col}_{row}_{_}") % 12) + 2
                py = y + (hash(f"pebble_{row}_{col}_{_}") % 12) + 2
                draw.ellipse([px, py, px+2, py+2], fill=(base[0]-20, base[1]-20, base[2]-20))
    
    # Row 4: Water
    for col in range(8):
        x = col * tile_size
        y = 4 * tile_size
        base = (40, 80, 140)
        draw.rectangle([x, y, x+15, y+15], fill=base)
        # Waves
        for i in range(3):
            wave_y = y + 3 + i * 5
            draw.arc([x+1, wave_y-2, x+14, wave_y+2], 0, 180, fill=(60, 110, 170), width=1)
    
    # Row 5: Trees
    for col in range(8):
        x = col * tile_size
        y = 5 * tile_size
        # Trunk
        draw.rectangle([x+6, y+10, x+10, y+15], fill=(101, 67, 33))
        # Leaves
        leaf_colors = [(34, 85, 51), (46, 125, 50), (40, 100, 45), (50, 130, 60)]
        color = leaf_colors[col % 4]
        draw.ellipse([x, y, x+16, y+12], fill=color)
        draw.ellipse([x+2, y-2, x+14, y+8], fill=(color[0]+15, color[1]+15, color[2]+10))
    
    # Row 6: Rocks and boulders
    for col in range(8):
        x = col * tile_size
        y = 6 * tile_size
        draw.rectangle([x, y, x+15, y+15], fill=(60, 120, 60))  # Grass background
        rock_colors = [(120, 120, 125), (140, 140, 145), (100, 100, 105), (160, 160, 165)]
        color = rock_colors[col % 4]
        # Rock shape
        draw.ellipse([x+2, y+4, x+14, y+14], fill=color)
        draw.ellipse([x+4, y+2, x+12, y+10], fill=(color[0]+20, color[1]+20, color[2]+20))
    
    # Row 7: Flowers and bushes
    for col in range(8):
        x = col * tile_size
        y = 7 * tile_size
        draw.rectangle([x, y, x+15, y+15], fill=(60, 130, 60))  # Grass
        if col < 4:
            # Bush
            draw.ellipse([x+2, y+6, x+14, y+14], fill=(40, 100, 40))
            draw.ellipse([x+4, y+2, x+12, y+10], fill=(50, 130, 50))
        else:
            # Flowers
            flower_colors = [(255, 100, 100), (255, 200, 50), (200, 100, 255), (100, 200, 255)]
            color = flower_colors[col % 4]
            draw.line([(x+8, y+12), (x+8, y+6)], fill=(60, 100, 40), width=2)  # Stem
            draw.ellipse([x+5, y+3, x+11, y+9], fill=color)  # Flower
            draw.ellipse([x+7, y+5, x+9, y+7], fill=(255, 255, 200))  # Center
    
    # Row 8: Cliff/mountain
    for col in range(8):
        x = col * tile_size
        y = 8 * tile_size
        base = (100, 95, 90)
        draw.rectangle([x, y, x+15, y+15], fill=base)
        # Rock texture
        for i in range(4):
            rx = x + i * 4
            ry = y + (i % 2) * 4
            draw.rectangle([rx, ry, rx+3, ry+3], fill=(base[0]+15, base[1]+10, base[2]+5))
    
    # Row 9: Sand/beach
    for col in range(8):
        x = col * tile_size
        y = 9 * tile_size
        base = (220, 200, 160)
        draw.rectangle([x, y, x+15, y+15], fill=base)
        # Sand texture
        for _ in range(4):
            sx = x + (hash(f"sand_{col}_{_}") % 14) + 1
            sy = y + (hash(f"sand_{_}_{col}") % 14) + 1
            draw.point((sx, sy), fill=(base[0]-15, base[1]-15, base[2]-10))
    
    # Row 10-11: Snow and ice
    for col in range(8):
        for row in range(10, 12):
            x = col * tile_size
            y = row * tile_size
            base = (235, 245, 255) if row == 10 else (200, 230, 255)
            draw.rectangle([x, y, x+15, y+15], fill=base)
            # Ice crystals/snow
            for _ in range(3):
                cx = x + (hash(f"ice_{col}_{row}_{_}") % 12) + 2
                cy = y + (hash(f"ice_{row}_{col}_{_}") % 12) + 2
                if row == 10:
                    draw.ellipse([cx, cy, cx+2, cy+2], fill=(255, 255, 255))
                else:
                    draw.line([(cx, cy), (cx+3, cy+3)], fill=(180, 210, 240), width=1)
    
    # Row 12-13: Swamp
    for col in range(8):
        for row in range(12, 14):
            x = col * tile_size
            y = row * tile_size
            base = (60, 80, 50) if row == 12 else (50, 70, 45)
            draw.rectangle([x, y, x+15, y+15], fill=base)
            # Murky water patches
            if col % 2 == 0:
                draw.ellipse([x+3, y+3, x+13, y+13], fill=(80, 100, 70))
    
    # Row 14-15: Cave/mountain interior
    for col in range(8):
        for row in range(14, 16):
            x = col * tile_size
            y = row * tile_size
            base = (45, 42, 48)
            draw.rectangle([x, y, x+15, y+15], fill=base)
            # Crystals or rocks
            if col % 3 == 0:
                draw.polygon([(x+8, y+2), (x+12, y+10), (x+8, y+14), (x+4, y+10)], fill=(150, 100, 200))
    
    return img

def create_interior_tileset():
    """Cozy interior with wood floors, carpets, furniture."""
    img = Image.new('RGBA', (128, 256), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    tile_size = 16
    
    # Row 0-1: Wood floor (various tones)
    wood_colors = [(139, 90, 43), (160, 110, 60), (120, 80, 40), (180, 130, 70)]
    for col in range(8):
        for row in range(2):
            x = col * tile_size
            y = row * tile_size
            base = wood_colors[col % 4]
            draw.rectangle([x, y, x+15, y+15], fill=base)
            # Plank lines
            draw.line([(x, y+15), (x+15, y+15)], fill=(base[0]-20, base[1]-15, base[2]-10), width=1)
            # Wood grain
            for _ in range(2):
                gx = x + (hash(f"grain_{col}_{row}_{_}") % 12) + 2
                draw.line([(gx, y+2), (gx, y+13)], fill=(base[0]+10, base[1]+10, base[2]+5), width=1)
    
    # Row 2-3: Stone/tile floor
    for col in range(8):
        for row in range(2, 4):
            x = col * tile_size
            y = row * tile_size
            shade = 140 + (col % 3) * 15
            base = (shade, shade, shade + 5)
            draw.rectangle([x, y, x+15, y+15], fill=base)
            # Tile grout
            draw.rectangle([x+1, y+1, x+14, y+14], outline=(base[0]-30, base[1]-30, base[2]-25), width=1)
    
    # Row 4: Carpets and rugs
    carpet_colors = [(180, 60, 60), (60, 100, 180), (180, 160, 60), (100, 60, 140)]
    for col in range(8):
        x = col * tile_size
        y = 4 * tile_size
        base = (80, 70, 65)  # Floor
        draw.rectangle([x, y, x+15, y+15], fill=base)
        # Rug
        color = carpet_colors[col % 4]
        draw.rectangle([x+2, y+2, x+13, y+13], fill=color)
        # Pattern
        draw.rectangle([x+4, y+4, x+11, y+11], outline=(color[0]+30, color[1]+30, color[2]+30), width=1)
    
    # Row 5: Walls
    for col in range(8):
        x = col * tile_size
        y = 5 * tile_size
        if col < 4:
            # Wood panel wall
            base = (120, 80, 50)
            draw.rectangle([x, y, x+15, y+15], fill=base)
            draw.line([(x+5, y), (x+5, y+15)], fill=(base[0]-15, base[1]-10, base[2]-5), width=1)
            draw.line([(x+10, y), (x+10, y+15)], fill=(base[0]-15, base[1]-10, base[2]-5), width=1)
        else:
            # Plaster wall
            base = (220, 215, 200)
            draw.rectangle([x, y, x+15, y+15], fill=base)
            # Baseboard
            draw.rectangle([x, y+12, x+15, y+15], fill=(80, 60, 40))
    
    # Row 6: Furniture - tables and chairs
    for col in range(8):
        x = col * tile_size
        y = 6 * tile_size
        draw.rectangle([x, y, x+15, y+15], fill=(139, 90, 43))  # Floor
        if col < 4:
            # Table
            draw.rectangle([x+2, y+8, x+14, y+14], fill=(160, 110, 60))  # Top
            draw.rectangle([x+4, y+14, x+6, y+16], fill=(120, 80, 40))  # Leg
            draw.rectangle([x+10, y+14, x+12, y+16], fill=(120, 80, 40))  # Leg
        else:
            # Chair
            draw.rectangle([x+4, y+10, x+12, y+14], fill=(140, 95, 50))  # Seat
            draw.rectangle([x+4, y+4, x+6, y+14], fill=(120, 80, 40))  # Back
    
    # Row 7: Beds and storage
    for col in range(8):
        x = col * tile_size
        y = 7 * tile_size
        draw.rectangle([x, y, x+15, y+15], fill=(139, 90, 43))  # Floor
        if col < 4:
            # Bed
            draw.rectangle([x+2, y+6, x+14, y+14], fill=(180, 60, 60))  # Mattress/blanket
            draw.rectangle([x+2, y+2, x+8, y+6], fill=(240, 240, 220))  # Pillow
        else:
            # Chest/dresser
            draw.rectangle([x+3, y+4, x+13, y+14], fill=(150, 100, 50))
            draw.line([(x+3, y+9), (x+13, y+9)], fill=(120, 80, 40), width=1)  # Drawer split
            draw.ellipse([x+6, y+6, x+8, y+8], fill=(200, 180, 100))  # Handle
            draw.ellipse([x+6, y+11, x+8, y+13], fill=(200, 180, 100))  # Handle
    
    # Row 8: Decorations
    for col in range(8):
        x = col * tile_size
        y = 8 * tile_size
        if col < 4:
            # Painting on wall
            draw.rectangle([x, y, x+15, y+15], fill=(220, 215, 200))  # Wall
            draw.rectangle([x+4, y+3, x+12, y+11], fill=(180, 160, 100))  # Frame
            draw.rectangle([x+5, y+4, x+11, y+10], fill=(100, 150, 200))  # Picture
        else:
            # Window
            draw.rectangle([x, y, x+15, y+15], fill=(220, 215, 200))  # Wall
            draw.rectangle([x+2, y+2, x+14, y+14], fill=(150, 200, 255))  # Glass
            draw.line([(x+8, y+2), (x+8, y+14)], fill=(100, 80, 60), width=2)  # Frame
            draw.line([(x+2, y+8), (x+14, y+8)], fill=(100, 80, 60), width=2)
    
    # Row 9: Kitchen
    for col in range(8):
        x = col * tile_size
        y = 9 * tile_size
        draw.rectangle([x, y, x+15, y+15], fill=(200, 200, 195))  # Tile floor
        if col < 3:
            # Counter
            draw.rectangle([x+2, y+8, x+14, y+14], fill=(180, 180, 185))  # Countertop
            draw.rectangle([x+2, y+2, x+14, y+8], fill=(100, 80, 60))  # Cabinet
        elif col < 6:
            # Stove
            draw.rectangle([x+2, y+2, x+14, y+14], fill=(60, 60, 65))
            draw.ellipse([x+5, y+4, x+9, y+8], fill=(50, 50, 55))  # Burner
            draw.ellipse([x+9, y+4, x+13, y+8], fill=(50, 50, 55))  # Burner
        else:
            # Sink
            draw.rectangle([x+2, y+8, x+14, y+14], fill=(200, 220, 230))  # Basin
            draw.rectangle([x+6, y+2, x+10, y+6], fill=(150, 150, 160))  # Faucet
    
    # Row 10-11: Bookshelves and library
    for col in range(8):
        for row in range(10, 12):
            x = col * tile_size
            y = row * tile_size
            draw.rectangle([x, y, x+15, y+15], fill=(139, 90, 43))  # Wood floor
            # Bookshelf
            draw.rectangle([x+1, y, x+15, y+14], fill=(120, 80, 45))
            # Books
            book_colors = [(180, 60, 60), (60, 100, 180), (180, 160, 60), (100, 60, 140)]
            for i in range(3):
                color = book_colors[(col + i) % 4]
                bx = x + 2 + i * 4
                draw.rectangle([bx, y+2, bx+3, y+12], fill=color)
    
    # Row 12-13: Fireplace and warmth
    for col in range(8):
        for row in range(12, 14):
            x = col * tile_size
            y = row * tile_size
            if col < 4:
                # Fireplace
                draw.rectangle([x, y, x+15, y+15], fill=(150, 140, 130))  # Stone
                draw.rectangle([x+3, y+3, x+13, y+13], fill=(40, 35, 30))  # Interior
                draw.ellipse([x+5, y+8, x+11, y+14], fill=(220, 100, 30))  # Fire
            else:
                # Warm rug
                draw.rectangle([x, y, x+15, y+15], fill=(160, 80, 60))
                draw.line([(x+8, y), (x+8, y+15)], fill=(140, 60, 40), width=1)
                draw.line([(x, y+8), (x+15, y+8)], fill=(140, 60, 40), width=1)
    
    # Row 14-15: Stairs and doors
    for col in range(8):
        for row in range(14, 16):
            x = col * tile_size
            y = row * tile_size
            if row == 14:
                # Stairs
                for i in range(4):
                    shade = 100 + i * 10
                    draw.rectangle([x, y+i*4, x+15, y+i*4+3], fill=(shade, shade-10, shade-30))
            else:
                if col < 4:
                    # Door
                    draw.rectangle([x, y, x+15, y+15], fill=(220, 215, 200))  # Wall
                    draw.rectangle([x+2, y, x+13, y+14], fill=(140, 95, 55))  # Door
                    draw.ellipse([x+9, y+6, x+11, y+9], fill=(200, 180, 100))  # Handle
                else:
                    # Archway
                    draw.rectangle([x, y, x+15, y+15], fill=(180, 170, 160))  # Stone
                    draw.rectangle([x+4, y+4, x+11, y+15], fill=(60, 50, 45))  # Opening
    
    return img

def main():
    os.makedirs(f"{TILESET_DIR}/dungeon", exist_ok=True)
    os.makedirs(f"{TILESET_DIR}/scifi", exist_ok=True)
    os.makedirs(f"{TILESET_DIR}/nature", exist_ok=True)
    os.makedirs(f"{TILESET_DIR}/interior", exist_ok=True)
    
    # Create dungeon tileset
    dungeon = create_dungeon_tileset()
    dungeon.save(f"{TILESET_DIR}/dungeon/tiles.png")
    print(f"Created: {TILESET_DIR}/dungeon/tiles.png")
    
    # Create sci-fi tileset
    scifi = create_scifi_tileset()
    scifi.save(f"{TILESET_DIR}/scifi/tiles.png")
    print(f"Created: {TILESET_DIR}/scifi/tiles.png")
    
    # Create nature tileset
    nature = create_nature_tileset()
    nature.save(f"{TILESET_DIR}/nature/tiles.png")
    print(f"Created: {TILESET_DIR}/nature/tiles.png")
    
    # Create interior tileset
    interior = create_interior_tileset()
    interior.save(f"{TILESET_DIR}/interior/tiles.png")
    print(f"Created: {TILESET_DIR}/interior/tiles.png")
    
    print("\nAdditional tilesets created!")
    print("Available tilesets:")
    print("  - general (Pokemon-style)")
    print("  - simple (Colored terrain)")
    print("  - geometric (Patterns)")
    print("  - 🆕 dungeon (Dark fantasy)")
    print("  - 🆕 scifi (Space station)")
    print("  - 🆕 nature (Wilderness)")
    print("  - 🆕 interior (Cozy rooms)")

if __name__ == "__main__":
    main()
