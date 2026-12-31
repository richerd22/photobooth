"""OG image + touch icon for The Photo Booth: enamel green, a curtain, a strip."""
import os, sys
from PIL import Image, ImageDraw, ImageFont
H = os.path.dirname(os.path.abspath(__file__)); OUT = os.environ.get("PHOTOBOOTH_OUT", "/home/claude/photobooth"); F = lambda n, s: ImageFont.truetype(f"{H}/ttf/{n}.ttf", int(s))
S = 2; W, HH = 1200 * S, 630 * S; im = Image.new("RGB", (W, HH), "#0f3b3a"); d = ImageDraw.Draw(im)
for i, x in enumerate(range(760 * S, 1010 * S, 17 * S)): d.rectangle((x, 0, x + 17 * S, HH), fill=("#b3261c", "#8f1d15", "#c8321f")[i % 3])
d.rectangle((1040 * S, 40 * S, 1150 * S, 590 * S), fill="#f3ead8")
for i in range(4):
    y = (52 + i * 134) * S; d.rectangle((1052 * S, y, 1138 * S, y + 122 * S), fill="#8d8d8d"); d.ellipse((1070 * S, y + 22 * S, 1120 * S, y + 82 * S), fill="#e4e4e4"); d.pieslice((1060 * S, y + 78 * S, 1130 * S, y + 170 * S), 180, 360, fill="#2b2b2b")
f = F("abril-fatface-latin-400-normal", 124 * S); d.text((84 * S, 70 * S), "The", font=f, fill="#f4efe2")
b = d.textbbox((84 * S, 208 * S), "Photo", font=f); d.rectangle((b[0] - 14 * S, b[1] - 10 * S, b[2] + 14 * S, b[3] + 14 * S), fill="#e6402f", outline="#ffd23f", width=5 * S); d.text((84 * S, 208 * S), "Photo", font=f, fill="#fff8e8")
d.text((84 * S, 352 * S), "Booth", font=f, fill="#f4efe2")
m = F("ibm-plex-mono-latin-600-normal", 23 * S); n = sys.argv[1] if len(sys.argv) > 1 else ""
d.text((88 * S, 556 * S), "COLD.FYI DEEP DIVE NO. 46" + (f"  -  {n} SOURCES" if n else ""), font=m, fill="#ffd23f")
im.resize((1200, 630), Image.LANCZOS).save(f"{OUT}/og.png")
ic = Image.new("RGB", (720, 720), "#0f3b3a"); d = ImageDraw.Draw(ic); d.rectangle((250, 40, 470, 680), fill="#f3ead8")
for i in range(4): d.rectangle((270, 60 + i * 152, 450, 196 + i * 152), fill="#1c1a17")
d.text((360, 128), "4", font=F("abril-fatface-latin-400-normal", 120), fill="#f3ead8", anchor="mm"); d.text((360, 280), "6", font=F("abril-fatface-latin-400-normal", 120), fill="#f3ead8", anchor="mm"); ic.resize((180, 180), Image.LANCZOS).save(f"{OUT}/apple-touch-icon.png"); print("og ok")
