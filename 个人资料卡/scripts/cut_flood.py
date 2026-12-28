import numpy as np
from PIL import Image, ImageFilter
from collections import deque

src = r"C:\Users\32857\Desktop\个人网站\个人资料卡\public\hero.original.jpg"
out = r"C:\Users\32857\Desktop\个人网站\个人资料卡\public\hero.png"

img = Image.open(src).convert("RGB")
W, H = img.size
SZ = 512
small = img.resize((SZ, SZ), Image.LANCZOS)
arr = np.array(small).astype(np.float32)

# 边框背景分布 -> 马氏距离
ring = np.concatenate([arr[0, :], arr[-1, :], arr[:, 0], arr[:, -1]])
bg_mean = ring.mean(0)
bg_cov = np.cov(ring.T) + np.eye(3) * 1e-6
bg_inv = np.linalg.inv(bg_cov)
flat = (arr - bg_mean).reshape(-1, 3)
maha = np.sqrt(np.einsum('ij,jk,ik->i', flat, bg_inv, flat)).reshape(SZ, SZ)

# 背景 = 从整条图像边界出发、只能走到 maha < T 的连通区域
T = 12.0
bg = np.zeros((SZ, SZ), bool)
dq = deque()
# 整条边界入队（边界必然全是背景）
for x in range(SZ):
    for y in (0, SZ - 1):
        bg[y, x] = True
        dq.append((y, x))
for y in range(SZ):
    for x in (0, SZ - 1):
        bg[y, x] = True
        dq.append((y, x))
while dq:
    y, x = dq.popleft()
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            ny, nx = y + dy, x + dx
            if 0 <= ny < SZ and 0 <= nx < SZ and not bg[ny, nx] and maha[ny, nx] < T:
                bg[ny, nx] = True
                dq.append((ny, nx))

# 前景 = 非背景连通区域
fg = ~bg

# 形态学闭 + 轻微羽化，平滑轮廓
m = Image.fromarray((fg.astype(np.uint8)) * 255, "L")
m = m.filter(ImageFilter.MaxFilter(7))
m = m.filter(ImageFilter.MinFilter(5))
m = m.filter(ImageFilter.GaussianBlur(1.3))

mask_full = m.resize((W, H), Image.LANCZOS)
rgba = img.convert("RGBA")
rgba.putalpha(mask_full)
rgba.save(out)

a = np.array(rgba.split()[-1])
print("opaque%", round((a > 128).mean() * 100, 1))
ys, xs = np.where(a > 128)
print("bbox y", ys.min(), ys.max(), "x", xs.min(), xs.max())
