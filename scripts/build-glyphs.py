"""Rebuild lib/card/glyphs.ts, the letter shapes the card is drawn with.

An SVG inside an <img> can't load a web font, so the card carries its text as
outlines. This cuts the three styles the card uses out of app/fonts/mona-sans.woff2.

    pip install fonttools brotli
    python scripts/build-glyphs.py
"""

import json
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parent.parent
FONT = ROOT / "app/fonts/mona-sans.woff2"
OUT = ROOT / "lib/card/glyphs.ts"

STYLES = {
    "text": {"wght": 500, "wdth": 100},
    "strong": {"wght": 650, "wdth": 100},
    "figure": {"wght": 640, "wdth": 112},
}
CHARS = [chr(c) for c in range(0x20, 0x7F)] + ["\u2026"]


def outline(axes):
    font = instantiateVariableFont(TTFont(FONT), axes)
    scale = 1000 / font["head"].unitsPerEm
    glyphs, cmap = font.getGlyphSet(), font.getBestCmap()
    table = {}
    for char in CHARS:
        name = cmap[ord(char)]
        pen = SVGPathPen(glyphs, ntos=lambda v: str(round(v)))
        # Font outlines point up, SVG points down.
        glyphs[name].draw(TransformPen(pen, (scale, 0, 0, -scale, 0, 0)))
        table[char] = [round(glyphs[name].width * scale), pen.getCommands()]
    return table


data = {style: outline(axes) for style, axes in STYLES.items()}
OUT.write_text(
    "// Made by scripts/build-glyphs.py from Mona Sans (SIL Open Font License 1.1).\n"
    "// Each entry is [advance width, outline], on a 1000-unit em.\n\n"
    f"export type GlyphStyle = {' | '.join(json.dumps(s) for s in STYLES)};\n\n"
    "export const GLYPHS: Record<GlyphStyle, Record<string, [number, string]>> = "
    + json.dumps(data, ensure_ascii=False, indent=0, separators=(",", ":")).replace("[\n", "[").replace(",\n\"M", ",\"M").replace(",\n\"\"", ",\"\"").replace("\n]", "]")
    + ";\n",
    encoding="utf-8",
)
print(f"{OUT.relative_to(ROOT)}: {OUT.stat().st_size // 1024} KB")
