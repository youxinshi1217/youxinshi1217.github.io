import os, glob
from rapidocr_onnxruntime import RapidOCR

ROOT = r"C:\Users\32857\Desktop\个人网站"
files = sorted(glob.glob(os.path.join(ROOT, "续*.png")))
print(f"匹配到 {len(files)} 张续图")

engine = RapidOCR()
sections, summary = [], []
total = 0

for path in files:
    name = os.path.basename(path)
    result, _ = engine(path)
    texts = [b[1] for b in result] if result else []
    total += len(texts)
    body = "\n".join(texts) if texts else "(未识别到文字)"
    sections.append(f"## {name}　（{len(texts)} 行）\n\n{body}\n")
    summary.append(f"- {name}：{len(texts)} 行")

out = os.path.join(ROOT, ".workbuddy", "tools", "ocr_xu_index.md")
with open(out, "w", encoding="utf-8") as f:
    f.write("# 16 张「续」图 OCR 文字清单（可搜索）\n\n")
    f.write("> 由本地 rapidocr 引擎识别，对应 19 张 numbered 截图的延续对话。可用任意编辑器 Ctrl+F 搜索关键词。\n\n")
    f.write(f"## 速览（共 {len(files)} 张图，{total} 行文字）\n\n")
    f.write("\n".join(summary) + "\n\n---\n\n")
    f.write("\n".join(sections))

print(f"DONE: 已生成 {out}（{len(files)} 张图，{total} 行文字）")
