from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent


def test_hero_webp_keeps_transparency():
    for name in ("hero-480.webp", "hero-960.webp", "hero-blur-480.webp", "hero-blur-960.webp"):
        path = ROOT / "public" / name
        assert path.exists(), f"{name} 不存在"
        img = Image.open(path)
        assert img.mode == "RGBA", f"{name} 应为 RGBA，实际为 {img.mode}"
        alpha = img.getchannel("A")
        assert alpha.getextrema()[0] == 0, f"{name} 应包含透明像素"
        corners = [
            alpha.getpixel((0, 0)),
            alpha.getpixel((img.width - 1, 0)),
            alpha.getpixel((0, img.height - 1)),
            alpha.getpixel((img.width - 1, img.height - 1)),
        ]
        assert corners == [0, 0, 0, 0], f"{name} 四角应透明，实际 {corners}"


if __name__ == "__main__":
    test_hero_webp_keeps_transparency()
    print("PASS: hero webp keeps transparency")
