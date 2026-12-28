import sys
import json

def main():
    if len(sys.argv) < 2:
        print("用法: ocr.py <图片路径>")
        sys.exit(1)
    path = sys.argv[1]
    try:
        from rapidocr_onnxruntime import RapidOCR
    except Exception as e:
        print(f"[错误] 无法加载 OCR 引擎: {e}")
        sys.exit(2)

    engine = RapidOCR()
    result, _ = engine(path)
    if result is None or len(result) == 0:
        print("[OCR] 未识别到任何文字")
        return

    lines = [box[1] for box in result]
    # 纯文本结果（念给我听用）
    print("=== OCR 识别出的文字 ===")
    print("\n".join(lines))
    print(f"\n=== 共 {len(lines)} 行 ===")

    # 结构化结果（含坐标，便于后续定位）
    structured = [{"text": box[1], "score": round(float(box[2]), 3)} for box in result]
    with open(path + ".ocr.json", "w", encoding="utf-8") as f:
        json.dump(structured, f, ensure_ascii=False, indent=2)
    print(f"[已保存结构化结果到] {path}.ocr.json")

if __name__ == "__main__":
    main()
