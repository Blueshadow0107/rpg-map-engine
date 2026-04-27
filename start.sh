#!/bin/bash

# RPG Map Engine Startup Script

echo "================================"
echo "  🎲 RPG Map Engine"
echo "================================"
echo ""

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 not found! Please install Python 3."
    exit 1
fi

# Check if pip is installed
if ! command -v pip3 &> /dev/null; then
    echo "❌ pip3 not found! Please install pip."
    exit 1
fi

# Check if virtual environment exists, create if not
if [ ! -d "venv" ]; then
    echo "📦 Creating virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
echo "🔌 Activating virtual environment..."
source venv/bin/activate

# Install/update dependencies
echo "📥 Installing dependencies..."
pip install -q -r requirements.txt

# Check for Google Maps API key
if grep -q "YOUR_API_KEY" templates/dm.html; then
    echo ""
    echo "⚠️  WARNING: Google Maps API key not set!"
    echo "   Please replace YOUR_API_KEY in:"
    echo "   - templates/dm.html"
    echo "   - templates/scene.html"
    echo ""
    echo "   Get a free API key at:"
    echo "   https://developers.google.com/maps/documentation/javascript/get-api-key"
    echo ""
fi

# Create maps directory if not exists
mkdir -p maps

echo ""
echo "🚀 Starting RPG Map Engine..."
echo ""
echo "================================"
echo "  Open these URLs in your browser:"
echo ""
echo "  🎮 DM Panel:   http://localhost:5000/dm"
echo "  📺 Scene View: http://localhost:5000/scene"
echo ""
echo "  Press Ctrl+C to stop"
echo "================================"
echo ""

python server.py
