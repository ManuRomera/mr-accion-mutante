#!/usr/bin/env python3
"""Arte de MR- Acción Mutante → assets/.
  · Láminas 2×2 de Codex (Trabajo AM/arte2/hojas, fondo magenta): retratos y tokens de penejotas, vehículos e iconos.
  · Escenas 16:9 de Codex (esc-*.png): fondos vacíos con la marca MR en la esquina y miniatura.
  · Figuras del libro (pregenerados y algunos penejotas) y planos del libro.
Uso: python3 tools/arte.py [--solo-libro]"""
import io, json, sys
from pathlib import Path
import fitz
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

RAIZ = Path(__file__).resolve().parent.parent
A = RAIZ / "assets"
HOJAS = Path("/Volumes/Datos_Dock/FoundryVTT/Trabajo AM/arte2")
PDF = "/Volumes/Datos_Dock/Rol/01 Sistemas de juego/Colección de sistemas/Acción Mutante/Accion_Mutante.pdf"
sys.path.insert(0, "/Volumes/Datos_Dock/FoundryVTT/Trabajo LOGO/marca")
import marca  # noqa: E402
for d in ("retratos", "tokens", "figuras", "vehiculos", "iconos", "escenas", "escenas/thumbs", "mapas", "mapas/thumbs"):
    (A / d).mkdir(parents=True, exist_ok=True)

FIGURAS_LIBRO = {"fidelkastro": 662, "mantecora": 704, "hdemei": 737, "golum": 763, "juliana": 803, "guiliver": 834,
                 "sor-teodosia": 1777, "perro-policia": 1753, "es-209": 1448, "vanesa-gordobil": 1907, "capitan-pirata": 2070, "mariano-r": 2868}


def quitar_magenta(im):
    a = np.asarray(im.convert("RGB")).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = (r > 140) & (b > 140) & (g < np.minimum(r, b) - 70)
    al = np.where(m, 0, 255).astype("uint8")
    al = np.asarray(Image.fromarray(al).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8)))
    # quitar el halo rosado del borde
    rgb = a.copy()
    borde = (al > 0) & (al < 255)
    rgb[borde, 0] = np.minimum(rgb[borde, 0], rgb[borde, 1] + 40); rgb[borde, 2] = np.minimum(rgb[borde, 2], rgb[borde, 1] + 40)
    out = Image.fromarray(np.dstack([rgb.astype("uint8"), al]), "RGBA")
    return out.crop(out.getbbox())


def quitar_blanco(im, tol=28):
    """Fondo blanco del libro → alfa, por relleno desde los bordes (no se come los blancos interiores)."""
    a = np.asarray(im.convert("RGB")).astype(int)
    blanco = (a.min(axis=2) > 255 - tol)
    # relleno desde los bordes con ImageDraw.floodfill sobre una máscara
    m = Image.fromarray(np.where(blanco, 255, 0).astype("uint8")).convert("L")
    m = m.point(lambda v: 128 if v else 0)
    w, h = m.size
    for x, y in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)] + [(i, 0) for i in range(0, w, 25)] + [(i, h - 1) for i in range(0, w, 25)] + [(0, j) for j in range(0, h, 25)] + [(w - 1, j) for j in range(0, h, 25)]:
        if m.getpixel((x, y)) == 128: ImageDraw.floodfill(m, (x, y), 255, thresh=0)
    fondo = np.asarray(m) == 255
    al = np.where(fondo, 0, 255).astype("uint8")
    al = np.asarray(Image.fromarray(al).filter(ImageFilter.GaussianBlur(0.7)))
    out = Image.fromarray(np.dstack([a.astype("uint8"), al]), "RGBA")
    return out.crop(out.getbbox())


