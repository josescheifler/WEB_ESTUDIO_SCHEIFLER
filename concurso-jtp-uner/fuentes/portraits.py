import os
from PIL import Image, ImageDraw, ImageOps

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "img")
# key: (file, center x, center y, side, ring color)
SPEC = {
    "comte": ("comte.jpg", 228, 135, 270, "2F6690"),
    "durkheim": ("durkheim.jpg", 188, 165, 240, "2F6690"),
    "dilthey": ("dilthey.jpg", 232, 190, 350, "D9822B"),
    "weber": ("weber.jpg", 222, 185, 300, "D9822B"),
    "kuhn": ("kuhn.jpg", 195, 240, 400, "1F4E3D"),
    "denzin": ("denzin.png", 131, 158, 235, "1F4E3D"),
}
S = 600  # output px
RING = 22
for key, (f, cx, cy, side, ring) in SPEC.items():
    im = Image.open(os.path.join(D, f)).convert("RGB")
    h = side / 2
    box = (int(cx - h), int(cy - h), int(cx + h), int(cy + h))
    box = (max(0, box[0]), max(0, box[1]), min(im.width, box[2]), min(im.height, box[3]))
    crop = im.crop(box)
    crop = ImageOps.grayscale(crop).convert("RGB")  # unify old and new photos
    crop = ImageOps.autocontrast(crop, cutoff=1)
    crop = crop.resize((S - 2 * RING, S - 2 * RING), Image.LANCZOS)
    out = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(out)
    d.ellipse((0, 0, S - 1, S - 1), fill="#" + ring)
    mask = Image.new("L", crop.size, 0)
    ImageDraw.Draw(mask).ellipse((0, 0, crop.width - 1, crop.height - 1), fill=255)
    out.paste(crop, (RING, RING), mask)
    out.save(os.path.join(D, "p_" + key + ".png"))

sheet = Image.new("RGBA", (200 * len(SPEC), 200), "white")
for i, k in enumerate(SPEC):
    sheet.paste(Image.open(os.path.join(D, "p_" + k + ".png")).resize((200, 200)), (i * 200, 0))
sheet.save(os.path.join(os.path.dirname(D), "render", "portraits_round.png"))
print("ok")
