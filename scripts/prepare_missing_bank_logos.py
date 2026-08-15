from pathlib import Path
from PIL import Image, ImageOps

sources = {
    "atacadao": Path("/home/ubuntu/upload/search_images/RjDrbcgRQEgE.png"),
    "ailos": Path("/home/ubuntu/upload/search_images/LWu5HrWOe5WO.jpg"),
    "carrefour": Path("/home/ubuntu/upload/search_images/D7vzo9r6jkPa.jpg"),
}
out_dir = Path("/home/ubuntu/webdev-static-assets/mtdp-box-bank-logos")
out_dir.mkdir(parents=True, exist_ok=True)
for name, source in sources.items():
    image = Image.open(source).convert("RGBA")
    image.thumbnail((420, 420), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (480, 480), (255, 255, 255, 255))
    left = (480 - image.width) // 2
    top = (480 - image.height) // 2
    canvas.alpha_composite(image, (left, top))
    canvas.convert("RGB").save(out_dir / f"{name}.jpg", quality=94, optimize=True)
    print(out_dir / f"{name}.jpg")
