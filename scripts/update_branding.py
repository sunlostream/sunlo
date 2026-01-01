import os
import sys
from PIL import Image

# Configuration
SOURCE_LOGO = "sunlo_logo.png"
ANDROID_RES_DIR = "android_app/app/src/main/res"

ICON_SIZES = {
    "mipmap-mdpi": (48, 48),
    "mipmap-hdpi": (72, 72),
    "mipmap-xhdpi": (96, 96),
    "mipmap-xxhdpi": (144, 144),
    "mipmap-xxxhdpi": (192, 192),
}

SPLASH_SIZE = (512, 512) # High res for splash

def update_branding():
    if not os.path.exists(SOURCE_LOGO):
        print(f"Error: Source logo '{SOURCE_LOGO}' not found in root directory.")
        print("Please upload the logo image as 'sunlo_logo.png'.")
        sys.exit(1)

    try:
        img = Image.open(SOURCE_LOGO)
        print(f"Loaded {SOURCE_LOGO} ({img.size})")

        # 0. Update Web Logo
        web_brand_dir = "public/brand"
        if not os.path.exists(web_brand_dir):
            os.makedirs(web_brand_dir)
        web_dest = os.path.join(web_brand_dir, "logo.png")
        img.save(web_dest, "PNG")
        print(f"Saved Web Logo: {web_dest}")

        # 1. Update Launcher Icons
        for folder, size in ICON_SIZES.items():
            path = os.path.join(ANDROID_RES_DIR, folder)
            if not os.path.exists(path):
                os.makedirs(path)
            
            # Resize
            resized = img.resize(size, Image.Resampling.LANCZOS)
            
            # Save ic_launcher.png
            dest = os.path.join(path, "ic_launcher.png")
            resized.save(dest, "PNG")
            print(f"Saved {dest} ({size})")
            
            # Save ic_launcher_round.png (same for now, or circle crop if needed)
            # User said "Use the SAME Sunlo logo... Background must remain black".
            # So square/rect is fine for standard adaptive icons if background is included.
            dest_round = os.path.join(path, "ic_launcher_round.png")
            resized.save(dest_round, "PNG")
            print(f"Saved {dest_round}")

        # 2. Update Splash Screen Image
        splash_dir = os.path.join(ANDROID_RES_DIR, "drawable")
        if not os.path.exists(splash_dir):
            os.makedirs(splash_dir)
            
        splash_img = img.resize(SPLASH_SIZE, Image.Resampling.LANCZOS)
        splash_dest = os.path.join(splash_dir, "splash.png")
        splash_img.save(splash_dest, "PNG")
        print(f"Saved {splash_dest} ({SPLASH_SIZE})")
        
        print("Branding update complete.")

    except Exception as e:
        print(f"Error processing images: {e}")
        sys.exit(1)

if __name__ == "__main__":
    update_branding()
