#!/usr/bin/env python3
"""Banner del README y social.png: portada de Neobilbao, rótulo con las tipografías de las fichas y el logo MR."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

R = Path(__file__).resolve().parent.parent
F = R / "assets" / "fuentes"
LOGO = Path("/Volumes/Datos_Dock/FoundryVTT/Trabajo LOGO/assets")


def banner(w, h, destino):
    fondo = Image.open(R / "assets" / "escenas" / "portada.webp").convert("RGB")
    esc = max(w / fondo.width, h / fondo.height)
    fondo = fondo.resize((round(fondo.width * esc), round(fondo.height * esc)), Image.LANCZOS)
    fondo = fondo.crop(((fondo.width - w) // 2, (fondo.height - h) // 2, (fondo.width - w) // 2 + w, (fondo.height - h) // 2 + h)).convert("RGBA")
    velo = Image.new("RGBA", (w, h))
    dv = ImageDraw.Draw(velo)
    for x in range(w):  # oscuro a la izquierda para leer el rótulo
        a = int(225 * max(0, 1 - x / (w * .98)) ** .55)
        dv.line([(x, 0), (x, h)], fill=(13, 10, 10, a))
    im = Image.alpha_composite(fondo, velo)
    d = ImageDraw.Draw(im)
    m = int(h * .13)
    banda = Image.open(R / "assets" / "ui" / "banda-roja.webp").convert("RGBA").resize((int(w * .5), int(h * .14)))
    f_sup = ImageFont.truetype(str(F / "Anton-Regular.ttf"), int(h * .065))
    d.text((m, int(h * .12)), "NOSOLOROL · JOSÉ LOMO CON MANUEL J. SUEIRO", font=f_sup, fill=(255, 213, 107))
    f_tit = ImageFont.truetype(str(F / "Frijole-Regular.ttf"), int(h * .19))
    d.text((m, int(h * .24)), "Acción Mutante", font=f_tit, fill=(255, 255, 255), stroke_width=2, stroke_fill=(13, 10, 10))
    im.alpha_composite(banda, (m - int(h * .03), int(h * .58)))
    f_sub = ImageFont.truetype(str(F / "Anton-Regular.ttf"), int(h * .075))
    d.text((m + int(h * .03), int(h * .6)), "SISTEMA PARA FOUNDRY VTT", font=f_sub, fill=(255, 255, 255))
    f_m = ImageFont.truetype(str(F / "PermanentMarker-Regular.ttf"), int(h * .062))
    d.text((m, int(h * .8)), "El manual, Los de Fidelkastro y las tres aventuras", font=f_m, fill=(242, 238, 228))
    logo = next((p for p in (LOGO / "mr-logo-marfil.png", LOGO / "logo-marfil.png", LOGO / "mono.png") if p.exists()), None)
    if logo:
        lg = Image.open(logo).convert("RGBA"); lg.thumbnail((int(h * .42), int(h * .42)))
        im.alpha_composite(lg, (w - lg.width - m // 2, m // 2))
    im.convert("RGB").save(destino, quality=88)


if __name__ == "__main__":
    banner(1600, 560, R / "docs" / "img" / "banner.webp")
    banner(1280, 640, R / "docs" / "img" / "social.png")
