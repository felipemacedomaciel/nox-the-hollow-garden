"""Produce smaller copies of animation art for the mobile beta; originals stay intact."""
import json
import sys
from pathlib import Path
from PIL import Image

site = Path(sys.argv[1]).resolve()
assets = site / "assets"
variants = {}
original_pixels = compact_pixels = 0

def divisor(path):
    # Only animation frames and backgrounds whose renderers use logical dimensions.
    if any(part in ("sources", "fontes", "references", "arquivos-originais", "arte-antiga") for part in path.parts):
        return 1
    p = path.as_posix()
    if p.startswith("assets/mobs/fase-1/") and path.name == "atlas.png":
        return 2
    if p.startswith(("assets/mobs/fase-2/", "assets/mobs/fase-3/")):
        return 4 if "/efeitos" not in p else 2
    if p.startswith(("assets/bosses/axolote/Nox-Axolote-Boss-V1/bosses/",
                     "assets/bosses/axolote/Nox-Axolote-Boss-V1/effects/",
                     "assets/bosses/campanario/caranguejo-do-sino/",
                     "assets/bosses/fase-3/")):
        return 4
    if p.startswith(("assets/bosses/jardineiro-oco/animacoes/",
                     "assets/bosses/sequestrador/skeletal/",
                     "assets/personagens/abertura/",
                     "assets/personagens/abismo-carmesim/",
                     "assets/personagens/nox/",
                     "assets/personagens/progressao/",
                     "assets/habilidades/sangue-corrompido/",
                     "assets/cenarios/polimento/")):
        return 2
    if p == "assets/cenarios/abismo-carmesim/abyss-background-v3.png":
        return 2
    return 1

for file in sorted(assets.rglob("*.png")):
    rel = file.relative_to(site)
    factor = divisor(rel)
    if factor == 1:
        continue
    with Image.open(file) as im:
        w, h = im.size
        # Exact integer division keeps frame origins and atlas geometry unchanged.
        while factor > 1 and (w % factor or h % factor or min(w, h) // factor < 64):
            factor //= 2
        if factor == 1:
            continue
        destination = site / "mobile-art" / rel
        destination.parent.mkdir(parents=True, exist_ok=True)
        im.convert("RGBA").resize((w // factor, h // factor), Image.Resampling.LANCZOS).save(destination, optimize=True)
        variants[rel.as_posix()] = factor
        original_pixels += w*h
        compact_pixels += (w//factor)*(h//factor)

if not variants:
    raise RuntimeError("Nenhum asset mobile foi gerado")
(site / "src" / "mobile-art-map.js").write_text(
    "globalThis.NoxCompactArtMap=" + json.dumps(variants, separators=(",", ":")) + ";\n",
    encoding="utf-8")
print(f"Arte mobile: {len(variants)} arquivos; RGBA estimado {original_pixels*4/2**20:.1f} -> {compact_pixels*4/2**20:.1f} MiB nos arquivos convertidos.")
