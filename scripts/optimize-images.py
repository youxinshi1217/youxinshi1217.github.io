import json, re, shutil
from pathlib import Path
from PIL import Image

ROOT = Path(r"C:\Users\32857\Desktop\个人网站\archive-site")
PUB = ROOT / "public"
ORIG = ROOT / "_originals"

def ensure(p: Path):
    p.mkdir(parents=True, exist_ok=True)

def save_webp(img: Image.Image, out: Path, width: int, quality: int):
    ensure(out.parent)
    w, h = img.size
    nh = round(h * width / w)
    resized = img.resize((width, nh), Image.LANCZOS)
    resized.save(out, "WEBP", quality=quality, method=6)
    print(f"{out.relative_to(ROOT)}: {resized.size[0]}x{resized.size[1]} {out.stat().st_size/1024:.1f}KB")

# 1. hero
hero = PUB / "hero.png"
if hero.exists():
    ensure(ORIG)
    shutil.move(str(hero), str(ORIG / "hero.png"))
img = Image.open(ORIG / "hero.png").convert("RGB")
save_webp(img, PUB / "hero-480.webp", 480, 82)
save_webp(img, PUB / "hero-960.webp", 960, 82)

# 2. works
works_dir = PUB / "works" / "ai-tank-battle"
for p in sorted(works_dir.glob("*.png")):
    ensure(ORIG / "works" / "ai-tank-battle")
    shutil.move(str(p), str(ORIG / "works" / "ai-tank-battle" / p.name))
    im = Image.open(ORIG / "works" / "ai-tank-battle" / p.name).convert("RGB")
    save_webp(im, works_dir / f"{p.stem}-640.webp", 640, 82)
    save_webp(im, works_dir / f"{p.stem}-1000.webp", 1000, 82)

# 3. certs (order follows LearningRecordsSection.jsx)
jsx = (ROOT / "src" / "sections" / "LearningRecordsSection.jsx").read_text(encoding="utf-8")
names = re.findall(r"image:\s*'/certs/([^']+)'", jsx)
mapping = {}
for i, name in enumerate(names, 1):
    src = PUB / "certs" / name
    if not src.exists():
        print("MISSING cert:", name)
        continue
    ensure(ORIG / "certs")
    shutil.move(str(src), str(ORIG / "certs" / name))
    full = PUB / "certs" / "full" / f"cert-{i:02d}.webp"
    thumb = PUB / "certs" / "thumb" / f"cert-{i:02d}.webp"
    ensure(full.parent); ensure(thumb.parent)
    shutil.copy2(ORIG / "certs" / name, full)
    im = Image.open(full).convert("RGB")
    save_webp(im, thumb, 340, 78)
    mapping[name] = {"thumb": f"/certs/thumb/cert-{i:02d}.webp", "image": f"/certs/full/cert-{i:02d}.webp"}
ensure(ORIG)
(ORIG / "certs-map.json").write_text(json.dumps(mapping, ensure_ascii=False, indent=2), encoding="utf-8")
print("certs mapped:", len(mapping))

# 4. ai-lab (keep original as full, add thumb)
lab = PUB / "ai-lab"
for p in sorted(lab.glob("*.webp")):
    ensure(ORIG / "ai-lab")
    shutil.copy2(p, ORIG / "ai-lab" / p.name)
    im = Image.open(p).convert("RGB")
    save_webp(im, lab / "thumb" / p.name, 640, 80)
