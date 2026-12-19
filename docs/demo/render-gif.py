#!/usr/bin/env python3
"""Transforme docs/demo/transcript.json (produit par run-demo.py) en GIF animé de terminal.

Usage : python3 docs/demo/render-gif.py [--in transcript.json] [--out docs/assets/demo.gif]
Dépendance : Pillow (pip install pillow). Police : DejaVu Sans Mono si présente.
"""
import json, os, re, argparse, textwrap
from PIL import Image, ImageDraw, ImageFont

ap = argparse.ArgumentParser()
here = os.path.dirname(os.path.abspath(__file__))
ap.add_argument('--lang', choices=['en', 'fr'], default='en')
ap.add_argument('--in', dest='inp', default=None)
ap.add_argument('--out', default=None)
a = ap.parse_args()
a.inp = a.inp or os.path.join(here, f'transcript-{a.lang}.json')
a.out = a.out or os.path.join(here, '..', 'assets', 'demo.gif' if a.lang == 'en' else 'demo-fr.gif')

W, H = 1000, 600
PAD, BAR = 22, 38
FS, LH = 15, 22
BG, WIN, FG = (11, 15, 25), (17, 24, 39), (226, 232, 240)
COL = {'dim': (148, 163, 184), 'green': (74, 222, 128), 'red': (248, 113, 113), 'cyan': (103, 232, 249),
       'yellow': (250, 204, 21), 'magenta': (232, 121, 249), 'fg': FG, 'note': (125, 211, 252)}
ANSI = {'31': 'red', '32': 'green', '33': 'yellow', '36': 'cyan', '35': 'magenta', '2': 'dim'}

def font(bold=False):
    for p in (['/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'] if bold else []) + ['/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf']:
        if os.path.exists(p): return ImageFont.truetype(p, FS)
    return ImageFont.load_default()
F, FB = font(), font(True)
CW = F.getlength('M')
MAXC = int((W - 2 * PAD) // CW)

def segments(line, base='fg'):
    """Découpe une ligne ANSI en [(texte, couleur, gras)]."""
    out, color, bold, pos = [], base, False, 0
    for m in re.finditer(r'\x1b\[(\d+)m', line):
        if m.start() > pos: out.append((line[pos:m.start()], color, bold))
        code = m.group(1)
        if code == '0': color, bold = base, False
        elif code == '1': bold = True
        elif code in ANSI: color = ANSI[code]
        pos = m.end()
    if pos < len(line): out.append((line[pos:], color, bold))
    return out

def wrap(segs):
    """Coupe une ligne trop longue en plusieurs lignes, en gardant les couleurs."""
    lines, cur, n = [], [], 0
    for text, color, bold in segs:
        for word in re.split(r'(\s+)', text):
            if not word: continue
            if n + len(word) > MAXC and n > 0 and not word.isspace():
                lines.append(cur); cur, n = [('  ', color, bold)], 2
            if word.isspace() and n == 2 and cur and cur[0][0] == '  ' and len(cur) == 1: continue
            cur.append((word, color, bold)); n += len(word)
    lines.append(cur)
    return lines

def frame(buf, cursor=False, title='my-app — kit-vibe-agentique'):
    img = Image.new('RGB', (W, H), BG)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([8, 8, W - 8, H - 8], radius=12, fill=WIN)
    for i, c in enumerate([(248, 113, 113), (250, 204, 21), (74, 222, 128)]):
        d.ellipse([26 + i * 20, 22, 38 + i * 20, 34], fill=c)
    tw = F.getlength(title)
    d.text(((W - tw) / 2, 19), title, font=F, fill=COL['dim'])
    rows = int((H - BAR - PAD * 2) // LH)
    view = buf[-rows:]
    y = BAR + PAD
    for li, line in enumerate(view):
        x = PAD
        for text, color, bold in line:
            d.text((x, y), text, font=FB if bold else F, fill=COL.get(color, FG))
            x += F.getlength(text)
        if cursor and li == len(view) - 1:
            d.rectangle([x + 1, y + 3, x + CW - 1, y + LH - 3], fill=FG)
        y += LH
    return img

data = json.load(open(a.inp))
buf, frames = [], []
def push(img, ms): frames.append((img, ms))

push(frame(buf, cursor=True), 600)
for step in data['steps']:
    kind = step['kind']
    if kind == 'note':
        if buf: buf.append([])
        for l in wrap([('# ' + step['cmd'], 'note', False)]): buf.append(l)
        push(frame(buf), 900)
        continue
    prefix = [('$ ', 'green', True)] if kind == 'shell' else [('agent › ', 'magenta', True), ('Bash(', 'dim', False)]
    cmd = step['cmd']
    suffix = [(')', 'dim', False)] if kind == 'agent' else []
    for i in range(0, len(cmd) + 1, 2):
        buf.append(prefix + [(cmd[:i], 'fg', False)])
        push(frame(buf, cursor=True), 45)
        buf.pop()
    buf.append(prefix + [(cmd, 'fg', False)] + suffix)
    push(frame(buf), 350)
    for raw in step['out']:
        base = 'red' if kind == 'agent' else 'fg'
        segs = segments(raw, base)
        if kind == 'agent' and raw and not raw.startswith('-') and not raw.startswith(('Run ', 'Lancer ')):
            segs = [('✖ hook: ', 'red', True)] + segs
        for l in wrap(segs or [('', 'fg', False)]): buf.append(l)
        push(frame(buf), 110)
    push(frame(buf, cursor=True), 1300 if kind == 'agent' else 1000)
push(frame(buf, cursor=True), 3500)

# GIF : palette commune, images identiques fusionnées.
pal = frames[-1][0].convert('P', palette=Image.ADAPTIVE, colors=96)
imgs, durs = [], []
for img, ms in frames:
    q = img.quantize(palette=pal, dither=Image.Dither.NONE)
    if imgs and q.tobytes() == imgs[-1].tobytes():
        durs[-1] += ms; continue
    imgs.append(q); durs.append(ms)
os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
imgs[0].save(a.out, save_all=True, append_images=imgs[1:], duration=durs, loop=0, optimize=True, disposal=1)
print(f'{len(imgs)} images, {sum(durs)/1000:.1f} s → {a.out} ({os.path.getsize(a.out)//1024} Ko)')
