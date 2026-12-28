"""Turns the generated PNGs into the web images in public/images/story.

python tools/prep_story_images.py <folder with the PNGs>
"""
import sys
from pathlib import Path
from PIL import Image

SOURCES = {
    'hero-field': 'Golden Hour Fields and Distant Hills',
    'hero-farmers': 'Confident Indian Farmer Group Cutout',
    'hero-leaves': 'Soft Sunlit Green Foliage',
    'box-open': 'Fresh Produce Surrounding Open Kraft Box',
    'pack-half': 'Dewy Fruit Box Still Life',
    'pack-full': 'Organised Box of Fresh Fruit and Onions',
    'pack-closing': 'Partially Closed Box of Fresh Fruit',
    'pack-closed': 'Sealed Kraft Box with Green Band',
    'container-top': 'Weathered Green Shipping Container Roof',
    'container': 'Forest Green Shipping Container',
    'spreader': 'Industrial Yellow Crane Spreader Beam',
    'port': 'Twilight Container Port Reflections',
    'sea': 'Golden Light Over Tranquil Seas',
    'ship': 'Detailed Cargo Ship with Stacked Containers',
    'plane': 'Green-Tailed White Cargo Jumbo Jet',
}
# Trimmed to their content; the other cut-outs keep their frame, which Story.jsx positions against.
TRIM = {'container', 'container-top'}


src, out = Path(sys.argv[1]), Path(__file__).parent.parent / 'public/images/story'
out.mkdir(parents=True, exist_ok=True)
for name, title in SOURCES.items():
    img = Image.open(src / f'{title}.png')
    if name in TRIM:
        img = img.crop(img.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox())
    img.save(out / f'{name}.webp', quality=84, method=6)
    print(name, img.size)
