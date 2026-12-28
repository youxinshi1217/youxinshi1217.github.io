import os, json
from rapidocr_onnxruntime import RapidOCR

ROOT = r"C:\Users\32857\Desktop\个人网站"
FILES = [
    "第一张.png", "第二张.png", "第三张.png", "第四张.png", "第五张.png",
    "第六张.png", "第七张.png", "第八张.png", "第九张.png", "第十张.png",
    "第十一张.png", "第十二张.png", "第十三张.png", "第十四张.png", "第十五张.png",
    "第十六张.png", "第十七张.png", "第十八张.png", "第十九张.png",
]

engine = RapidOCR()
sections = []
summary = []
total_lines = 0

for name in FILES:
    path = os.path.join(ROOT, name)
    if not os.path.exists(path):
        sections.append(f"## {name}\n\n(文件不存在)\n")
        summary.append(f"- {name}：文件不存在")
        continue
    result, _ = engine(path)
    texts = [b[1] for b in result] if result else []
    total_lines += len(texts)
    body = "\n".join(texts) if texts else "(未识别到文字)"
    sections.append(f"## {name}　（{len(texts)} 行）\n\n{body}\n")
    summary.append(f"- {name}：{len(texts)} 行")

out_path = os.path.join(ROOT, ".workbuddy", "tools", "ocr_index.md")
with open(out_path, "w", encoding="utf-8") as f:
    f.write("# 19 张截图 OCR 文字清单（可搜索）\n\n")
    f.write("> 由本地 rapidocr 引擎识别，图片按原编号顺序排列。可用任意编辑器 Ctrl+F 搜索关键词。\n\n")
    f.write(f"## 速览（共 {len(FILES)} 张图，{total_lines} 行文字）\n\n")
    f.write("\n".join(summary) + "\n\n---\n\n")
    f.write("\n".join(sections))

print(f"DONE: 已生成 {out_path}（{len(FILES)} 张图，{total_lines} 行文字）")
