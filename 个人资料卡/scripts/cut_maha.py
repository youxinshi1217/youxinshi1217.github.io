import numpy as np
from PIL import Image, ImageFilter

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

# 前景阈值：背景中位数仅 1.63，主体 95 分位 53，取 14 干净分离
Tfg = 14.0
fg = maha > Tfg

# 形态学开闭：填人物内部小洞、去背景零散点
m = Image.fromarray((fg.astype(np.uint8)) * 255, "L")
m = m.filter(ImageFilter.MaxFilter(9))   # 膨胀：填洞、连衣领
m = m.filter(ImageFilter.MinFilter(7))   # 腐蚀：收边
m = m.filter(ImageFilter.GaussianBlur(1.4))

mask_full = m.resize((W, H), Image.LANCZOS)
rgba = img.convert("RGBA")
rgba.putalpha(mask_full)
rgba.save(out)

a = np.array(rgba.split()[-1])
print("opaque%", round((a > 128).mean() * 100, 1))
ys, xs = np.where(a > 128)
print("bbox y", ys.min(), ys.max(), "x", xs.min(), xs.max())
