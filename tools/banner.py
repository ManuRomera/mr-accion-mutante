#!/usr/bin/env python3
"""Genera docs/img/banner.webp (1600x560), docs/img/social.png (1280x640) y vistas previas
siguiendo el estándar visual exacto de MR- (mr-wages-of-sin, mr-bruja, mr-entre-ruinas)."""
import io
import pathlib
import shutil
from PIL import Image, ImageDraw, ImageFilter, ImageFont

R = pathlib.Path(__file__).resolve().parent.parent
PORTADA_SRC = R / "assets" / "escenas" / "portada.webp"
LOGO_MARFIL = pathlib.Path("/Volumes/Datos_Dock/FoundryVTT/Data/modules/mr-nadir/brand/MR_11_Formal_Marfil_Transparente.png")
DOCS_IMG = R / "docs" / "img"
DOCS_IMG.mkdir(parents=True, exist_ok=True)

def fnt(path, size, index=0):
    try:
        return ImageFont.truetype(path, size, index=index)
    except Exception:
        return ImageFont.load_default()

def render_banner(out_path: pathlib.Path, W: int, H: int):
    # Fondo base desde la portada
    if PORTADA_SRC.exists():
        im_portada = Image.open(PORTADA_SRC).convert("RGB")
        # Recorte panorámico centrado
        pw, ph = im_portada.size
        target_ratio = W / H
        if pw / ph > target_ratio:
            new_w = int(ph * target_ratio)
            left = (pw - new_w) // 2
            im_portada = im_portada.crop((left, 0, left + new_w, ph))
        else:
            new_h = int(pw / target_ratio)
            top = (ph - new_h) // 2
            im_portada = im_portada.crop((0, top, pw, top + new_h))
        bg = im_portada.resize((W, H), Image.Resampling.LANCZOS).filter(ImageFilter.GaussianBlur(1))
    else:
        bg = Image.new("RGB", (W, H), (24, 16, 16))

    dark_overlay = Image.new("RGB", (W, H), (16, 10, 10))
    bg = Image.blend(bg, dark_overlay, 0.45)

    # Halo rojo rabioso en el centro-derecha estilo punk/fanzine
    halo = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    hd = ImageDraw.Draw(halo)
    cx_halo = int(W * 0.72)
    hd.ellipse((cx_halo - int(H * 0.6), -int(H * 0.2), cx_halo + int(H * 0.6), int(H * 1.2)), fill=(180, 20, 20, 150))
    halo = halo.filter(ImageFilter.GaussianBlur(40))
    bg_rgba = Image.alpha_composite(bg.convert("RGBA"), halo)
    bg = bg_rgba.convert("RGB")

    # Degradado izquierdo oscuro estilo MR-
    sombra = Image.new("L", (W, H), 0)
    sd = ImageDraw.Draw(sombra)
    lim = int(W * 0.70)
    for x in range(lim):
        sd.line([(x, 0), (x, H)], fill=int(245 * (1 - x / lim) ** 1.3))

    sombra_r = Image.new("L", (W, H), 0)
    sdr = ImageDraw.Draw(sombra_r)
    for x in range(int(W * 0.80), W):
        rel = max(0.0, (x - W * 0.80) / (W * 0.20))
        sdr.line([(x, 0), (x, H)], fill=int(190 * (rel ** 1.3)))

    bg.paste((14, 10, 10), mask=sombra)
    bg.paste((14, 10, 10), mask=sombra_r)

    d = ImageDraw.Draw(bg)
    x0 = int(W * 0.046)

    f_kicker = fnt("/System/Library/Fonts/Avenir Next Condensed.ttc", int(H * 0.038), 2)
    f_title = fnt("/System/Library/Fonts/Supplemental/DIN Condensed Bold.ttf", int(H * 0.24), 0)
    f_sub = fnt("/System/Library/Fonts/Avenir Next Condensed.ttc", int(H * 0.058), 2)
    f_tag = fnt("/System/Library/Fonts/Avenir Next.ttc", int(H * 0.034), 5)

    d.text(
        (x0, int(H * 0.12)),
        "NOSOLOROL · JOSÉ LOMO & MANUEL J. SUEIRO · ACCIÓN MUTANTE EL JUEGO DE ROL",
        font=f_kicker,
        fill=(235, 175, 45),
    )
    d.text((x0, int(H * 0.20)), "ACCIÓN MUTANTE", font=f_title, fill=(245, 240, 235))

    y_rule = int(H * 0.56)
    d.rectangle([x0, y_rule, x0 + int(W * 0.095), y_rule + max(3, int(H * 0.008))], fill=(210, 30, 30))

    d.text(
        (x0, int(H * 0.61)),
        "SISTEMA COMPLETO Y CAMPAÑA RANCIAPOCALÍPTICA PARA FOUNDRY VTT",
        font=f_sub,
        fill=(230, 75, 60),
    )
    d.text(
        (x0, int(H * 0.72)),
        "Ineptitud & Precariedad · ¡A cien! · Fichas con Vista Oficial · Asistente · Panel del Dejota · 3 Aventuras · Foundry VTT v13 | v14",
        font=f_tag,
        fill=(215, 220, 225),
    )

    if LOGO_MARFIL.exists():
        mono = Image.open(LOGO_MARFIL).convert("RGBA")
        mono.thumbnail((int(W * 0.15), int(H * 0.25)), Image.Resampling.LANCZOS)
        lx = W - mono.width - int(W * 0.035)
        ly = int(H * 0.07)
        bg.paste(mono, (lx, ly), mono)

    if out_path.suffix.lower() == ".webp":
        bg.save(out_path, "WEBP", quality=90)
    else:
        bg.save(out_path, "PNG", optimize=True)

def main():
    render_banner(DOCS_IMG / "banner.webp", 1600, 560)
    render_banner(DOCS_IMG / "social.png", 1280, 640)

    previews = {
        "escenas/portada.webp": "foundry-portada.webp",
        "escenas/escena-bar-patxi-zirimiri.webp": "foundry-bar.webp",
        "escenas/escena-mansion-orujo.webp": "foundry-mansion.webp",
        "escenas/mapa-zigurat.webp": "foundry-zigurat.webp",
        "fichas/ficha-pejota-oficial.webp": "foundry-ficha-pejota.webp",
        "fichas/ficha-comando-oficial.webp": "foundry-ficha-comando.webp"
    }
    for src_rel, dst_name in previews.items():
        src = R / "assets" / src_rel
        if src.exists():
            shutil.copy2(src, DOCS_IMG / dst_name)
    print("Banners y vistas previas generados en docs/img/")

if __name__ == "__main__":
    main()
