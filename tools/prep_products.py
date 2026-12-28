"""Product pictures for the #products showcase, in three sizes so the page never blurs or shrinks big images live.

Transparent PNG/WebP (whole product, no background): save as public/images/cutouts/<name>.webp or .png and add
<name> to CUTOUTS. Close-up photo of a pile: save as public/images/products/<name>.webp and add it to DISHES;
it is served in a sample dish. Then run `python tools/prep_products.py <name>` and set img: '<name>' in src/home/range.js.
"""
import sys
from multiprocessing import Pool
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent / 'public/images'
OUT = ROOT / 'cutouts'
CUTOUTS = ['alphonso-mango', 'cavendish-banana', 'pomegranate-bhagwa', 'thompson-seedless-grapes']
# name: centre x, centre y, radius of the part of the photo that fills the dish
DISHES = {'green-cardamom': (.5, .5, .4), 'red-chilli-teja-s17': (.55, .45, .4), 'red-onion': (.5, .52, .41),
          'turmeric-fingers': (.52, .5, .38), 'yellow-maize': (.5, .56, .36), '1121-basmati-rice': (.5, .6, .3),
          'arabica-plantation-a-washed': (.5, .5, .46), 'robusta-cherry-ab-green-coffee': (.5, .5, .42),
          'toor-dal-pigeon-peas': (.5, .5, .43)}
N, TILT, WELL = 1800, .8, .87


def dish(name):
    cx, cy, r = DISHES[name]
    im = Image.open(ROOT / 'products' / f'{name}.webp').convert('RGB')
    w = im.width
    r_out = r / WELL
    food = np.asarray(im.crop([int(w * v) for v in (cx - r_out, cy - r_out * TILT, cx + r_out, cy + r_out * TILT)]).resize((N, int(N * TILT)), Image.LANCZOS)).astype(float)
    h = food.shape[0]
    y, x = np.mgrid[-1:1:h * 1j, -1:1:N * 1j]
    rad, lit = np.hypot(x, y), (-x - 1.5 * y) / 1.8  # light from the upper left
    step = lambda e, s: np.clip((e - rad) / s + .5, 0, 1)
    wall = np.clip((rad - WELL + .16 + .1 * lit) / .2, 0, 1) ** 1.6  # shadow the wall throws on the pile
    food *= (1 - .72 * wall)[..., None]
    t = np.clip((rad - WELL) / (1 - WELL), 0, 1)
    bevel = np.where(t < .55, -lit * .16, lit * .2) + .1 * np.sin(np.pi * t)
    rim = np.array([222, 214, 198]) * (.86 + bevel)[..., None]
    well = step(WELL, .008)[..., None]
    rgb = food * well + rim * (1 - well)
    return Image.fromarray(np.dstack([rgb.clip(0, 255), step(.995, .006) * 255]).astype('uint8'), 'RGBA')


def save(name):
    src = next((p for p in (OUT / f'{name}.png', OUT / f'{name}.webp') if p.exists()), None)
    im = dish(name) if name in DISHES else Image.open(src).convert('RGBA')
    im = im.crop(im.getchannel('A').point(lambda v: 255 * (v > 20)).getbbox())
    im.thumbnail((900, 900), Image.LANCZOS)
    sq = Image.new('RGBA', (900, 900))
    sq.paste(im, ((900 - im.width) // 2, 900 - im.height))
    soft = Image.new('RGBA', (160, 160))
    soft.paste(sq.resize((130, 130), Image.LANCZOS), (15, 15))
    soft = soft.convert('RGBa').filter(ImageFilter.GaussianBlur(3.2)).convert('RGBA')  # premultiplied: no dark fringe
    for sub, pic in (('l', sq), ('s', sq.resize((360, 360), Image.LANCZOS)), ('b', soft)):
        (OUT / sub).mkdir(exist_ok=True)
        pic.save(OUT / sub / f'{name}.webp', quality=80)


if __name__ == '__main__':
    with Pool(4) as pool:
        pool.map(save, sys.argv[1:] or [*CUTOUTS, *DISHES])
