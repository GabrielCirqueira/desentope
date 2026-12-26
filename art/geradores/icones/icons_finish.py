"""Acabamento dos ícones: cor mais viva, contorno claro e sombra; gera também a silhueta dos raros.
Uso: python art/geradores/icones/icons_finish.py [pasta de saída]"""
import os, sys, glob, json, tempfile
from PIL import Image, ImageFilter, ImageEnhance, ImageChops, ImageDraw

HERE = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))  # art/
DEST = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', 'public', 'icons', '3d')
RAW = os.environ.get('RAW') or os.path.join(tempfile.gettempdir(), 'icones-brutos')
N, OUT_PX = 512, 256


def grow(a, r):
    "alarga a forma com canto redondo: borra e corta"
    k = a.point(lambda v: 255 if v > 90 else 0)
    for _ in range(r // 4): k = k.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.6)).point(lambda v: 255 if v > 118 else 0)
    return k.filter(ImageFilter.GaussianBlur(1.3))


def flat(color, mask):
    im = Image.new('RGBA', mask.size, color + (0,)); im.putalpha(mask); return im


def finish(im, locked=False, big=False):
    im = im.convert('RGBA'); box = im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox(); im = im.crop(box)
    k = (N - 74) / max(im.size); im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    c = Image.new('RGBA', (N, N)); c.paste(im, ((N - im.width) // 2, (N - im.height) // 2 - 3)); a = c.getchannel('A')
    edge = grow(a, 16)
    if locked:
        body = flat((74, 82, 94), a); ring = flat((112, 122, 136), edge)
        out = Image.alpha_composite(ring, body)
    else:
        rgb = ImageEnhance.Contrast(ImageEnhance.Color(c.convert('RGB')).enhance(1.18)).enhance(1.06).point(lambda v: min(255, int(v * 1.05)))
        rgb = rgb.convert('RGBA'); rgb.putalpha(a)
        sh = ImageChops.offset(edge, 0, 7).filter(ImageFilter.GaussianBlur(4)).point(lambda v: int(v * .38))
        out = Image.alpha_composite(Image.alpha_composite(flat((16, 20, 28), sh), flat((255, 252, 243), edge)), rgb)
    return out if big else out.resize((OUT_PX, OUT_PX), Image.LANCZOS)


n = 0
for f in sorted(glob.glob(os.path.join(RAW, '*', '*.png'))):
    g, name = f.split(os.sep)[-2:]; name = name[:-4]; im = Image.open(f)
    for sub, lock in [(g, False)] + ([('rares-locked', True)] if g == 'rares' else []):
        p = os.path.join(DEST, sub, name + '.webp'); os.makedirs(os.path.dirname(p), exist_ok=True)
        finish(im, lock).save(p, quality=88, method=6, exact=False); n += 1

# áreas: duas peças típicas, uma atrás da outra
for name, (back, front) in json.load(open(os.path.join(HERE, 'geradores', 'icones', 'icons_3d.json')))['areas'].items():
    A, B = [finish(Image.open(os.path.join(RAW, m + '.png')), big=True) for m in (back, front)]
    c = Image.new('RGBA', (N, N)); s = int(N * .66); A = A.resize((s, s), Image.LANCZOS); c.alpha_composite(A, (N - s, 0))
    s = int(N * .74); B = B.resize((s, s), Image.LANCZOS); c.alpha_composite(B, (0, N - s))
    p = os.path.join(DEST, 'areas', name + '.webp'); os.makedirs(os.path.dirname(p), exist_ok=True); c.resize((OUT_PX, OUT_PX), Image.LANCZOS).save(p, quality=88, method=6); n += 1
print(n, 'ícones em', DEST)
