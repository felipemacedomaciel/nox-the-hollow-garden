"""Optional art tool (Python + Pillow), never required by the game.

Reads only the preserved default sheets and writes the worn game variant.
All poses, dimensions and alpha silhouettes stay aligned with existing physics.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
# Near lens: center x/y, radius x/y; far lens center; nose center.
POSES = {
    "idle": [(183, 180, 27, 27, 252, 182, 230, 201),
             (182, 176, 27, 27, 250, 179, 229, 197),
             (183, 180, 27, 27, 252, 182, 230, 201),
             (183, 180, 27, 27, 251, 182, 230, 201)],
    "walk": [(183, 180, 27, 27, 252, 182, 230, 201),
             (183, 181, 27, 27, 251, 183, 230, 202),
             (183, 179, 27, 27, 251, 181, 230, 200),
             (185, 174, 27, 27, 253, 177, 232, 195)],
    "run": [(199, 178, 28, 27, 266, 180, 245, 199),
            (199, 184, 28, 27, 266, 187, 245, 206),
            (197, 187, 28, 27, 264, 190, 243, 209),
            (199, 185, 28, 27, 266, 187, 245, 206)],
    "jump": [(183, 205, 27, 27, 253, 207, 231, 226),
             (189, 148, 28, 27, 256, 151, 236, 170),
             (189, 158, 28, 27, 255, 162, 235, 180),
             (184, 218, 28, 27, 251, 221, 230, 240)],
}
SCALE = 3


def worn(frame, pose, blink=False):
    # Faded fabric and ear membranes, without crushing the readable highlights.
    pixels = []
    source_pixels = frame.get_flattened_data() if hasattr(frame, "get_flattened_data") else frame.getdata()
    for r, g, b, a in source_pixels:
        gray = r * 0.25 + g * 0.5 + b * 0.25
        r, g, b = [int(v * 0.68 + gray * 0.32) for v in (r, g, b)]
        if b > r * 1.3 and b > g * 1.3:
            b = int(b * 0.77)
            g = int(g * 0.92)
        elif r > g * 1.45 and r > b * 1.05:
            r, b = int(r * 0.84), int(b * 0.91)
        pixels.append((r, g, b, a))
    frame.putdata(pixels)
    image = frame.resize((320 * SCALE, 350 * SCALE), Image.Resampling.LANCZOS)
    layer = Image.new("RGBA", image.size)
    d = ImageDraw.Draw(layer)
    x, y, rx, ry, fx, fy, nx, ny = pose

    def line(points, color, width):
        d.line([(round(a * SCALE), round(b * SCALE)) for a, b in points],
               fill=color, width=round(width * SCALE), joint="curve")

    def polygon(points, color):
        d.polygon([(round(a * SCALE), round(b * SCALE)) for a, b in points], fill=color)

    # Eyelids sit inside, not on top of, the spectacle rims.
    for cx, cy, radx, rady, near in [(x, y, rx, ry, True), (fx, fy, 11, 23, False)]:
        lid = Image.new("RGBA", image.size)
        ld = ImageDraw.Draw(lid)
        cut = 9 if blink else 0
        y1, y2 = (cy - 15 + cut, cy + 1 + cut) if near else (cy + 1 + cut, cy - 12 + cut)
        points = [(cx-radx-2, cy-rady-2), (cx+radx+2, cy-rady-2),
                  (cx+radx+2, y2), (cx-radx-2, y1)]
        ld.polygon([(a*SCALE, b*SCALE) for a, b in points], fill="#39323f")
        ld.line([((cx-radx-2)*SCALE, y1*SCALE), ((cx+radx+2)*SCALE, y2*SCALE)],
                fill="#17151e", width=4*SCALE)
        mask = Image.new("L", image.size)
        ImageDraw.Draw(mask).ellipse(((cx-radx)*SCALE, (cy-rady)*SCALE,
                                     (cx+radx)*SCALE, (cy+rady)*SCALE), fill=255)
        lid.putalpha(Image.composite(lid.getchannel("A"), Image.new("L", image.size), mask))
        image = Image.alpha_composite(image, lid)

    # A chipped rim and one branched lens fracture, consistent across all poses.
    crack = [(x-17, y-22), (x-9, y-10), (x-13, y+1), (x-7, y+14), (x-10, y+22)]
    line(crack, "#24202dcc", 3.2)
    line(crack, "#c1bdb0cf", 1.3)
    line([(x-13, y+1), (x-1, y-3), (x+5, y+2)], "#b3b4a3b8", 1.2)
    line([(x-31, y-14), (x-28, y-7)], "#1b1724", 5)
    line([(x-32, y-15), (x-29, y-13)], "#b7aca0", 1.5)
    # Old cheek scars and a tired lower-eye shadow. No blood or glowing cracks.
    line([(x-38, y+21), (x-29, y+27)], "#9b7e817f", 2)
    line([(x-40, y+27), (x-32, y+32)], "#8b74797f", 1.5)
    # Replace the open, cheerful mouth with a tight, asymmetrical grimace.
    mouth_mask = Image.new("L", image.size)
    ImageDraw.Draw(mouth_mask).ellipse(
        ((nx-26)*SCALE, (ny+7)*SCALE, (nx+18)*SCALE, (ny+32)*SCALE), fill=255)
    mouth = Image.new("RGBA", image.size, "#292430")
    mouth.putalpha(mouth_mask.filter(ImageFilter.GaussianBlur(1.2*SCALE)))
    image = Image.alpha_composite(image, mouth)
    line([(nx-14, ny+18), (nx-4, ny+15), (nx+6, ny+16), (nx+11, ny+20)], "#100f17", 3)
    line([(nx-11, ny+24), (nx+2, ny+25)], "#514351", 1.4)
    # A repaired scarf seam just below the chin.
    line([(nx-48, ny+42), (nx-29, ny+48)], "#78878b98", 1.4)
    for delta in [0, 6, 12]:
        line([(nx-47+delta, ny+40+delta/3), (nx-49+delta, ny+45+delta/3)], "#a2a49b98", 1)
    image = Image.alpha_composite(image, layer).resize((320, 350), Image.Resampling.LANCZOS)
    # Preserve alpha byte-for-byte: the retouch cannot create floating pixels.
    image.putalpha(frame.getchannel("A"))
    return image


def main():
    for name, poses in POSES.items():
        source = Image.open(ROOT / "assets/personagens/nox/original" / f"nox-{name}.png").convert("RGBA")
        assert source.size == (1280, 350)
        output = Image.new("RGBA", source.size)
        for i, pose in enumerate(poses):
            # Replace the smiling closed-eye blink with a weary half-blink.
            original = 0 if name == "idle" and i == 2 else i
            frame = source.crop((original * 320, 0, (original+1) * 320, 350))
            retouched = worn(frame, pose, name == "idle" and i == 2)
            retouched.putalpha(source.crop((i * 320, 0, (i+1) * 320, 350)).getchannel("A"))
            output.paste(retouched, (i * 320, 0))
        output.save(ROOT / "assets/personagens/nox/atual" / f"nox-{name}.png", optimize=True)
    preview = Image.new("RGBA", (640, 350), "#14232a")
    preview.alpha_composite(Image.open(ROOT / "assets/personagens/nox/original/nox-idle.png").crop((0, 0, 320, 350)), (0, 0))
    preview.alpha_composite(Image.open(ROOT / "assets/personagens/nox/atual/nox-idle.png").crop((0, 0, 320, 350)), (320, 0))
    preview.convert("RGB").save(ROOT / "artifacts/nox-before-after.png")


if __name__ == "__main__":
    main()