def lienzo_cuadrado(im, lado, margen=0.06, abajo=False):
    c = Image.new("RGBA", (lado, lado), (0, 0, 0, 0))
    x = im.copy(); x.thumbnail((int(lado * (1 - 2 * margen)), int(lado * (1 - 2 * margen))), Image.LANCZOS)
    c.alpha_composite(x, ((lado - x.width) // 2, lado - x.height - int(lado * margen * .3) if abajo else (lado - x.height) // 2))
    return c


def busto(fig):
    """Recorte de cabeza y hombros de una figura de cuerpo entero."""
    w, h = fig.size
    lado = min(w, int(h * .42))
    al = np.asarray(fig.split()[3]); fila = np.nonzero(al.max(axis=1) > 20)[0]
    top = fila[0] if len(fila) else 0
    cols = np.nonzero(al[top:top + lado].max(axis=0) > 20)[0]
    cx = int(cols.mean()) if len(cols) else w // 2
    x0 = max(0, min(w - lado, cx - lado // 2))
    return fig.crop((x0, max(0, top - int(lado * .04)), x0 + lado, max(0, top - int(lado * .04)) + lado))


PAPEL_OSCURO = None


def token(im, nombre):
    global PAPEL_OSCURO
    if PAPEL_OSCURO is None:
        PAPEL_OSCURO = Image.open(A / "ui" / "papel-oscuro.webp").convert("RGBA").resize((400, 400))
    lado = 400
    base = PAPEL_OSCURO.copy()
    d = ImageDraw.Draw(base)
    b = lienzo_cuadrado(im, lado, 0.08, abajo=True)
    base.alpha_composite(b)
    m = Image.new("L", (lado, lado), 0); ImageDraw.Draw(m).ellipse((6, 6, lado - 6, lado - 6), fill=255)
    base.putalpha(m)
    aro = Image.new("RGBA", (lado, lado), (0, 0, 0, 0)); da = ImageDraw.Draw(aro)
    da.ellipse((6, 6, lado - 6, lado - 6), outline=(179, 25, 31, 255), width=14)
    da.ellipse((19, 19, lado - 19, lado - 19), outline=(20, 16, 16, 255), width=4)
    base.alpha_composite(aro)
    base = marca.discreta(base, 329, 329, 17)
    base.save(A / "tokens" / f"{nombre}.webp", quality=88)


def retrato(im, nombre, cuadrado=True):
    r = lienzo_cuadrado(im, 640, 0.04, abajo=True) if cuadrado else im
    r = marca.discreta(r, int(r.width * .78), int(r.height * .86), int(r.height * .035)) if cuadrado else r
    r.save(A / "retratos" / f"{nombre}.webp", quality=88)


def celdas(im):
    a = np.asarray(im.convert("RGB")).astype(int)
    h, w = a.shape[:2]
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = (r > 140) & (b > 140) & (g < np.minimum(r, b) - 70)
    def corte(eje, n):
        lleno = m.mean(axis=eje) > .97
        cand = [i for i in range(int(n * .3), int(n * .7)) if lleno[i]]
        return min(cand, key=lambda i: abs(i - n // 2)) if cand else n // 2
    cx, cy = corte(0, w), corte(1, h)
    for y0, y1 in ((0, cy), (cy, h)):
        for x0, x1 in ((0, cx), (cx, w)):
            yield im.crop((x0, y0, x1, y1))


def de_codex():
    hojas = json.loads((HOJAS / "hojas.json").read_text())
    n = 0
    for hj in hojas:
        f = HOJAS / "hojas" / f"{hj['hoja']}.png"
        if not f.exists():
            print("  falta", hj["hoja"]); continue
        im = Image.open(f).convert("RGB")
        for c, trozo in zip(hj["celdas"], celdas(im)):
            x = quitar_magenta(trozo)
            if min(x.size) < 60: print("  vacía", c["raw"]); continue
            k = c["raw"]
            if hj["tipo"] == "cri":
                retrato(x, k); token(x, k)
            elif hj["tipo"] == "veh":
                v = lienzo_cuadrado(x, 768, 0.04); v.save(A / "vehiculos" / f"{k}.webp", quality=88)
            else:
                v = lienzo_cuadrado(x, 256, 0.05); v.save(A / "iconos" / f"{k[4:]}.webp", quality=90)
            n += 1
    print("  codex:", n, "imágenes")


def escenas():
    for f in sorted((HOJAS / "hojas").glob("esc-*.png")):
        k = f.stem[4:]
        im = Image.open(f).convert("RGB")
        w = 2400; h = round(im.height * w / im.width)
        im = im.resize((w, h), Image.LANCZOS)
        im = marca.esquina(im)
        im.save(A / "escenas" / f"{k}.webp", quality=84)
        t = im.copy(); t.thumbnail((400, 400)); t.save(A / "escenas" / "thumbs" / f"{k}.webp", quality=80)
    print("  escenas:", len(list((A / "escenas").glob("*.webp"))))


def del_libro():
    doc = fitz.open(PDF)
    sm = {}
    for p in doc:
        for x in p.get_images(full=True): sm.setdefault(x[0], x[1])
    for k, x in FIGURAS_LIBRO.items():
        pix = fitz.Pixmap(doc, x)
        if pix.n - pix.alpha > 3: pix = fitz.Pixmap(fitz.csRGB, pix)
        if sm.get(x):
            try: pix = fitz.Pixmap(pix, fitz.Pixmap(doc, sm[x]))
            except Exception: pass
        im = Image.open(io.BytesIO(pix.tobytes("png"))).convert("RGBA")
        fig = quitar_blanco(im) if np.asarray(im.split()[3]).min() == 255 else im.crop(im.getbbox())
        fig = marca.hombro(fig) if hasattr(marca, "hombro") else fig
        fig.save(A / "figuras" / f"{k}.webp", quality=90)
        retrato(fig, k)
        token(fig if fig.width > fig.height * .8 else busto(fig), k)
    # planos
    def guarda_mapa(k, im):
        im = marca.esquina(im.convert("RGB"))
        im.save(A / "mapas" / f"{k}.webp", quality=86)
        t = im.copy(); t.thumbnail((400, 400)); t.save(A / "mapas" / "thumbs" / f"{k}.webp", quality=80)
    pg = doc[194].get_pixmap(dpi=220)
    guarda_mapa("mapa-zigurat", Image.open(io.BytesIO(pg.tobytes("png"))))
    for k, x in (("mapa-trampa-hidraulica", 2852), ("mapa-sistema-lacteo", 2026)):
        pix = fitz.Pixmap(doc, x)
        if pix.n - pix.alpha > 3: pix = fitz.Pixmap(fitz.csRGB, pix)
        im = Image.open(io.BytesIO(pix.tobytes("png"))).convert("RGB")
        if im.width < 1600: im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS)
        guarda_mapa(k, im)
    print("  libro:", len(FIGURAS_LIBRO), "figuras y 3 planos")


if __name__ == "__main__":
    del_libro()
    if "--solo-libro" not in sys.argv:
        de_codex(); escenas()
