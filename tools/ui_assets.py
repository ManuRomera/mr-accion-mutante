#!/usr/bin/env python3
"""Recursos de interfaz de MR- Acción Mutante sacados del manual (texturas, banda roja, iconos de resultado)
y genéricos propios (sin retrato, categorías). Salida en assets/ui y assets/iconos."""
import io, sys, fitz
import numpy as np
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

RAIZ = Path(__file__).resolve().parent.parent
PDF = "/Volumes/Datos_Dock/Rol/01 Sistemas de juego/Colección de sistemas/Acción Mutante/Accion_Mutante.pdf"
UI = RAIZ / "assets" / "ui"; ICO = RAIZ / "assets" / "iconos"; RET = RAIZ / "assets" / "retratos"; TOK = RAIZ / "assets" / "tokens"
for d in (UI, ICO, RET, TOK): d.mkdir(parents=True, exist_ok=True)
doc = fitz.open(PDF)
FUENTES = RAIZ / "assets" / "fuentes"


def xref(x, sm=None):
    pix = fitz.Pixmap(doc, x)
    if pix.n - pix.alpha > 3: pix = fitz.Pixmap(fitz.csRGB, pix)
    if sm:
        try: pix = fitz.Pixmap(pix, fitz.Pixmap(doc, sm))
        except Exception: pass
    return Image.open(io.BytesIO(pix.tobytes("png"))).convert("RGBA")


def smask_de(x):
    for p in doc:
        for im in p.get_images(full=True):
            if im[0] == x: return im[1]
    return None


def manchas():
    """Salpicaduras grises del libro (texturas con alfa) para ensuciar el papel."""
    out = []
    for x in (505, 511, 542, 548, 566, 572, 1075, 1081):
        try: out.append(xref(x, smask_de(x)))
        except Exception: pass
    return out


