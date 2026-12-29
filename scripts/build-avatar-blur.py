from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "_originals" / "hero.png"
OUT = ROOT / "public"


def smoothstep(edge0, edge1, x):
    t = np.clip((x - edge0) / (edge1 - edge0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def blur_channel(arr, radius):
    if arr.ndim == 2:
        im = Image.fromarray((arr * 255).clip(0, 255).astype(np.uint8), "L")
        return np.asarray(im.filter(ImageFilter.GaussianBlur(radius))).astype(np.float32) / 255.0
    im = Image.fromarray((arr * 255).clip(0, 255).astype(np.uint8), "RGB")
    return np.asarray(im.filter(ImageFilter.GaussianBlur(radius))).astype(np.float32) / 255.0


def main():
    img = Image.open(SRC).convert("RGBA")
    arr = np.asarray(img).astype(np.float32) / 255.0
    rgb = arr[..., :3]
    alpha = arr[..., 3]

    prem = rgb * alpha[..., None]
    prem_blur = blur_channel(prem, 26)
    alpha_blur = blur_channel(alpha, 26)
    rgb_blur = np.where(alpha_blur[..., None] > 1e-4, prem_blur / np.maximum(alpha_blur[..., None], 1e-4), 0.0)

    h = arr.shape[0]
    y = np.linspace(0.0, 1.0, h)
    blur_mix = smoothstep(0.62, 0.80, y)
    alpha_fade = 1.0 - smoothstep(0.78, 0.84, y)

    out_rgb = rgb * (1.0 - blur_mix[:, None, None]) + rgb_blur * blur_mix[:, None, None]
    out_alpha = alpha * alpha_fade[:, None]
    out = np.dstack([out_rgb, out_alpha[..., None]])
    base = Image.fromarray((out * 255).clip(0, 255).astype(np.uint8), "RGBA")

    for width in (480, 960):
        resized = base.resize((width, width), Image.LANCZOS)
        path = OUT / f"hero-blur-{width}.webp"
        resized.save(path, "WEBP", quality=85, method=6)
        print(f"{path.name}: {path.stat().st_size / 1024:.1f} KB")


if __name__ == "__main__":
    main()
