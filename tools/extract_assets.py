#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Extrae el arte REAL del PDF oficial «Acción Mutante: El Juego de Rol» (nada inventado) y lo prepara para Foundry VTT:
- Retratos compuestos con su máscara suave (`smask`) sobre fondo de papel antes de convertir a RGB.
- Tokens circulares 400×400 generados ANTES de estampar `marca.esquina(...)` en el retrato (regla de la casa).
- Figuras de cuerpo entero recortadas sobre lienzo transparente con sombra para `MR- Dirección`.
- Planos limpios sin maquetación de página («El Zigurat», «La Trampa Hidráulica», «Sistema Lácteo») y escenas de campaña.
- Iconos vectoriales ranciapocalípticos para cada categoría de ítem y movida.
"""
import io
import sys
from pathlib import Path

import fitz
from PIL import Image, ImageChops, ImageDraw, ImageFilter

sys.path.insert(0, "/Volumes/Datos_Dock/FoundryVTT/Trabajo LOGO/marca")
import marca  # noqa: E402

PDF_PATH = "/Volumes/Datos_Dock/Rol/01 Sistemas de juego/Colección de sistemas/Acción Mutante/Accion_Mutante.pdf"
RAIZ = Path(__file__).resolve().parent.parent
ASSETS = RAIZ / "assets"
for sub in ("retratos", "tokens", "figuras", "escenas", "mapas", "iconos", "fichas", "ui"):
    (ASSETS / sub).mkdir(parents=True, exist_ok=True)

PAPEL = (243, 239, 230)
OSCURO = (24, 22, 22)
ROJO_AM = (196, 30, 36)
VERDE_AM = (108, 168, 28)
AMBAR_AM = (212, 136, 18)


def extraer_rgba(doc, xref, smask_override=None):
    """Extrae un xref del PDF aplicando su máscara suave (smask) como canal alfa ANTES de cualquier conversión RGB."""
    info = doc.extract_image(xref)
    im = Image.open(io.BytesIO(info["image"])).convert("RGB")
    out = im.convert("RGBA")
    smask = smask_override if smask_override is not None else info.get("smask", 0)
    if smask:
        m_info = doc.extract_image(smask)
        m = Image.open(io.BytesIO(m_info["image"])).convert("L")
        if m.size != im.size:
            m = m.resize(im.size, Image.LANCZOS)
        out.putalpha(m)
    return out


def componer_sobre(im_rgba, color=PAPEL):
    """Compone una imagen RGBA sobre un color sólido antes de pasar a RGB (evita siluetas negras)."""
    bg = Image.new("RGBA", im_rgba.size, color + (255,))
    bg.alpha_composite(im_rgba.convert("RGBA"))
    return bg.convert("RGB")


def guardar_webp(im, destino, calidad=88):
    destino = Path(destino)
    destino.parent.mkdir(parents=True, exist_ok=True)
    im.save(destino, "WEBP", quality=calidad, method=6)


def crear_token_circular(im_rgba, destino, color_aro=ROJO_AM, caja=None, color_fondo=PAPEL):
    """Genera el token circular 400×400 ANTES de estampar la marca de agua en el retrato."""
    L = 400
    src = im_rgba.convert("RGBA")
    # Recorta a la caja no transparente si tiene alfa real
    ext = src.getchannel("A").getextrema()
    if ext[0] < 245:
        bb = src.getchannel("A").point(lambda v: 255 if v > 25 else 0).getbbox()
        if bb:
            src = src.crop(bb)
    w, h = src.size
    if caja is None:
        lado = min(w, int(h * 0.65)) if h > w * 1.25 else min(w, h)
        x0 = max(0, (w - lado) // 2)
        y0 = 0
        caja = (x0, y0, min(w, x0 + lado), min(h, y0 + lado))
    rec = src.crop(caja).resize((L, L), Image.LANCZOS)
    if color_fondo is not None:
        fondo = Image.new("RGBA", (L, L), color_fondo + (255,))
        rec = Image.alpha_composite(fondo, rec)
    mask = Image.new("L", (L * 3, L * 3), 0)
    ImageDraw.Draw(mask).ellipse((36, 36, L * 3 - 36, L * 3 - 36), fill=255)
    mask = mask.resize((L, L), Image.LANCZOS)
    out = Image.new("RGBA", (L, L), (0, 0, 0, 0))
    out.paste(rec, (0, 0), ImageChops.multiply(mask, rec.getchannel("A")))
    dr = ImageDraw.Draw(out)
    dr.ellipse((8, 8, L - 8, L - 8), outline=(18, 18, 20, 255), width=10)
    dr.ellipse((12, 12, L - 12, L - 12), outline=color_aro + (245,), width=5)
    out = marca.discreta(out, 329, 329, 17)
    guardar_webp(out, destino, 88)


def crear_figura_cuerpo(im_rgba, destino):
    """Genera figura recortada de cuerpo entero sobre fondo transparente con sombra para MR- Dirección."""
    src = im_rgba.convert("RGBA")
    bb = src.getchannel("A").point(lambda v: 255 if v > 25 else 0).getbbox()
    if bb:
        src = src.crop(bb)
    sw, sh = src.size
    H = 900
    W = max(550, min(1200, round(H * 0.90 * sw / max(1, sh) / 0.86)))
    esc = min((W * 0.86) / max(1, sw), (H * 0.90) / max(1, sh))
    nw, nh = max(1, int(sw * esc)), max(1, int(sh * esc))
    s = src.resize((nw, nh), Image.LANCZOS)
    lienzo = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sombra = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(sombra).ellipse((W // 2 - int(nw * 0.35), H - 52, W // 2 + int(nw * 0.35), H - 14), fill=(0, 0, 0, 125))
    lienzo = Image.alpha_composite(lienzo, sombra.filter(ImageFilter.GaussianBlur(9)))
    capa = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    capa.paste(s, ((W - nw) // 2, H - 26 - nh), s)
    lienzo = Image.alpha_composite(lienzo, capa)
    lienzo = marca.discreta(lienzo, W // 2, H - 30, 18)
    guardar_webp(lienzo, destino, 88)


def crear_retrato(im_rgba, destino, color_fondo=PAPEL):
    """Compone retrato vertical sobre fondo de papel y aplica marca.esquina."""
    src = im_rgba.convert("RGBA")
    ext = src.getchannel("A").getextrema()
    if ext[0] < 245:
        bb = src.getchannel("A").point(lambda v: 255 if v > 25 else 0).getbbox()
        if bb:
            src = src.crop(bb)
    sw, sh = src.size
    W, H = 600, 750
    esc = min((W * 0.92) / max(1, sw), (H * 0.94) / max(1, sh))
    nw, nh = max(1, int(sw * esc)), max(1, int(sh * esc))
    s = src.resize((nw, nh), Image.LANCZOS)
    lienzo = Image.new("RGBA", (W, H), color_fondo + (255,))
    capa = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    capa.paste(s, ((W - nw) // 2, H - nh), s)
    lienzo = Image.alpha_composite(lienzo, capa).convert("RGB")
    lienzo = marca.esquina(lienzo)
    guardar_webp(lienzo, destino, 86)


def procesar_personaje(doc, slug, xref, smask=0, aro=ROJO_AM, con_figura=True):
    im_rgba = extraer_rgba(doc, xref, smask if smask else None)
    # 1. Token circular ANTES de aplicar la marca de agua al retrato
    crear_token_circular(im_rgba, ASSETS / "tokens" / f"{slug}.webp", color_aro=aro)
    # 2. Figura transparente si tiene canal alfa
    if con_figura and im_rgba.getchannel("A").getextrema()[0] < 245:
        crear_figura_cuerpo(im_rgba, ASSETS / "figuras" / f"{slug}.webp")
    # 3. Retrato con marca en esquina
    crear_retrato(im_rgba, ASSETS / "retratos" / f"{slug}.webp")


def generar_iconos():
    """Genera iconos limpios en WebP con la paleta ranciapocalíptica para categorías de objetos."""
    iconos = {
        "emblema-am": (ROJO_AM, "AM"),
        "cat-arma-cuerpo": (ROJO_AM, "CAC"),
        "cat-arma-fuego": (ROJO_AM, "TIRO"),
        "cat-explosivo": (AMBAR_AM, "BUM"),
        "cat-armadura": (VERDE_AM, "PROT"),
        "cat-equipo": (OSCURO, "ÚTIL"),
        "cat-municion": (AMBAR_AM, "BALA"),
        "cat-droga": (VERDE_AM, "DOSIS"),
        "cat-flipada": (VERDE_AM, "FLIP"),
        "cat-tara": (ROJO_AM, "TARA"),
        "cat-concepto": (OSCURO, "PJ"),
        "cat-vehiculo": (AMBAR_AM, "BUGA"),
        "cat-nave": (ROJO_AM, "NAVE"),
        "cat-comando": (ROJO_AM, "CMD")
    }
    for nombre, (color, texto) in iconos.items():
        L = 256
        im = Image.new("RGBA", (L, L), PAPEL + (255,))
        dr = ImageDraw.Draw(im)
        dr.rectangle((10, 10, L - 10, L - 10), fill=color + (255,), outline=OSCURO + (255,), width=8)
        dr.rectangle((22, 22, L - 22, L - 22), outline=PAPEL + (255,), width=3)
        # Estrella / aspa mutante central
        dr.line((46, 46, L - 46, L - 46), fill=PAPEL + (90,), width=6)
        dr.line((L - 46, 46, 46, L - 46), fill=PAPEL + (90,), width=6)
        im_rgb = marca.esquina(im.convert("RGB"))
        guardar_webp(im_rgb, ASSETS / "iconos" / f"{nombre}.webp", 88)


def main():
    doc = fitz.open(PDF_PATH)
    print("Extrayendo personajes pregenerados («Los de Fidelkastro»)...")
    pregenerados = [
        ("fidel", 662, 660),
        ("la-jenny", 704, 702),
        ("mbaka-fataki", 737, 735),
        ("el-mierdas", 763, 761),
        ("paqui-y-paca", 803, 801),
        ("sor-citroena", 834, 832),
    ]
    for slug, xref, smask in pregenerados:
        procesar_personaje(doc, slug, xref, smask, aro=VERDE_AM, con_figura=True)

    print("Extrayendo penejotas, opresores, comandos rivales y bichos del manual...")
    penejotas_arte = [
        ("ramon-yarritu", 229, 226, ROJO_AM),
        ("donato-el-mekes", 2600, 2598, ROJO_AM),
        ("gladiadores-punkis", 2589, 0, AMBAR_AM),
        ("androide-s-tir-a2", 2622, 2620, ROJO_AM),
        ("patricia-y-alex", 2663, 0, VERDE_AM),
        ("cayetana-orujo", 2693, 0, ROJO_AM),
        ("la-laganas", 2771, 0, VERDE_AM),
        ("mariano-y-gran-gato", 2868, 0, ROJO_AM),
        ("maderos-estandar", 1753, 0, ROJO_AM),
        ("antidisturbios-elite", 1777, 0, ROJO_AM),
        ("mercenarios", 1846, 1844, AMBAR_AM),
        ("pijos-opresores", 1907, 0, AMBAR_AM),
        ("despojos-violentos", 1949, 0, ROJO_AM),
        ("trapichero-espabilado", 1989, 1987, AMBAR_AM),
        ("piratas-espaciales", 2067, 2065, ROJO_AM),
        ("mineros-locos-axturias", 2070, 0, ROJO_AM),
        ("bichos-mutantes", 2111, 0, ROJO_AM),
        ("orden-carlsagan", 2146, 0, AMBAR_AM),
        ("comando-hijas-taigeto", 2223, 0, VERDE_AM),
    ]
    for slug, xref, smask, aro in penejotas_arte:
        procesar_personaje(doc, slug, xref, smask, aro=aro, con_figura=bool(smask))

    print("Extrayendo planos limpios y escenas de campaña...")
    # Portada
    pm_portada = doc[0].get_pixmap(dpi=160)
    im_portada = marca.esquina(Image.frombytes("RGB", (pm_portada.width, pm_portada.height), pm_portada.samples))
    guardar_webp(im_portada, ASSETS / "escenas" / "portada.webp", 88)

    # Plano 1: El Zigurat (Templo del Gran Gato) - xref 2826 limpio
    im_zigurat = componer_sobre(extraer_rgba(doc, 2826))
    im_zigurat = marca.esquina(im_zigurat)
    guardar_webp(im_zigurat, ASSETS / "mapas" / "mapa-zigurat.webp", 90)

    # Plano 2: La Trampa Hidráulica (pág. 197 del PDF, xref 2852 con smask 2851)
    im_trampa = componer_sobre(extraer_rgba(doc, 2852, 2851), color=PAPEL)
    im_trampa = marca.esquina(im_trampa)
    guardar_webp(im_trampa, ASSETS / "mapas" / "mapa-trampa-hidraulica.webp", 90)

    # Mapa del Sistema Lácteo (doble página 210–211, xrefs 3046 y 3050 unidos sin costuras)
    im_sl_izq = componer_sobre(extraer_rgba(doc, 3046))
    im_sl_der = componer_sobre(extraer_rgba(doc, 3050))
    h_sl = min(im_sl_izq.height, im_sl_der.height)
    im_sl = Image.new("RGB", (im_sl_izq.width + im_sl_der.width, h_sl))
    im_sl.paste(im_sl_izq.crop((0, 0, im_sl_izq.width, h_sl)), (0, 0))
    im_sl.paste(im_sl_der.crop((0, 0, im_sl_der.width, h_sl)), (im_sl_izq.width, 0))
    im_sl = marca.esquina(im_sl)
    guardar_webp(im_sl, ASSETS / "mapas" / "mapa-sistema-lacteo.webp", 88)

    # Escenas de ambiente sin texto de página (dobles páginas de apertura de capítulo e ilustraciones panorámicas)
    escenas_dobles = [
        ("escena-neobilbao-rekalde", 841, 844),
        ("escena-mansion-orujo", 1468, 1472),
        ("escena-planeta-axturias", 2564, 2568),
    ]
    for slug, x1, x2 in escenas_dobles:
        a = componer_sobre(extraer_rgba(doc, x1))
        b = componer_sobre(extraer_rgba(doc, x2))
        h = min(a.height, b.height)
        doble = Image.new("RGB", (a.width + b.width, h))
        doble.paste(a.crop((0, 0, a.width, h)), (0, 0))
        doble.paste(b.crop((0, 0, b.width, h)), (a.width, 0))
        doble = marca.esquina(doble)
        guardar_webp(doble, ASSETS / "escenas" / f"{slug}.webp", 86)

    escenas_panoramicas = [
        ("escena-bar-patxi-zirimiri", 2589),
        ("escena-tuneles-metro", 1570),
        ("escena-espaciopuerto-sestao", 2044),
        ("escena-combate-mutante", 1208),
    ]
    for slug, xref in escenas_panoramicas:
        im_pan = marca.esquina(componer_sobre(extraer_rgba(doc, xref)))
        guardar_webp(im_pan, ASSETS / "escenas" / f"{slug}.webp", 86)

    # Fichas oficiales en blanco del manual (págs. 212 y 213, xrefs 3055 y 3059)
    guardar_webp(marca.esquina(componer_sobre(extraer_rgba(doc, 3055))), ASSETS / "fichas" / "ficha-oficial-pejota.webp", 88)
    guardar_webp(marca.esquina(componer_sobre(extraer_rgba(doc, 3059))), ASSETS / "fichas" / "ficha-oficial-comando.webp", 88)

    print("Generando iconos de categorías...")
    generar_iconos()
    print("[OK] Arte, retratos, tokens, figuras, mapas y escenas extraídos con éxito.")


if __name__ == "__main__":
    main()
