#!/usr/bin/env python3
"""Generate comprehensive tilesets with minimal overlap for full RPG coverage."""

from PIL import Image, ImageDraw
import os
import random

TILESET_DIR = "static/assets/tilesets/primary"
random.seed(42)  # Reproducible

def create_dungeon_comprehensive():
    """Complete dungeon: floors, walls, doors, traps, water, lava, decorations."""
    img = Image.new('RGBA', (128, 256), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    tile_size = 16
    
    def draw_stone_floor(x, y, variant=0):
        shades = [(75, 73, 78), (85, 83, 88), (65, 63, 68), (95, 93, 98)]
        base = shades[variant % 4]
        draw.rectangle([x, y, x+15, y+15], fill=base)
        # Cracks and texture
        for _ in range(5):
            cx = x + random.randint(2, 13)
            cy = y + random.randint(2, 13)
            draw.line([(cx, cy), (cx+random.randint(-2,2), cy+random.randint(-2,2))], 
                     fill=(base[0]-15, base[1]-15, base[2]-15), width=1)
    
    def draw_brick_wall(x, y, variant=0):
        base = (55, 53, 60)
        draw.rectangle([x, y, x+15, y+15], fill=base)
        # Bricks
        brick_color = (base[0]+10, base[1]+10, base[2]+10)
        draw.rectangle([x+1, y+1, x+6, y+6], fill=brick_color)
        draw.rectangle([x+8, y+1, x+14, y+6], fill=brick_color)
        draw.rectangle([x+1, y+8, x+6, y+14], fill=brick_color)
        draw.rectangle([x+8, y+8, x+14, y+14], fill=brick_color)
        # Mortar
        draw.line([(x+7, y), (x+7, y+15)], fill=(base[0]-10, base[1]-10, base[2]-10), width=1)
        draw.line([(x, y+7), (x+15, y+7)], fill=(base[0]-10, base[1]-10, base[2]-10), width=1)
    
    def draw_door(x, y, locked=False):
        draw.rectangle([x, y, x+15, y+15], fill=(80, 78, 85))  # Frame
        draw.rectangle([x+2, y+2, x+13, y+14], fill=(101, 67, 33))  # Door
        # Planks
        draw.line([(x+5, y+2), (x+5, y+14)], fill=(81, 47, 13), width=1)
        draw.line([(x+9, y+2), (x+9, y+14)], fill=(81, 47, 13), width=1)
        # Handle
        color = (200, 50, 50) if locked else (200, 180, 100)
        draw.ellipse([x+10, y+6, x+12, y+9], fill=color)
    
    def draw_water(x, y, variant=0):
        blues = [(40, 70, 120), (35, 65, 115), (45, 75, 125), (30, 60, 110)]
        base = blues[variant % 4]
        draw.rectangle([x, y, x+15, y+15], fill=base)
        # Ripples
        draw.arc([x+2, y+4, x+14, y+12], 0, 180, fill=(base[0]+20, base[1]+20, base[2]+20), width=1)
    
    def draw_lava(x, y):
        draw.rectangle([x, y, x+15, y+15], fill=(180, 60, 20))
        draw.ellipse([x+3, y+6, x+7, y+10], fill=(220, 100, 40))  # Glow
        draw.ellipse([x+8, y+3, x+12, y+7], fill=(240, 120, 50))
    
    def draw_spike_trap(x, y):
        draw.rectangle([x, y, x+15, y+15], fill=(60, 58, 65))
        # Spikes
        draw.polygon([(x+4, y+12), (x+6, y+4), (x+8, y+12)], fill=(150, 150, 160))
        draw.polygon([(x+9, y+12), (x+11, y+3), (x+13, y+12)], fill=(150, 150, 160))
    
    def draw_chest(x, y, variant=0):
        draw.rectangle([x, y, x+15, y+15], fill=(60, 58, 65))  # Floor
        colors = [(140, 100, 50), (120, 80, 40), (160, 120, 60)]
        c = colors[variant % 3]
        draw.rectangle([x+3, y+5, x+13, y+12], fill=c)  # Chest
        draw.line([(x+3, y+8), (x+13, y+8)], fill=(c[0]-20, c[1]-20, c[2]-20), width=1)
        draw.ellipse([x+7, y+6, x+9, y+8], fill=(200, 180, 50))  # Lock
    
    def draw_torch(x, y):
        draw.rectangle([x, y, x+15, y+15], fill=(75, 73, 78))  # Wall
        draw.rectangle([x+6, y+10, x+10, y+14], fill=(80, 50, 30))  # Bracket
        draw.ellipse([x+7, y+5, x+9, y+10], fill=(255, 150, 50))  # Flame
    
    def draw_stairs(x, y, down=True):
        for i in range(4):
            shade = 70 + i * 8
            draw.rectangle([x, y+i*4, x+15, y+i*4+3], fill=(shade, shade-5, shade-10))
    
    # Row 0-1: Floors (8 variants)
    for i in range(8):
        draw_stone_floor(i*16, 0, i)
        draw_stone_floor(i*16, 16, i+4)
    
    # Row 2-3: Walls (8 variants)
    for i in range(8):
        draw_brick_wall(i*16, 32, i)
        draw_brick_wall(i*16, 48, i+4)
    
    # Row 4: Doors and gates
    for i in range(4):
        draw_door(i*16, 64, locked=False)
        draw_door((i+4)*16, 64, locked=True)
    
    # Row 5: Water and lava
    for i in range(4):
        draw_water(i*16, 80, i)
    for i in range(4):
        draw_lava((i+4)*16, 80)
    
    # Row 6: Traps and hazards
    for i in range(8):
        if i % 2 == 0:
            draw_spike_trap(i*16, 96)
        else:
            draw.rectangle([i*16, 96, i*16+15, 111], fill=(50, 48, 55))  # Pressure plate
            draw.rectangle([i*16+3, 99, i*16+12, 108], outline=(80, 78, 85), width=1)
    
    # Row 7: Chests and loot
    for i in range(8):
        draw_chest(i*16, 112, i)
    
    # Row 8: Torches and lighting
    for i in range(4):
        draw_torch(i*16, 128)
    for i in range(4):
        draw.rectangle([(i+4)*16, 128, (i+4)*16+15, 143], fill=(40, 38, 45))  # Dark void
    
    # Row 9: Stairs
    for i in range(4):
        draw_stairs(i*16, 144, down=True)
    for i in range(4):
        draw_stairs((i+4)*16, 144, down=False)
    
    # Row 10-11: Decorative columns and pillars
    for row in range(2):
        for i in range(8):
            x, y = i*16, 160 + row*16
            draw.rectangle([x, y, x+15, y+15], fill=(65, 63, 70))
            draw.rectangle([x+4, y, x+12, y+15], fill=(85, 83, 90))
            if row == 0:
                draw.rectangle([x+3, y, x+13, y+3], fill=(95, 93, 100))  # Capital
    
    # Row 12-13: Altars and special
    for i in range(8):
        x, y = i*16, 192
        draw.rectangle([x, y, x+15, y+15], fill=(60, 58, 65))
        if i < 4:
            draw.rectangle([x+2, y+8, x+14, y+14], fill=(80, 78, 85))  # Altar base
            draw.rectangle([x+4, y+2, x+12, y+8], fill=(100, 80, 60))  # Altar top
    
    # Row 14-15: Bridge and transition
    for row in range(2):
        for i in range(8):
            x, y = i*16, 224 + row*16
            if i % 2 == 0:
                draw.rectangle([x, y, x+15, y+15], fill=(80, 70, 60))  # Bridge wood
                draw.line([(x, y+4), (x+15, y+4)], fill=(60, 50, 40), width=1)
            else:
                draw_water(x, y, i)
    
    return img

def create_overworld_comprehensive():
    """Outdoor overworld: grass, water, trees, mountains, paths."""
    img = Image.new('RGBA', (128, 256), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    tile_size = 16
    
    def draw_grass(x, y, variant=0):
        greens = [(60, 140, 60), (70, 160, 70), (50, 130, 50), (80, 170, 80)]
        base = greens[variant % 4]
        draw.rectangle([x, y, x+15, y+15], fill=base)
        # Grass blades
        for _ in range(4):
            gx = x + random.randint(2, 13)
            gy = y + random.randint(2, 13)
            draw.line([(gx, gy), (gx, gy-2)], fill=(base[0]+20, base[1]+20, base[2]+10), width=1)
    
    def draw_water(x, y, variant=0):
        blues = [(45, 95, 160), (40, 90, 155), (50, 100, 165), (35, 85, 150)]
        base = blues[variant % 4]
        draw.rectangle([x, y, x+15, y+15], fill=base)
        # Sparkle
        if variant % 2 == 0:
            draw.ellipse([x+5, y+5, x+7, y+7], fill=(base[0]+40, base[1]+40, base[2]+40))
    
    def draw_tree(x, y, variant=0):
        draw.rectangle([x, y, x+15, y+15], fill=(60, 140, 60))  # Grass
        # Trunk
        draw.rectangle([x+6, y+10, x+10, y+15], fill=(101, 67, 33))
        # Leaves
        greens = [(34, 100, 40), (46, 130, 50), (40, 115, 45)]
        color = greens[variant % 3]
        draw.ellipse([x, y, x+16, y+12], fill=color)
        draw.ellipse([x+2, y-2, x+14, y+8], fill=(color[0]+15, color[1]+15, color[2]+10))
    
    def draw_mountain(x, y, variant=0):
        grays = [(130, 130, 140), (150, 150, 160), (110, 110, 120)]
        base = grays[variant % 3]
        draw.rectangle([x, y, x+15, y+15], fill=base)
        # Rock texture
        for _ in range(3):
            rx = x + random.randint(2, 12)
            ry = y + random.randint(2, 12)
            draw.rectangle([rx, ry, rx+3, ry+3], fill=(base[0]+20, base[1]+20, base[2]+20))
    
    def draw_path(x, y, variant=0):
        browns = [(180, 150, 110), (170, 140, 100), (160, 130, 90), (190, 160, 120)]
        base = browns[variant % 4]
        draw.rectangle([x, y, x+15, y+15], fill=base)
        # Pebbles
        for _ in range(3):
            px = x + random.randint(3, 12)
            py = y + random.randint(3, 12)
            draw.ellipse([px, py, px+2, py+2], fill=(base[0]-20, base[1]-20, base[2]-20))
    
    def draw_flower(x, y, variant=0):
        draw.rectangle([x, y, x+15, y+15], fill=(70, 160, 70))  # Grass
        colors = [(255, 100, 100), (255, 200, 50), (200, 100, 255), (100, 200, 255)]
        color = colors[variant % 4]
        draw.ellipse([x+5, y+5, x+11, y+11], fill=color)
        draw.ellipse([x+7, y+7, x+9, y+9], fill=(255, 255, 200))
    
    def draw_bush(x, y, variant=0):
        draw.rectangle([x, y, x+15, y+15], fill=(60, 140, 60))  # Grass
        draw.ellipse([x+2, y+6, x+14, y+14], fill=(40, 100, 40))
        draw.ellipse([x+4, y+2, x+12, y+10], fill=(50, 130, 50))
    
    def draw_sand(x, y, variant=0):
        tans = [(230, 210, 170), (220, 200, 160), (240, 220, 180), (210, 190, 150)]
        base = tans[variant % 4]
        draw.rectangle([x, y, x+15, y+15], fill=base)
        # Sand texture
        for _ in range(4):
            sx = x + random.randint(2, 13)
            sy = y + random.randint(2, 13)
            draw.point((sx, sy), fill=(base[0]-15, base[1]-15, base[2]-10))
    
    def draw_rock(x, y, variant=0):
        draw.rectangle([x, y, x+15, y+15], fill=(70, 160, 70))  # Grass
        grays = [(120, 125, 130), (140, 145, 150)]
        color = grays[variant % 2]
        draw.ellipse([x+3, y+5, x+13, y+13], fill=color)
    
    # Row 0-1: Grass variants
    for i in range(8):
        draw_grass(i*16, 0, i)
        draw_grass(i*16, 16, i+4)
    
    # Row 2-3: Water
    for i in range(8):
        draw_water(i*16, 32, i)
        draw_water(i*16, 48, i+4)
    
    # Row 4: Trees
    for i in range(8):
        draw_tree(i*16, 64, i)
    
    # Row 5: Mountains/cliffs
    for i in range(8):
        draw_mountain(i*16, 80, i)
    
    # Row 6: Paths
    for i in range(8):
        draw_path(i*16, 96, i)
    
    # Row 7: Flowers and bushes
    for i in range(4):
        draw_flower(i*16, 112, i)
    for i in range(4):
        draw_bush((i+4)*16, 112, i)
    
    # Row 8: Sand/beach
    for i in range(8):
        draw_sand(i*16, 128, i)
    
    # Row 9: Rocks and boulders
    for i in range(8):
        draw_rock(i*16, 144, i)
    
    # Row 10-11: Snow
    for row in range(2):
        for i in range(8):
            x, y = i*16, 160 + row*16
            draw.rectangle([x, y, x+15, y+15], fill=(240, 250, 255))
            # Snow texture
            for _ in range(3):
                sx = x + random.randint(2, 13)
                sy = y + random.randint(2, 13)
                draw.point((sx, sy), fill=(220, 230, 240))
    
    # Row 12: Swamp
    for i in range(8):
        x, y = i*16, 192
        draw.rectangle([x, y, x+15, y+15], fill=(70, 90, 60))
        if i % 2 == 0:
            draw.ellipse([x+3, y+3, x+13, y+13], fill=(90, 110, 80))
    
    # Row 13: Cave entrance
    for i in range(8):
        x, y = i*16, 208
        draw.rectangle([x, y, x+15, y+15], fill=(50, 130, 50))  # Grass
        draw.rectangle([x+4, y+2, x+12, y+14], fill=(40, 38, 45))  # Cave hole
    
    # Row 14-15: Bridge and fence
    for row in range(2):
        for i in range(8):
            x, y = i*16, 224 + row*16
            if i % 2 == 0 and row == 0:
                draw.rectangle([x, y, x+15, y+15], fill=(140, 110, 80))  # Bridge wood
                draw.line([(x, y+4), (x+15, y+4)], fill=(120, 90, 60), width=1)
            elif row == 1:
                draw.rectangle([x, y, x+15, y+15], fill=(70, 160, 70))  # Grass
                draw.rectangle([x+6, y+2, x+10, y+14], fill=(120, 90, 60))  # Fence post
            else:
                draw_water(x, y, i)
    
    return img

def create_urban_comprehensive():
    """Urban city: roads, buildings, sidewalks, modern elements."""
    img = Image.new('RGBA', (128, 256), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    tile_size = 16
    
    def draw_road(x, y, variant=0):
        draw.rectangle([x, y, x+15, y+15], fill=(60, 60, 65))
        if variant % 2 == 0:
            draw.line([(x, y+7), (x+15, y+7)], fill=(200, 200, 180), width=2)  # Center line
    
    def draw_sidewalk(x, y, variant=0):
        grays = [(160, 160, 165), (150, 150, 155), (170, 170, 175)]
        base = grays[variant % 3]
        draw.rectangle([x, y, x+15, y+15], fill=base)
        # Tile lines
        draw.line([(x+8, y), (x+8, y+15)], fill=(base[0]-20, base[1]-20, base[2]-20), width=1)
    
    def draw_building(x, y, variant=0):
        colors = [(100, 120, 140), (140, 140, 140), (180, 160, 140), (120, 100, 140)]
        base = colors[variant % 4]
        draw.rectangle([x, y, x+15, y+15], fill=base)
        # Windows
        draw.rectangle([x+2, y+2, x+6, y+6], fill=(200, 220, 240))  # Window
        draw.rectangle([x+9, y+2, x+13, y+6], fill=(200, 220, 240))
        draw.rectangle([x+2, y+9, x+6, y+13], fill=(200, 220, 240))
        draw.rectangle([x+9, y+9, x+13, y+13], fill=(200, 220, 240))
    
    def draw_door_modern(x, y, variant=0):
        draw.rectangle([x, y, x+15, y+15], fill=(160, 160, 165))  # Wall
        colors = [(80, 80, 90), (100, 70, 50), (60, 100, 80)]
        c = colors[variant % 3]
        draw.rectangle([x+4, y+2, x+12, y+14], fill=c)  # Door
        draw.ellipse([x+9, y+7, x+11, y+9], fill=(200, 180, 100))  # Handle
    
    def draw_park(x, y, variant=0):
        draw.rectangle([x, y, x+15, y+15], fill=(60, 140, 60))  # Grass
        if variant % 2 == 0:
            draw.rectangle([x+4, y+4, x+12, y+12], fill=(140, 110, 80))  # Bench
    
    def draw_crosswalk(x, y):
        draw.rectangle([x, y, x+15, y+15], fill=(60, 60, 65))
        draw.rectangle([x+2, y+2, x+13, y+13], fill=(240, 240, 200))  # White stripe
    
    def draw_car(x, y, variant=0):
        draw.rectangle([x, y, x+15, y+15], fill=(60, 60, 65))  # Road
        colors = [(200, 50, 50), (50, 100, 200), (200, 200, 50), (100, 100, 100)]
        c = colors[variant % 4]
        draw.rectangle([x+2, y+4, x+14, y+12], fill=c)  # Car body
        draw.rectangle([x+3, y+5, x+6, y+8], fill=(200, 220, 240))  # Window
        draw.rectangle([x+10, y+5, x+13, y+8], fill=(200, 220, 240))
    
    # Row 0-1: Roads
    for i in range(8):
        draw_road(i*16, 0, i)
        draw_road(i*16, 16, i+4)
    
    # Row 2-3: Sidewalks
    for i in range(8):
        draw_sidewalk(i*16, 32, i)
        draw_sidewalk(i*16, 48, i+4)
    
    # Row 4-5: Buildings
    for row in range(2):
        for i in range(8):
            draw_building(i*16, 64 + row*16, i)
    
    # Row 6: Doors
    for i in range(8):
        draw_door_modern(i*16, 96, i)
    
    # Row 7: Park/green space
    for i in range(8):
        draw_park(i*16, 112, i)
    
    # Row 8: Crosswalks
    for i in range(8):
        draw_crosswalk(i*16, 128)
    
    # Row 9: Cars
    for i in range(8):
        draw_car(i*16, 144, i)
    
    # Row 10-11: More building variations
    for row in range(2):
        for i in range(8):
            x, y = i*16, 160 + row*16
            colors = [(80, 80, 100), (120, 120, 120), (160, 140, 120), (100, 80, 120)]
            base = colors[(i+row) % 4]
            draw.rectangle([x, y, x+15, y+15], fill=base)
            # Different window patterns
            if i % 2 == 0:
                draw.rectangle([x+4, y+3, x+12, y+6], fill=(200, 220, 240))
            else:
                draw.rectangle([x+3, y+3, x+6, y+6], fill=(200, 220, 240))
                draw.rectangle([x+10, y+3, x+13, y+6], fill=(200, 220, 240))
    
    # Row 12: Street lamps and signs
    for i in range(8):
        x, y = i*16, 192
        draw.rectangle([x, y, x+15, y+15], fill=(60, 60, 65))  # Road
        draw.rectangle([x+7, y, x+9, y+10], fill=(100, 100, 110))  # Pole
        draw.ellipse([x+5, y+2, x+11, y+6], fill=(255, 255, 200))  # Light
    
    # Row 13: Parking and stripes
    for i in range(8):
        x, y = i*16, 208
        draw.rectangle([x, y, x+15, y+15], fill=(60, 60, 65))
        draw.line([(x+7, y), (x+7, y+15)], fill=(200, 200, 180), width=2)
    
    # Row 14-15: Rooftops and chimneys
    for row in range(2):
        for i in range(8):
            x, y = i*16, 224 + row*16
            draw.rectangle([x, y, x+15, y+15], fill=(100, 100, 110))
            if i % 3 == 0:
                draw.rectangle([x+5, y+2, x+11, y+8], fill=(80, 80, 90))  # Chimney
    
    return img

def create_interior_comprehensive():
    """Indoor interior: floors, walls, furniture, decorations."""
    img = Image.new('RGBA', (128, 256), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    tile_size = 16
    
    def draw_wood_floor(x, y, variant=0):
        colors = [(160, 120, 80), (140, 100, 60), (180, 140, 100), (150, 110, 70)]
        base = colors[variant % 4]
        draw.rectangle([x, y, x+15, y+15], fill=base)
        # Plank lines
        draw.line([(x, y+15), (x+15, y+15)], fill=(base[0]-20, base[1]-15, base[2]-10), width=1)
        # Grain
        for _ in range(2):
            gx = x + random.randint(2, 13)
            draw.line([(gx, y+2), (gx, y+13)], fill=(base[0]+10, base[1]+10, base[2]+5), width=1)
    
    def draw_carpet(x, y, variant=0):
        colors = [(180, 60, 60), (60, 100, 160), (160, 140, 60), (100, 60, 140)]
        base = colors[variant % 4]
        draw.rectangle([x, y, x+15, y+15], fill=(180, 170, 160))  # Floor
        draw.rectangle([x+2, y+2, x+13, y+13], fill=base)  # Carpet
        draw.rectangle([x+4, y+4, x+11, y+11], outline=(base[0]+30, base[1]+30, base[2]+30), width=1)
    
    def draw_wall_interior(x, y, variant=0):
        colors = [(220, 210, 190), (200, 190, 170), (240, 230, 210), (180, 170, 150)]
        base = colors[variant % 4]
        draw.rectangle([x, y, x+15, y+15], fill=base)
        # Baseboard
        draw.rectangle([x, y+12, x+15, y+15], fill=(100, 80, 60))
    
    def draw_wall_wood(x, y, variant=0):
        colors = [(140, 100, 60), (160, 120, 80)]
        base = colors[variant % 2]
        draw.rectangle([x, y, x+15, y+15], fill=base)
        # Panel lines
        draw.line([(x+5, y), (x+5, y+15)], fill=(base[0]-15, base[1]-10, base[2]-5), width=1)
        draw.line([(x+10, y), (x+10, y+15)], fill=(base[0]-15, base[1]-10, base[2]-5), width=1)
    
    def draw_table(x, y, variant=0):
        draw.rectangle([x, y, x+15, y+15], fill=(160, 120, 80))  # Floor
        draw.rectangle([x+2, y+8, x+14, y+13], fill=(180, 140, 100))  # Top
        draw.rectangle([x+4, y+13, x+6, y+16], fill=(140, 100, 60))  # Leg
        draw.rectangle([x+10, y+13, x+12, y+16], fill=(140, 100, 60))
    
    def draw_chair(x, y, variant=0):
        draw.rectangle([x, y, x+15, y+15], fill=(160, 120, 80))  # Floor
        draw.rectangle([x+4, y+10, x+12, y+13], fill=(160, 120, 80))  # Seat
        draw.rectangle([x+4, y+3, x+6, y+13], fill=(140, 100, 60))  # Back
    
    def draw_bed(x, y, variant=0):
        draw.rectangle([x, y, x+15, y+15], fill=(160, 120, 80))  # Floor
        colors = [(180, 60, 60), (60, 100, 160), (180, 180, 60)]
        c = colors[variant % 3]
        draw.rectangle([x+2, y+5, x+14, y+13], fill=c)  # Bed
        draw.rectangle([x+2, y+2, x+8, y+5], fill=(240, 240, 220))  # Pillow
    
    def draw_chest_interior(x, y, variant=0):
        draw.rectangle([x, y, x+15, y+15], fill=(160, 120, 80))  # Floor
        colors = [(140, 100, 50), (160, 120, 60)]
        c = colors[variant % 2]
        draw.rectangle([x+3, y+5, x+13, y+12], fill=c)
        draw.line([(x+3, y+8), (x+13, y+8)], fill=(c[0]-20, c[1]-20, c[2]-20), width=1)
    
    def draw_window(x, y, variant=0):
        draw.rectangle([x, y, x+15, y+15], fill=(220, 210, 190))  # Wall
        draw.rectangle([x+2, y+2, x+14, y+14], fill=(150, 200, 255))  # Glass
        draw.line([(x+8, y+2), (x+8, y+14)], fill=(100, 80, 60), width=2)
        draw.line([(x+2, y+8), (x+14, y+8)], fill=(100, 80, 60), width=2)
    
    def draw_fireplace(x, y, variant=0):
        draw.rectangle([x, y, x+15, y+15], fill=(220, 210, 190))  # Wall
        draw.rectangle([x+3, y+3, x+13, y+13], fill=(60, 55, 50))  # Interior
        draw.ellipse([x+5, y+8, x+11, y+13], fill=(220, 100, 30))  # Fire
    
    def draw_bookshelf(x, y, variant=0):
        draw.rectangle([x, y, x+15, y+15], fill=(160, 120, 80))  # Floor
        draw.rectangle([x+1, y+1, x+15, y+14], fill=(120, 80, 45))  # Shelf
        book_colors = [(180, 60, 60), (60, 100, 180), (180, 160, 60), (100, 60, 180)]
        for i in range(3):
            c = book_colors[(i+variant) % 4]
            bx = x + 2 + i * 4
            draw.rectangle([bx, y+2, bx+3, y+12], fill=c)
    
    def draw_stairs_wood(x, y, down=True):
        for i in range(4):
            shade = 130 + i * 10
            draw.rectangle([x, y+i*4, x+15, y+i*4+3], fill=(shade, shade-10, shade-30))
    
    # Row 0-1: Wood floors
    for i in range(8):
        draw_wood_floor(i*16, 0, i)
        draw_wood_floor(i*16, 16, i+4)
    
    # Row 2: Carpets
    for i in range(8):
        draw_carpet(i*16, 32, i)
    
    # Row 3-4: Interior walls
    for row in range(2):
        for i in range(8):
            draw_wall_interior(i*16, 48 + row*16, i)
    
    # Row 5: Wood panel walls
    for i in range(8):
        draw_wall_wood(i*16, 80, i)
    
    # Row 6: Tables
    for i in range(8):
        draw_table(i*16, 96, i)
    
    # Row 7: Chairs
    for i in range(8):
        draw_chair(i*16, 112, i)
    
    # Row 8: Beds
    for i in range(8):
        draw_bed(i*16, 128, i)
    
    # Row 9: Chests
    for i in range(8):
        draw_chest_interior(i*16, 144, i)
    
    # Row 10: Windows
    for i in range(8):
        draw_window(i*16, 160, i)
    
    # Row 11: Fireplaces
    for i in range(8):
        draw_fireplace(i*16, 176, i)
    
    # Row 12: Bookshelves
    for i in range(8):
        draw_bookshelf(i*16, 192, i)
    
    # Row 13: Stairs
    for i in range(4):
        draw_stairs_wood(i*16, 208, down=True)
    for i in range(4):
        draw_stairs_wood((i+4)*16, 208, down=False)
    
    # Row 14-15: Kitchen and dining
    for row in range(2):
        for i in range(8):
            x, y = i*16, 224 + row*16
            if row == 0:
                # Kitchen counter
                draw.rectangle([x, y, x+15, y+15], fill=(200, 200, 195))  # Tile
                draw.rectangle([x+2, y+8, x+14, y+14], fill=(180, 180, 185))  # Counter
            else:
                # Dining table
                draw.rectangle([x, y, x+15, y+15], fill=(160, 120, 80))
                draw.ellipse([x+4, y+4, x+12, y+12], fill=(200, 180, 160))  # Table
    
    return img

def main():
    os.makedirs(f"{TILESET_DIR}/dungeon", exist_ok=True)
    os.makedirs(f"{TILESET_DIR}/overworld", exist_ok=True)
    os.makedirs(f"{TILESET_DIR}/urban", exist_ok=True)
    os.makedirs(f"{TILESET_DIR}/interior", exist_ok=True)
    
    # Create comprehensive tilesets
    dungeon = create_dungeon_comprehensive()
    dungeon.save(f"{TILESET_DIR}/dungeon/tiles.png")
    print(f"Created: {TILESET_DIR}/dungeon/tiles.png (Floors, walls, doors, traps, water, lava, chests, stairs)")
    
    overworld = create_overworld_comprehensive()
    overworld.save(f"{TILESET_DIR}/overworld/tiles.png")
    print(f"Created: {TILESET_DIR}/overworld/tiles.png (Grass, water, trees, mountains, paths, flowers, sand, snow)")
    
    urban = create_urban_comprehensive()
    urban.save(f"{TILESET_DIR}/urban/tiles.png")
    print(f"Created: {TILESET_DIR}/urban/tiles.png (Roads, sidewalks, buildings, cars, parks, crosswalks)")
    
    interior = create_interior_comprehensive()
    interior.save(f"{TILESET_DIR}/interior/tiles.png")
    print(f"Created: {TILESET_DIR}/interior/tiles.png (Floors, carpets, walls, furniture, beds, bookshelves)")
    
    print("\n✅ Comprehensive tileset collection created!")
    print("\nCoverage:")
    print("  🏰 DUNGEON: Underground, caves, castles, dark places")
    print("  🌲 OVERWORLD: Outdoor nature, forests, beaches, tundra")
    print("  🏙️ URBAN: Cities, towns, modern areas, streets")
    print("  🏠 INTERIOR: Houses, taverns, shops, indoor areas")
    print("\nMinimal overlap - each covers a unique environment!")

if __name__ == "__main__":
    main()