def papel(nombre, base, tinta, alfa, lado=900, semilla=3):
    rng = np.random.default_rng(semilla)
    a = np.ones((lado, lado, 3)) * np.array(base, float)
    ruido = rng.normal(0, 1, (lado // 3, lado // 3))
    ruido = np.array(Image.fromarray(((ruido - ruido.min()) / np.ptp(ruido) * 255).astype("uint8")).resize((lado, lado), Image.BICUBIC).filter(ImageFilter.GaussianBlur(2))) / 255
    a = a * (0.94 + 0.08 * ruido[..., None])
    im = Image.fromarray(np.clip(a, 0, 255).astype("uint8")).convert("RGBA")
    for i, m in enumerate(manchas()):
        m = m.copy(); m.thumbnail((int(lado * .75), int(lado * .75)))
        r, g, b, al = m.split()
        yy, xx = np.mgrid[0:m.height, 0:m.width]
        rad = np.sqrt(((xx - m.width / 2) / (m.width / 2)) ** 2 + ((yy - m.height / 2) / (m.height / 2)) ** 2)
        pluma = np.clip(1.25 - rad, 0, 1) ** 1.5
        al = Image.fromarray((np.asarray(al, float) * pluma * alfa).astype("uint8"))
        col = Image.new("RGBA", m.size, tinta + (0,)); col.putalpha(al)
        for dx in (0, -lado):  # repetir en el borde para que la textura case
            for dy in (0, -lado):
                x = int(rng.integers(0, lado)) + dx; y = int(rng.integers(0, lado)) + dy
                im.alpha_composite(col, (x % lado + (dx), y % lado + (dy))) if False else im.alpha_composite(col, (max(-m.width + 1, min(lado - 1, x)), max(-m.height + 1, min(lado - 1, y))))
    im.convert("RGB").save(UI / nombre, quality=82)


def banda():
    b = xref(1041, smask_de(1041))
    b.save(UI / "banda-roja.webp")
    c = xref(1357, smask_de(1357)); c.save(UI / "banda-roja-corta.webp")
    r = xref(1132, smask_de(1132)); r.save(UI / "raya-roja.webp")
    s = xref(596, smask_de(596)); s.save(UI / "salpicadura.webp")
    g = xref(1035, smask_de(1035)); g.save(UI / "banda-gris.webp")


def iconos_resultado():
    p = doc[75]
    rs = [d["rect"] for d in p.get_drawings() if d["rect"].x1 < 150 and d["rect"].width < 40]
    rs.sort(key=lambda r: r.y0); grupos = []
    for r in rs:
        if grupos and r.y0 < grupos[-1].y1 + 4: grupos[-1] |= r
        else: grupos.append(fitz.Rect(r))
    for n, g in zip(["exito", "casi", "ups", "desastre"], grupos[:4]):
        pix = p.get_pixmap(dpi=600, clip=g + (-1, -1, 1, 1))
        A = np.asarray(Image.open(io.BytesIO(pix.tobytes("png"))).convert("RGB")).astype(int)
        al = np.clip((215 - A.mean(axis=2)) * 2.0, 0, 255).astype("uint8")
        o = Image.fromarray(np.dstack([np.full_like(al, 255), np.full_like(al, 255), np.full_like(al, 255), al]))
        o = o.crop(o.getbbox()); o.thumbnail((160, 160)); o.save(UI / f"res-{n}.webp")


def emblema():
    e = xref(229, smask_de(229)); e.thumbnail((512, 512)); e.save(ICO / "emblema-am.webp")
    return e


def generico(destino, texto, fondo=(29, 24, 24), lado=512, circulo=False):
    em = Image.open(ICO / "emblema-am.webp").convert("RGBA")
    im = Image.new("RGBA", (lado, lado), fondo + (255,))
    pap = Image.open(UI / "papel-oscuro.webp").convert("RGBA").resize((lado, lado))
    im = Image.blend(im, pap, .5)
    g = em.copy(); g.thumbnail((int(lado * .62), int(lado * .62)))
    im.alpha_composite(g, ((lado - g.width) // 2, int(lado * .12)))
    d = ImageDraw.Draw(im)
    f = ImageFont.truetype(str(FUENTES / "Anton-Regular.ttf"), int(lado * .1))
    w = d.textlength(texto, font=f)
    d.text(((lado - w) / 2, lado * .78), texto, font=f, fill=(236, 230, 218))
    if circulo:
        m = Image.new("L", (lado, lado), 0); ImageDraw.Draw(m).ellipse((4, 4, lado - 4, lado - 4), fill=255)
        im.putalpha(m)
    im.save(destino)


CATS = {"equipo": "ÚTIL", "arma-cuerpo": "ARMA", "arma-fuego": "ARMA", "municion": "MUNICIÓN", "explosivo": "EXPLOSIVO", "armadura": "PROTECCIÓN",
        "droga": "DROGA", "concepto": "CONCEPTO", "tara": "TARA", "tara-temporal": "TARA", "flipada": "FLIPADA", "vehiculo": "VEHÍCULO", "tabla": "TABLA"}

if __name__ == "__main__":
    papel("papel.webp", (242, 238, 228), (110, 104, 96), .13)
    papel("papel-oscuro.webp", (31, 28, 27), (150, 140, 128), .09, semilla=5)
    banda(); iconos_resultado(); emblema()
    for k, t in CATS.items():
        if not (ICO / f"cat-{k}.webp").exists() or k in CATS:
            generico(ICO / f"cat-{k}.webp", t, lado=256)
    generico(RET / "sin-retrato.webp", "SIN RETRATO")
    generico(TOK / "sin-retrato.webp", "", circulo=True, lado=400)
    print("ok", sorted(p.name for p in UI.iterdir()))


def macros():
    """Iconos de las macros: papel quemado con un dibujo del libro y su nombre."""
    from PIL import ImageFont
    f = ImageFont.truetype(str(FUENTES / "Anton-Regular.ttf"), 34)
    for k, dib, txt in (("chequeo", "res-exito", "CHEQUEO"), ("panel", None, "DEJOTA"), ("creador", "res-ups", "CREAR"), ("cierre", "res-desastre", "FIN")):
        im = Image.open(UI / "papel-oscuro.webp").convert("RGBA").resize((256, 256))
        d = ImageDraw.Draw(im)
        d.rectangle((0, 0, 255, 255), outline=(179, 25, 31, 255), width=10)
        if dib:
            g = Image.open(UI / f"{dib}.webp").convert("RGBA"); g.thumbnail((150, 150))
        else:
            g = Image.open(ICO / "emblema-am.webp").convert("RGBA"); g.thumbnail((150, 150))
        im.alpha_composite(g, ((256 - g.width) // 2, 26))
        w = d.textlength(txt, font=f); d.text(((256 - w) / 2, 192), txt, font=f, fill=(242, 238, 228))
        im.convert("RGB").save(ICO / f"macro-{k}.webp", quality=90)


if __name__ == "__main__" and "macros" in sys.argv:
    macros()
