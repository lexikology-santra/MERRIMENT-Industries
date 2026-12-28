"""Re-renders the client's M (same outline) as glossy emerald and light green. Needs mark-clear.webp."""
from PIL import Image, ImageChops, ImageDraw, ImageFilter

SRC, OUT = 'public/images/company/mark-clear.webp', 'public/images/company/mark-emerald.webp'
logo = Image.open(SRC).convert('RGBA')
S = 2  # work at double size so the edges stay smooth
logo = logo.resize((logo.width * S, logo.height * S), Image.LANCZOS)
W, H = logo.size
alpha = logo.getchannel('A')
# the two greens differ clearly in the red channel
light = ImageChops.multiply(logo.getchannel('R').point(lambda v: 255 if v > 60 else 0), alpha)
dark = ImageChops.subtract(alpha, light)


def gradient(stops):
    """Diagonal gradient through (position, colour) stops."""
    size = int((W * W + H * H) ** 0.5)
    ramp = Image.new('RGB', (1, size))
    for y in range(size):
        t = y / (size - 1)
        (a, c1), (b, c2) = next((p, q) for p, q in zip(stops, stops[1:]) if t <= q[0])
        ramp.putpixel((0, y), tuple(round(u + (v - u) * (t - a) / (b - a)) for u, v in zip(c1, c2)))
    wide = ramp.resize((size, size)).rotate(32, Image.BICUBIC)
    left, top = (size - W) // 2, (size - H) // 2
    return wide.crop((left, top, left + W, top + H))


def gloss(mask, stops):
    face = gradient(stops)
    soft = mask.filter(ImageFilter.GaussianBlur(5 * S))
    for dx, colour, strength in ((5 * S, (235, 255, 240), 1.6), (-5 * S, (0, 30, 18), 1.5)):
        # the part of the shape that its own shifted blur does not cover is the lit (or shaded) edge
        edge = ImageChops.subtract(mask, ImageChops.offset(soft, dx, dx)).point(lambda v: min(255, int(v * strength)))
        face = Image.composite(Image.new('RGB', (W, H), colour), face, edge)
    face = face.convert('RGBA')
    face.putalpha(mask)
    return face


out = Image.new('RGBA', (W, H))
out.alpha_composite(gloss(dark, [(0, (64, 214, 150)), (.3, (4, 120, 78)), (.52, (2, 84, 56)), (.66, (22, 160, 108)), (1, (1, 62, 42))]))
out.alpha_composite(gloss(light, [(0, (236, 255, 170)), (.34, (158, 222, 48)), (.56, (104, 178, 22)), (.7, (206, 247, 110)), (1, (88, 150, 14))]))
out.resize((W // S, H // S), Image.LANCZOS).save(OUT, quality=92, method=6)
print(out.size)
