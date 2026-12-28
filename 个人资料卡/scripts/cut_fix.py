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


def dilate(b):
    im = Image.fromarray((b.astype(np.uint8)) * 255, "L").filter(ImageFilter.MaxFilter(3))
    return np.array(im) > 128


# 1) 主体锚点：边框背景均值 + 马氏距离（不区分衣物颜色）
ring = np.concatenate([arr[0, :], arr[-1, :], arr[:, 0], arr[:, -1]])
bg_mean = ring.mean(0)
bg_cov = np.cov(ring.T) + np.eye(3) * 1e-6
bg_inv = np.linalg.inv(bg_cov)
flat = (arr - bg_mean).reshape(-1, 3)
maha = np.sqrt(np.einsum('ij,jk,ik->i', flat, bg_inv, flat)).reshape(SZ, SZ)

Yv, Xv = np.meshgrid(np.arange(SZ), np.arange(SZ), indexing='ij')
center_band = (Yv > SZ * 0.18) & (Yv < SZ * 0.95) & (np.abs(Xv - (SZ / 2)) < SZ * 0.30)
fg_mask = (maha > 2.6) & center_band
for _ in range(200):
    d = dilate(fg_mask)
    add = d & (maha > 2.3)
    if np.array_equal(add | fg_mask, fg_mask):
        break
    fg_mask = add | fg_mask
fg_main = fg_mask.copy()

# 2) 头发：低亮度暗部补充
lum = arr.mean(2)
hair = lum < 85
fg_final = fg_main | hair

# 3) 保留最大连通块（清掉边缘零星误判）
labels = np.zeros((SZ, SZ), np.int32)
cur = 0
comps = []
for y in range(SZ):
    for x in range(SZ):
        if fg_final[y, x] and labels[y, x] == 0:
            cur += 1
            q = deque([(y, x)])
            labels[y, x] = cur
            n = 0
            while q:
                cy, cx = q.popleft()
                n += 1
                for dy in (-1, 0, 1):
                    for dx in (-1, 0, 1):
                        ny, nx = cy + dy, cx + dx
                        if 0 <= ny < SZ and 0 <= nx < SZ and fg_final[ny, nx] and labels[ny, nx] == 0:
                            labels[ny, nx] = cur
                            q.append((ny, nx))
            comps.append(n)
if comps:
    keep = labels == (1 + int(np.argmax(comps)))
    fg_final = keep
else:
    fg_final = fg_main

# 4) 形态学 + 轻微羽化
m = Image.fromarray((fg_final * 255).astype(np.uint8), "L")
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
