#!/usr/bin/env python3
"""Simple Map Builder Server"""

from flask import Flask, render_template, send_from_directory
import os

app = Flask(__name__)

@app.route('/')
def index():
    return render_template('simple_builder.html')

@app.route('/dm')
def dm_view():
    return render_template('dm.html')

@app.route('/static/<path:path>')
def send_static(path):
    return send_from_directory('static', path)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
