#!/usr/bin/env python3
"""Inline src/ (CSS, JS, fonts) into one HTML file. The page plays song.mp3 from its own folder.

Usage:  python3 rap-battle/build.py
Output: rap-battle/destruction-vs-digestion.html
"""
import base64
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT / "src"
OUT = ROOT / "destruction-vs-digestion.html"

JS_ORDER = [
    "core.js",
    "audio.js",
    "art-god.js",
    "art-comic.js",
    "panels.js",
    "scenes.js",
    "script.js",
    "sync.js",
    "main.js",
]

FONTS = [
    ("Cinzel", 700, "cinzel-latin-700-normal.woff2"),
    ("Cinzel", 900, "cinzel-latin-900-normal.woff2"),
    ("Comic Neue", 700, "comic-neue-latin-700-normal.woff2"),
    ("Bangers", 400, "bangers-latin-400-normal.woff2"),
]


def font_css():
    out = []
    for family, weight, fname in FONTS:
        data = base64.b64encode((SRC / "fonts" / fname).read_bytes()).decode()
        out.append(
            "@font-face{font-family:'%s';font-weight:%d;font-style:normal;font-display:block;"
            "src:url(data:font/woff2;base64,%s) format('woff2')}" % (family, weight, data)
        )
    return "\n".join(out)


def main():
    shell = (SRC / "index.html").read_text()
    css = (SRC / "style.css").read_text()
    js = "\n".join(
        "/* ---- %s ---- */\n%s" % (name, (SRC / name).read_text()) for name in JS_ORDER
    )
    html = (
        shell.replace("/*__FONTS__*/", font_css())
        .replace("/*__CSS__*/", css)
        .replace("//__JS__", js)
    )
    OUT.write_text(html)
    print("wrote %s (%.1f KB)" % (OUT.relative_to(ROOT.parent), len(html.encode()) / 1024))


if __name__ == "__main__":
    main()
