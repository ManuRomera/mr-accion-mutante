"""Utilidades para leer el texto marcado del manual (ver marcar.py)."""
import re
from pathlib import Path
PDF = "/Volumes/Datos_Dock/Rol/01 Sistemas de juego/Colección de sistemas/Acción Mutante/Accion_Mutante.pdf"
MARCADO = Path("/Volumes/Datos_Dock/FoundryVTT/Trabajo AM/pdf/marcado.txt")
_P = None

def _paginas():
    global _P
    if _P is None:
        _P = {}
        cur = None
        for l in MARCADO.read_text().splitlines():
            m = re.fullmatch(r"=====P(\d+)=====", l)
            if m: cur = int(m.group(1)); _P[cur] = []; continue
            _P[cur].append(l)
    return _P

def texto(a, b=None, folio=True, parrafos=False):
    """Texto marcado de las páginas PDF a..b unido en párrafos (quita guiones de corte y el folio)."""
    P = _paginas(); out = []
    for n in range(a, (b or a) + 1):
        ls = [l for l in P.get(n, []) if l != "¶"] if not parrafos else list(P.get(n, []))
        if folio:
            ls = [l for l in ls if not re.fullmatch(r"(‹H)?\d{1,3}›?\s*", l.strip())]
        out.extend(ls)
    unidas = []
    for l in out:
        if unidas and unidas[-1].rstrip().endswith("›") and l.startswith("‹"):
            abiertas = re.findall(r"‹([HRIB])", unidas[-1])
            if abiertas and abiertas[-1] == l[1]:
                unidas[-1] = unidas[-1].rstrip()[:-1] + "\n" + l[2:]; continue
        unidas.append(l)
    s = "\n".join(unidas)
    s = re.sub(r"(\w)-\n(\w)", r"\1\2", s)            # guion de corte
    s = re.sub(r"(\w)-›\n‹[A-Z]?(\w)", r"\1\2", s)
    s = re.sub(r"[ \t]+\n", "\n", s)
    return s

def plano(s):
    """Quita marcas y une líneas."""
    s = re.sub(r"[‹›]([HRIB](?=\S))?", "", s)
    s = re.sub(r"‹[HRIB]|›", "", s)
    return re.sub(r"\s+", " ", s).strip()

def limpia(s):
    s = s.replace("\u00ad", "")  # guiones blandos del PDF
    return re.sub(r"\s+", " ", re.sub(r"‹[HRIB]|›", "", s)).strip()
