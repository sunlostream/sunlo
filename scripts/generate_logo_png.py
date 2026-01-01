from svglib.svglib import svg2rlg
from reportlab.graphics import renderPM
import os

svg_path = "sunlo_new_icon.svg"
png_path = "sunlo_logo.png"

if not os.path.exists(svg_path):
    print(f"Error: {svg_path} not found.")
    exit(1)

try:
    drawing = svg2rlg(svg_path)
    # The SVG size is 140x140. We want a high res PNG (e.g. 1024x1024 or 512x512)
    # sunlo_logo.png is used as source for resizing.
    # reportlab renders at 72dpi by default.
    # We can scale the drawing.
    
    # Target size: 1024x1024
    target_size = 1024
    scale_factor = target_size / 140.0
    
    drawing.scale(scale_factor, scale_factor)
    drawing.width = target_size
    drawing.height = target_size
    
    renderPM.drawToFile(drawing, png_path, fmt="PNG")
    print(f"Successfully converted {svg_path} to {png_path} ({target_size}x{target_size})")

except Exception as e:
    print(f"Error converting SVG: {e}")
    exit(1)
