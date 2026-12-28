import os, glob
from PIL import Image

base = r'C:/Users/32857/Desktop/个人网站'
files = sorted(glob.glob(os.path.join(base, '*张.png')))
print(f"匹配到 {len(files)} 张\n")
print(f"{'文件':<14}{'宽':>7}{'高':>8}{'原PNG大小(KB)':>14}")
ws, hs = [], []
for f in files:
    im = Image.open(f)
    w, h = im.size
    ws.append(w); hs.append(h)
    kb = os.path.getsize(f)/1024
    print(f"{os.path.basename(f):<14}{w:>7}{h:>8}{kb:>14.1f}")

print(f"\n宽度范围: {min(ws)}~{max(ws)}  平均 {sum(ws)//len(ws)}")
print(f"高度范围: {min(hs)}~{max(hs)}  平均 {sum(hs)//len(hs)}")

# 选一张有UI文字的代表图做压缩测试：第一张.png
src = os.path.join(base, '第一张.png')
for q in (80, 85, 90):
    out = os.path.join(base, '.workbuddy', 'tools', f'_test_q{q}.webp')
    im = Image.open(src).convert('RGB')
    w, h = im.size
    scale = min(1.0, 1280 / w)
    nw, nh = int(w*scale), int(h*scale)
    im.resize((nw, nh), Image.LANCZOS).save(out, 'WEBP', quality=q)
    print(f"q{q}: {w}x{h} -> {nw}x{nh}  大小 {os.path.getsize(out)/1024:.1f}KB")
