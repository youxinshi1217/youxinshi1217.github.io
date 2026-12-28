import numpy as np
from PIL import Image, ImageFilter

np.random.seed(42)

src = r"C:\Users\32857\Desktop\个人网站\个人资料卡\public\hero.original.jpg"
out = r"C:\Users\32857\Desktop\个人网站\个人资料卡\public\hero.png"

img = Image.open(src).convert("RGB")
W, H_img = img.size
SZ = 512
small = img.resize((SZ, SZ), Image.LANCZOS)
arr = np.array(small).astype(np.float32)

# 肤色检测：定位脸部中心与宽度
R255, G255, B255 = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
Y = 0.299 * R255 + 0.587 * G255 + 0.114 * B255
Cb = 128 - 0.168736 * R255 - 0.331264 * G255 + 0.5 * B255
Cr = 128 + 0.5 * R255 - 0.418688 * G255 - 0.081312 * B255
skin = (Cb > 95) & (Cb < 128) & (Cr > 138) & (Cr < 178) & (Y > 55)
skin = np.array(Image.fromarray((skin * 255).astype(np.uint8), "L").filter(ImageFilter.MaxFilter(5))) > 128
ys_s, xs_s = np.where(skin)
face_y0, face_y1 = ys_s.min(), ys_s.max()
face_x0, face_x1 = xs_s.min(), xs_s.max()
cx = (face_x0 + face_x1) / 2
fw = face_x1 - face_x0
fh = face_y1 - face_y0
print("face", face_x0, face_x1, face_y0, face_y1, "fw", fw, "fh", fh)

# 主体矩形：贴合半身像的倒梯形，保证深色夹克/肩膀/头发/脸不丢
Ys, Xs = np.meshgrid(np.arange(SZ), np.arange(SZ), indexing='ij')
top = max(0, face_y0 - int(fh * 0.45))            # 头顶附近
shoulder = min(SZ - 1, face_y1 - int(fh * 0.25))  # 肩膀最宽处
bot = int(SZ * 0.78)                              # 身体截止（腰部以下为背景）
half_top = fw * 0.52   # 头部宽度
half_sh = fw * 1.30    # 肩膀宽度，覆盖夹克肩
half_bot = fw * 0.90   # 腰部宽度

half = np.zeros((SZ, SZ), np.float32)
mask1 = (Ys >= top) & (Ys < shoulder)
t1 = np.clip((Ys - top) / max(1, shoulder - top), 0, 1)
half[mask1] = half_top + (half_sh - half_top) * t1[mask1]
mask2 = (Ys >= shoulder) & (Ys <= bot)
t2 = np.clip((Ys - shoulder) / max(1, bot - shoulder), 0, 1)
half[mask2] = half_sh + (half_bot - half_sh) * t2[mask2]

body_box = (np.abs(Xs - cx) < half) & (Ys >= top) & (Ys <= bot)

# 在主体矩形内做 K-Means 聚类（颜色 + 局部纹理），区分平滑背景/肤色/衣物+头发
# 计算局部颜色标准差：平滑背景 std 低，衣服/头发纹理 std 高
padded = np.pad(arr, ((1, 1), (1, 1), (0, 0)), mode="reflect")
mean_local = np.zeros_like(arr)
mean_sq = np.zeros_like(arr)
for dy in (-1, 0, 1):
    for dx in (-1, 0, 1):
        mean_local += padded[1+dy:SZ+1+dy, 1+dx:SZ+1+dx]
        mean_sq += padded[1+dy:SZ+1+dy, 1+dx:SZ+1+dx] ** 2
mean_local /= 9.0
mean_sq /= 9.0
std_local = np.sqrt(((mean_sq - mean_local**2).mean(axis=2)) + 1e-6)

# 特征向量：RGB + 加权局部标准差
feat_arr = np.concatenate([arr, std_local[:, :, None] * 4.0], axis=2)

pixels = feat_arr[body_box]  # (N,4)
N = pixels.shape[0]

# K-Means++ 初始化
first = np.random.randint(N)
centers = [pixels[first].astype(np.float32)]
for _ in range(2):
    dists = np.min([np.sum((pixels - c) ** 2, axis=1) for c in centers], axis=0)
    probs = dists / dists.sum()
    nxt = np.random.choice(N, p=probs)
    centers.append(pixels[nxt].astype(np.float32))
centers = np.array(centers)

# 迭代收敛
for _ in range(40):
    labels = np.argmin(
        np.sum((pixels[:, None, :] - centers[None, :, :]) ** 2, axis=2),
        axis=1,
    )
    new_centers = np.array([
        pixels[labels == k].mean(axis=0) if np.any(labels == k) else centers[k]
        for k in range(3)
    ])
    if np.allclose(centers, new_centers, atol=0.05):
        break
    centers = new_centers

# 标记前景类：包含最多肤色或头发的聚类
# 头发：亮度低且饱和度低
val = pixels.max(axis=1) / 255.0
sat = np.where(val > 0, (pixels.max(axis=1) - pixels.min(axis=1)) / pixels.max(axis=1), 0)
hair = (val < 0.30) & (sat < 0.40)
skin_flat = skin[body_box]
scores = np.array([
    np.sum((labels == k) & (skin_flat | hair))
    for k in range(3)
])
fg_class = np.argmax(scores)
print("cluster scores", scores, "fg_class", fg_class)

fg = np.zeros((SZ, SZ), dtype=bool)
fg[body_box] = labels == fg_class

# 形态学：填小洞 + 去除边缘毛刺
m = Image.fromarray(fg.astype(np.uint8) * 255, "L")
m = m.filter(ImageFilter.MaxFilter(5))
m = m.filter(ImageFilter.MinFilter(3))

# 保留包含脸部的最大连通块（防止肩膀被切）
bw = np.array(m) > 128
start_y = int((face_y0 + face_y1) / 2)
start_x = int(cx)
if not bw[start_y, start_x]:
    candidates = [(int(y), int(x)) for y, x in zip(ys_s, xs_s) if bw[y, x]]
    if candidates:
        start_y, start_x = candidates[len(candidates) // 2]

if bw[start_y, start_x]:
    visited = np.zeros_like(bw)
    best_mask = np.zeros_like(bw)
    stack = [(start_y, start_x)]
    visited[start_y, start_x] = True
    best_mask[start_y, start_x] = True
    while stack:
        y, x = stack.pop()
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < SZ and 0 <= nx < SZ and bw[ny, nx] and not visited[ny, nx]:
                visited[ny, nx] = True
                best_mask[ny, nx] = True
                stack.append((ny, nx))
    m = Image.fromarray((best_mask.astype(np.uint8)) * 255, "L")

# 边缘羽化，使残余蓝色光晕自然融入资料卡背景
m = m.filter(ImageFilter.GaussianBlur(2.0))

mask_small = np.array(m, dtype=np.uint8)
mask_full = Image.fromarray(mask_small, "L").resize((W, H_img), Image.LANCZOS)
rgba = img.convert("RGBA")
rgba.putalpha(mask_full)
rgba.save(out)

a = np.array(rgba.split()[-1])
print("opaque%", round((a > 128).mean() * 100, 1))
ys, xs = np.where(a > 128)
print("bbox y", ys.min(), ys.max(), "x", xs.min(), xs.max())
