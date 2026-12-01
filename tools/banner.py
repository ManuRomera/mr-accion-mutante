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


def tarjeta(destino):
    """Miniatura de la tarjeta del sistema en la pantalla de inicio de Foundry (310×200 en pantalla, a 3×)."""
    w, h = 930, 600
    fondo = Image.open(R / "assets" / "escenas" / "portada.webp").convert("RGB")
    esc = h / fondo.height * 1.05
    fondo = fondo.resize((round(fondo.width * esc), round(fondo.height * esc)), Image.LANCZOS)
    x0 = int(fondo.width * .62) - w // 2  # la estrella roja de la pared, a la derecha de la portada
    x0 = max(0, min(fondo.width - w, x0))
    im = fondo.crop((x0, fondo.height - h, x0 + w, fondo.height)).convert("RGBA")
    velo = Image.new("RGBA", (w, h)); dv = ImageDraw.Draw(velo)
    for y in range(h):  # arriba oscuro (allí pone Foundry el título) y un poco abajo (iconos)
        a = int(200 * max(0, 1 - y / (h * .45)) ** 1.3) + int(120 * max(0, (y - h * .8) / (h * .2)))
        dv.line([(0, y), (w, y)], fill=(13, 10, 10, min(235, a)))
    # Foundry ya oscurece la miniatura de la tarjeta: va sin velo propio
    im.convert("RGB").save(destino, quality=88)


def tarjeta_emblema(destino):
    """Miniatura de la tarjeta del sistema: el emblema entero sobre papel quemado, bajo la franja del título."""
    w, h = 930, 600
    im = Image.open(R / "assets" / "ui" / "papel-oscuro.webp").convert("RGBA").resize((w, w)).crop((0, 0, w, h))
    salp = Image.open(R / "assets" / "ui" / "salpicadura.webp").convert("RGBA")
    salp = salp.resize((int(h * 1.1), int(h * 1.1)))
    al = salp.split()[3].point(lambda v: int(v * .35)); salp.putalpha(al)
    im.alpha_composite(salp, (w - salp.width + 60, h - salp.height + 80))
    em = Image.open(R / "assets" / "iconos" / "emblema-am.webp").convert("RGBA")
    em.thumbnail((int(h * .62), int(h * .62)), Image.LANCZOS)
    im.alpha_composite(em, ((w - em.width) // 2, int(h * .33)))
    im.convert("RGB").save(destino, quality=90)


if __name__ == "__main__":
    tarjeta_emblema(R / "assets" / "ui" / "tarjeta-sistema.webp")
