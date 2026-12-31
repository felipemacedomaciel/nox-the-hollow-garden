"""Generate review contact sheets from actual Nox browser audit captures."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import json, sys
folder=Path(sys.argv[1] if len(sys.argv)>1 else "artifacts/auditoria-geral")
report=json.loads((folder/"report.json").read_text(encoding="utf-8"))
records=report["records"]
font=ImageFont.truetype("C:/Windows/Fonts/arial.ttf", 16)
small=ImageFont.truetype("C:/Windows/Fonts/arial.ttf", 13)
for phase in range(1,5):
    items=[r for r in records if r["item"]["chapter"]==phase]
    for batch in range(0,len(items),8):
        group=items[batch:batch+8]
        thumb_w=620; thumb_h=349; columns=2; height=thumb_h+54
        sheet=Image.new("RGB",(columns*thumb_w,((len(group)+1)//2)*height),"#10131a")
        draw=ImageDraw.Draw(sheet)
        for index,r in enumerate(group):
            src=Image.open(folder/(r["name"]+".png")).convert("RGB"); src.thumbnail((thumb_w,thumb_h))
            x=(index%2)*thumb_w;y=(index//2)*height
            sheet.paste(src,(x,y))
            draw.text((x+8,y+thumb_h+4),f"{r['name']} | {r['item']['title']}",font=font,fill="#efe9d6")
            flags=r["dom"]; warning="; ".join(["overflow "+k["sel"] for k in flags if k["overflow"]]+["overlap "+str(a) for a in r["overlaps"]])
            draw.text((x+8,y+thumb_h+25),warning[:85] or "Screenshot real da sala",font=small,fill="#e7a6a7" if warning else "#a2b6a5")
        sheet.save(folder/f"phase-{phase}-sheet-{batch//8+1}.jpg",quality=90)
