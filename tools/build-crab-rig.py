# Regenerate pixel-derived sparse collision masks for the crab rig.
from pathlib import Path
import json
from PIL import Image
root = Path(__file__).resolve().parents[1]
p = root / "assets/bosses/campanario/caranguejo-do-sino"
m = json.loads((p / "manifest.json").read_text(encoding="utf-8"))
data = {}
for k, v in m["frames"].items():
    d = {key: v[key] for key in ("canvas", "pivot_px", "anchors_px", "alpha_bbox") if key in v}
    if k.startswith(("legs/", "body/", "core/", "chase/")) and "break/" not in k and "/death/" not in k:
        a = Image.open(p / k).convert("RGBA").getchannel("A")
        w, h = a.size
        step = 16
        small = a.resize((w // step, h // step), Image.Resampling.BOX)
        runs = []
        for y in range(small.height):
            start = None
            for x in range(small.width + 1):
                on = x < small.width and small.getpixel((x, y)) >= 110
                if on and start is None:
                    start = x
                if not on and start is not None:
                    runs.append([start * step, y * step, (x - start) * step, step])
                    start = None
        d["mask"] = runs
    if "attack-poses-05" in k:
        # Distal plate only; exclude the socket and upper arm.
        lo, hi, y0 = (198, 442, 307) if "front" in k else (220, 396, 337)
        if "right" in k:
            lo, hi = 512 - hi, 512 - lo
        d["surface"] = []
        for x in range(lo, hi, 8):
            ys = [y for y in range(y0, min(440, a.height)) if a.getpixel((x + 4, y)) > 180]
            if ys:
                d["surface"].append([x, ys[0], 8])
    data[k] = d
(root / "src/game/crab-rig.js").write_text(
    '(function(root){const data=' + json.dumps(data, separators=(",", ":")) +
    ';if(typeof module!=="undefined"&&module.exports)module.exports=data;else root.NoxCrabRig=data;})(globalThis);\n',
    encoding="utf-8",
)
