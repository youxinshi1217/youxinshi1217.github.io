import copy
import shutil
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.subset import Subsetter, Options

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "_originals" / "fonts-src"
OUT = ROOT / "public" / "fonts"
OLD = ROOT / "_originals" / "fonts-old"

FIRST_TEXTS = [
    "梁家睿",
    "AI × IoT 探索者 / 准大一学生",
    "从兴趣探索，到 AI × IoT 的工程实践",
    "我如何从对 AI 的兴趣出发，逐步学习大模型与物联网，并透过一个个实践项目持续成长。",
    "一个记录真实学习与成长轨迹的 AI × IoT 档案",
    "查看我的成长轨迹",
    "体验 AI 探索台",
    "@liangjiarui",
    "Online",
    "联系我",
    "AI × IoT 成长档案",
]

ASCII = set(chr(c) for c in range(32, 127))
PUNCT = set("，。、；：？！“”‘’（）《》【】「」『』—…·×→←↑↓©®™°±≈≤≥")


def extract(paths):
    chars = set()
    for p in paths:
        chars.update(p.read_text(encoding="utf-8"))
    return chars


def unicode_range(chars):
    cps = sorted(ord(c) for c in chars if ord(c) > 0x20)
    ranges = []
    start = prev = None
    for cp in cps:
        if start is None:
            start = prev = cp
        elif cp == prev + 1:
            prev = cp
        else:
            ranges.append((start, prev))
            start = prev = cp
    if start is not None:
        ranges.append((start, prev))
    return ", ".join(f"U+{a:X}" if a == b else f"U+{a:X}-{b:X}" for a, b in ranges)


def subset_font(base, out, chars):
    font = copy.deepcopy(base)
    opts = Options()
    opts.layout_features = ["*"]
    opts.hinting = False
    subsetter = Subsetter(options=opts)
    subsetter.populate(text="".join(sorted(chars)))
    subsetter.subset(font)
    font.flavor = "woff2"
    out.parent.mkdir(parents=True, exist_ok=True)
    font.save(out)
    print(f"{out.relative_to(ROOT)} -> {out.stat().st_size / 1024:.1f} KB")


def main():
    src_files = (
        list((ROOT / "src").rglob("*.js"))
        + list((ROOT / "src").rglob("*.jsx"))
        + list((ROOT / "src").rglob("*.css"))
        + [ROOT / "index.html"]
    )
    all_chars = extract(src_files) | ASCII | PUNCT
    first_chars = set("".join(FIRST_TEXTS)) | ASCII | PUNCT
    rest_chars = all_chars - first_chars

    first_range = unicode_range(first_chars)
    rest_range = unicode_range(rest_chars)

    fonts = [
        ("NotoSansSC-var.ttf", "noto-sans-sc", None),
        ("NotoSerifSC-600.woff2", "noto-serif-sc-600", 600),
        ("NotoSerifSC-700.woff2", "noto-serif-sc-700", 700),
    ]
    for src_name, out_name, weight in fonts:
        base = TTFont(SRC / src_name)
        subset_font(base, OUT / "first" / f"{out_name}.woff2", first_chars)
        subset_font(base, OUT / "rest" / f"{out_name}.woff2", rest_chars)

    if OLD.exists():
        shutil.rmtree(OLD)
    OLD.mkdir(parents=True, exist_ok=True)
    for p in list(OUT.glob("*.woff2")):
        shutil.move(str(p), str(OLD / p.name))

    css = []
    def add(family, file, weight, rng):
        css.append(
            f'@font-face {{\n'
            f'  font-family: "{family}";\n'
            f'  src: url("/fonts/{file}") format("woff2");\n'
            f'  font-weight: {weight};\n'
            f'  font-style: normal;\n'
            f'  font-display: swap;\n'
            f'  unicode-range: {rng};\n'
            f'}}\n'
        )
    add("Noto Sans SC", "first/noto-sans-sc.woff2", "100 900", first_range)
    add("Noto Serif SC", "first/noto-serif-sc-600.woff2", "600", first_range)
    add("Noto Serif SC", "first/noto-serif-sc-700.woff2", "700", first_range)
    add("Noto Sans SC", "rest/noto-sans-sc.woff2", "100 900", rest_range)
    add("Noto Serif SC", "rest/noto-serif-sc-600.woff2", "600", rest_range)
    add("Noto Serif SC", "rest/noto-serif-sc-700.woff2", "700", rest_range)
    (ROOT / "src" / "fonts.css").write_text("".join(css), encoding="utf-8")
    print("first chars:", len(first_chars), "rest chars:", len(rest_chars))
    print("fonts.css:", (ROOT / "src" / "fonts.css").stat().st_size, "bytes")


if __name__ == "__main__":
    main()
