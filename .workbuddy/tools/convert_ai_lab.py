import os
from PIL import Image

ROOT = r"C:\Users\32857\Desktop\个人网站"
OUT = os.path.join(ROOT, "archive-site", "public", "ai-lab")
os.makedirs(OUT, exist_ok=True)

cn = {1:"一",2:"二",3:"三",4:"四",5:"五",6:"六",7:"七",8:"八",9:"九",10:"十",
      11:"十一",12:"十二",13:"十三",14:"十四",15:"十五",16:"十六",17:"十七",18:"十八",19:"十九"}

# 交错叙事序：第n张紧跟 续第n张（续图仅 4~19 存在）
order = []
for n in range(1, 20):
    order.append(f"第{cn[n]}张.png")
    xu = f"续第{cn[n]}张.png"
    if os.path.exists(os.path.join(ROOT, xu)):
        order.append(xu)

assert len(order) == 35, f"期望 35 张，实际 {len(order)}"

WMAX, Q = 1280, 85
total_kb = 0
for i, name in enumerate(order, start=1):
    src = os.path.join(ROOT, name)
    im = Image.open(src).convert("RGB")
    w, h = im.size
    scale = min(1.0, WMAX / w)
    nw, nh = int(w * scale), int(h * scale)
    out = os.path.join(OUT, f"{i:02d}.webp")
    im.resize((nw, nh), Image.LANCZOS).save(out, "WEBP", quality=Q)
    kb = os.path.getsize(out) // 1024
    total_kb += kb
    print(f"{i:02d} <- {name}: {w}x{h} -> {nw}x{nh}  {kb}KB")

print(f"DONE: {len(order)} 张 -> {OUT}，合计约 {total_kb}KB")
