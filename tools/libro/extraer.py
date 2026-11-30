#!/usr/bin/env python3
"""Extrae del manual (texto marcado por marcar.py) los datos de juego a tools/datos/*.json.
Todo sale del libro: conceptos, taras, flipadas, penejotas, vehículos, naves y movidas.
Uso: python3 tools/libro/marcar.py && python3 tools/libro/extraer.py"""
import json, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from comun import texto, limpia, _paginas

OUT = Path(__file__).resolve().parents[1] / "datos"
OUT.mkdir(exist_ok=True)
INEP = {"torpeza": "Torpeza", "debilidad": "Debilidad", "estupidez": "Estupidez", "asocialidad": "Asocialidad"}
PDF_A_IMPRESA = -2


def guarda(nombre, datos):
    (OUT / f"{nombre}.json").write_text(json.dumps(datos, ensure_ascii=False, indent=1))
    print(f"  {nombre}: {len(datos)}")


def lista_puntos(s):
    """'A (Torpeza). B (Debilidad).' -> [{nombre, ineptitud}]"""
    out = []
    for m in re.finditer(r"([^.()]+?)\s*\((Torpeza|Debilidad|Estupidez|Asocialidad)\)", limpia(s)):
        out.append({"nombre": m.group(1).strip(" .,;y"), "ineptitud": m.group(2).lower()})
    return out


# ───────────── Conceptos (cap. 2, PDF 22-30) ─────────────
def conceptos():
    s = texto(20, 31)
    s = s[s.find("‹RAndroide jaqueado"):]
    s = s[: s.find("‹RCrear tus propios conceptos")]
    bloques = re.split(r"\n(?=‹R)", s)
    out = []
    campos = {"Pasta inicial": "pasta", "Motes": "motes", "Lugar de nacimiento": "lugares",
              "Ineptitud destacada": "destacada", "Posibles taras": "taras", "Posibles flipadas": "flipadas",
              "Extras sugeridos": "extras", "Extras recomendados": "extras", "Extras": "extras"}
    for b in bloques:
        m = re.match(r"‹R(.+?)›", b, re.S)
        if not m: continue
        cab = m.group(1).split("\n")
        nombre = cab[0].strip()
        resto = b[m.end():]
        cita = " ".join(x.strip() for x in cab[1:]).strip()
        if not cita:
            mi = re.match(r"\s*‹I(.+?)›", resto, re.S)
            if mi: cita = limpia(mi.group(1)); resto = resto[mi.end():]
        partes = re.split(r"‹B([^›]+?):\s*›", resto)
        desc = limpia(partes[0])
        c = {"nombre": nombre, "cita": cita, "descripcion": desc}
        for k, v in zip(partes[1::2], partes[2::2]):
            clave = campos.get(k.strip())
            if not clave: c["descripcion"] += " " + limpia(k + ": " + v); continue
            c[clave] = limpia(v)
        # Algún concepto mete la pasta o la ineptitud destacada dentro del texto
        for clave, rx in (("pasta", r"\s*Pasta(?: inicial)?: ([^.]+)\."), ("destacada", r"\s*Ineptitud destacada: ([^.]+)\.")):
            m2 = re.search(rx, c["descripcion"])
            if m2 and not c.get(clave):
                c[clave] = m2.group(1); c["descripcion"] = c["descripcion"].replace(m2.group(0), "")
        c["pasta"] = int(re.sub(r"\D", "", c.get("pasta", "0")) or 0)
        c["motes"] = [x.strip() for x in c.get("motes", "").split(".") if x.strip()]
        c["destacada"] = [k for k, v in INEP.items() if v in c.get("destacada", "")]
        c["taras"] = lista_puntos(c.get("taras", ""))
        c["flipadas"] = lista_puntos(c.get("flipadas", ""))
        out.append(c)
    guarda("conceptos", out)
    return out


# ───────────── Taras y flipadas de ejemplo (cap. 2, PDF 32-37) ─────────────
def categorias():
    s = texto(32, 37)
    res = {"taras": [], "flipadas": []}
    for tipo, ini, fin in (("taras", "‹RTaras de Torpeza", "Los penejotas también pueden tener taras permanentes"),
                           ("flipadas", "‹RFlipadas de Torpeza", "Como su nombre indica, las flipadas")):
        t = s[s.find(ini): s.find(fin)]
        t = limpia(t.replace("‹R", "\n§").replace("›", ""))
        nombre_tipo = "Taras" if tipo == "taras" else "Flipadas"
        for ine, bloque in re.findall(rf"{nombre_tipo} de (Torpeza|Debilidad|Estupidez|Asocialidad) (.*?)(?={nombre_tipo} de (?:Torpeza|Debilidad|Estupidez|Asocialidad) |$)", t):
            for cat in re.finditer(r"([A-ZÁÉÍÓÚÑ¿¡][^:.]{2,60}?):\s*(.+?)Ejemplos:\s*(.+?)(?=\s[A-ZÁÉÍÓÚÑ¿¡][^:.]{2,60}?:\s|$)", bloque):
                ejemplos = [e.strip() for e in re.split(r"(?<=[.!?])\s+", cat.group(3)) if e.strip()]
                res[tipo].append({"categoria": cat.group(1).strip(), "ineptitud": ine.lower(),
                                  "descripcion": cat.group(2).strip(), "ejemplos": [e.rstrip(".") for e in ejemplos]})
    temporales = re.search(r"algunos ejemplos serían:\s*‹I(.+?)›", s, re.S)
    res["temporales"] = [x.strip() for x in limpia(temporales.group(1)).split(".") if x.strip()] if temporales else []
    guarda("taras", res["taras"]); guarda("flipadas", res["flipadas"]); guarda("taras-temporales", res["temporales"])


# ───────────── Penejotas (todo el libro: bloques con PF/PM) ─────────────
def penejotas():
    out = []
    for n in range(40, 210):
        s = texto(n, n, folio=True)
        for m in re.finditer(r"‹BPF:\s*›", s):
            antes = s[: m.start()]
            cabs = list(re.finditer(r"‹R([^›]+)›", antes))
            if not cabs: continue
            ult = cabs[-1]
            nombre = limpia(ult.group(1))
            i = len(cabs) - 2
            while i >= 0 and antes[cabs[i].end(): cabs[i + 1].start()].strip() == "":
                nombre = limpia(cabs[i].group(1)) + " " + nombre; i -= 1
            cita = re.search(r"‹I(.+?)›", antes[ult.end():], re.S)
            cuerpo = s[m.start():]
            fin = re.search(r"‹BSalud:\s*›\s*(‹H)?\s*((?:X\s*)+)", cuerpo)
            if not fin: continue
            ficha = cuerpo[: fin.end()]
            def campo(k):
                mm = re.search(rf"‹B\s*{k}:\s*›(.*?)(?=‹B|$)", ficha, re.S)
                return limpia(mm.group(1)) if mm else ""
            def prec(k):
                mm = re.match(r"(\d+)\s*\((\d+)/(\d+)\)", campo(k))
                return {"valor": int(mm.group(1)), "parcial": int(mm.group(2)), "total": int(mm.group(3))} if mm else None
            extra = re.search(r"Puteo:?\s*›?\s*\+?(\d+)", ficha)
            out.append({
                "nombre": nombre, "cita": limpia(cita.group(1)) if cita else "", "paginaPdf": n,
                "pagina": n + PDF_A_IMPRESA, "pf": prec("PF"), "pm": prec("PM"),
                "taras": [x.strip().rstrip(".") for x in re.split(r"\.\s+", campo("Taras")) if x.strip(" .")],
                "flipadas": [x.strip().rstrip(".") for x in re.split(r"\.\s+(?![^(]*\))", campo("Flipadas")) if x.strip(" .")],
                "salud": fin.group(2).count("X"), "puteo": int(extra.group(1)) if extra else 0,
                "bruto": limpia(ficha),
            })
    guarda("penejotas", out)


# ───────────── Vehículos y naves (bloques Pasta/Precariedad/Leñazo/Estructura) ─────────────
SANXENXO = {"nombre": "Sanxenxo Spyder", "paginaPdf": 101, "pagina": 99, "pasta": "100 000 ecus", "precariedad": "3", "leñazo": "2/4",
            "estructura": "13", "flipadas": "Turbinas y reactores. Impresionante (+1 a P en chequeos de Asocialidad).", "taras": "Hace un ruido de la hostia."}
CLAVES_V = ("Pasta", "Precariedad", "Leñazo", "Estructura", "Flipadas", "Taras", "Tripulación", "Pasajeros", "Carga")
def vehiculos():
    out = []
    P = _paginas()
    for n in range(80, 135):
        ls = [l.strip() for l in P[n] if l != "¶"]
        for i, l in enumerate(ls):
            if limpia(l) == "Pasta" and "Precariedad" in [limpia(x) for x in ls[i + 2:i + 4]]:
                j = i - 1
                while j >= 0 and not ls[j]: j -= 1
                nombre = limpia(ls[j])
                d, k = {}, i
                while k < len(ls):
                    key = limpia(ls[k])
                    if key not in CLAVES_V: break
                    val = []; k += 1
                    while k < len(ls) and limpia(ls[k]) not in CLAVES_V and not ls[k].startswith("‹B"):
                        val.append(ls[k]); k += 1
                        if key in ("Pasta", "Precariedad", "Leñazo", "Estructura"): break
                    d[key.lower()] = limpia(" ".join(val))
                if "precariedad" in d:
                    out.append({"nombre": nombre, "paginaPdf": n, "pagina": n + PDF_A_IMPRESA, **d})
    # Correcciones verificadas contra las páginas (maquetación a dos columnas)
    NOMBRES = {"(furgón policial)": "Lechera (furgón policial)", "(Gladiator edition)": "Llamaja voladora RD500 (Gladiator edition)"}
    TARAS = {"Moto de policía": "Pesa demasiado.", "Sanxenxo Spyder": None, "Las Torcuatas (moto con sidecar)": "Más parches que un galeón pirata.",
             "Mondongo (camionaco)": "Modo Transformer chungo (a veces se descuajaringa y se desconfigura).",
             "Lechera (furgón policial)": "Pierde aceite.", "Galeón pirata Larra-on-2": "Comido por el óxido. Demasiadas reconstrucciones.",
             "Monster truck": "Equilibrio regulero. Sucio de cojones.", "Llamaja voladora RD500 (Gladiator edition)": "Remendada. Humo tóxico."}
    for v in out:
        v["nombre"] = NOMBRES.get(v["nombre"], v["nombre"])
        if v["nombre"] in TARAS and TARAS[v["nombre"]]: v["taras"] = TARAS[v["nombre"]]
    out = [v for v in out if v["nombre"] != "Sanxenxo Spyder"]
    out.insert([i for i, v in enumerate(out) if v["nombre"].startswith("Las Torcuatas")][0], SANXENXO)
    guarda("vehiculos", out)


# ───────────── Movidas (cabeceras «MOVIDA:») ─────────────
def movidas():
    out = []
    s = texto(48, 210)
    for m in re.finditer(r"‹R\s*MOVIDA(?: ESPECIAL)?:\s*([^›]+)›", s, re.I):
        nombre = limpia(m.group(1)).strip()
        resto = s[m.end(): m.end() + 6000]
        corte = re.search(r"\n‹R(?!\s*MOVIDA)", resto, re.I)
        cuerpo = resto[: corte.start()] if corte else resto
        res = {}
        for k, clave in (("Éxito", "exito"), ("Casi éxito", "casi"), ("Ups", "ups"), ("Desastre", "desastre")):
            mm = re.search(rf"‹B\s*{k}:\s*›(.*?)(?=‹B\s*(?:Éxito|Casi éxito|Ups|Desastre):|$)", cuerpo, re.S)
            if mm: res[clave] = limpia(mm.group(1))
        intro = limpia(re.split(r"‹B\s*Éxito:", cuerpo)[0])
        ine = [k for k, v in INEP.items() if re.search(rf"chequeo de {v}", intro)]
        p = re.search(r"\bP(\d{1,2})\b", intro)
        out.append({"nombre": nombre[0] + nombre[1:].lower(), "descripcion": intro, "resultados": res,
                    "ineptitudes": ine, "p": int(p.group(1)) if p else None})
    guarda("movidas", out)


# ───────────── Pregenerados «Los de Fidelkastro» (PDF 40-45) ─────────────
def pregenerados():
    out = []
    for n in range(40, 46):
        t = limpia(texto(n, n))
        t = t.replace("ACCIÓN MUTANTE El Juego de Rol ", "", 1)
        def entre(a, b):
            m = re.search(rf"{a}:?\s*(.*?)\s*(?={b})", t, re.S)
            return m.group(1).strip() if m else ""
        cab = t[: t.find("Nombre real:")].strip()
        nombre = cab.split(" ")[0]
        cita = cab[len(nombre):].strip()
        inep = {}
        for k, v in INEP.items():
            m = re.search(rf"{v}:\s*(\d+)\s+(.*?)\s+(?=Torpeza:|Debilidad:|Estupidez:|Asocialidad:|Taras permanentes:)", t)
            inep[k] = {"valor": int(m.group(1)), "flipada": m.group(2).strip()}
        taras = re.search(r"Taras permanentes:\s*(.*?)\s*(?=Salud:|Pasta:|Aspecto:|$)", t).group(1)
        salud = re.search(r"Salud:\s*((?:X\s*)+)", t)
        out.append({
            "nombre": nombre, "cita": cita, "paginaPdf": n, "pagina": n + PDF_A_IMPRESA,
            "nombreReal": entre("Nombre real", "Concepto:"), "concepto": entre("Concepto", "Lugar de nacimiento:"),
            "nacimiento": entre("Lugar de nacimiento", "Quieres cargarte:"),
            "cargarte": entre("Quieres cargarte", "Te jugarías el pellejo por:"),
            "pellejo": entre("Te jugarías el pellejo por", "INEPTITUDES|Pasta:"),
            "ineptitudes": inep, "taras": [taras.strip(" .")],
            "salud": salud.group(1).count("X") if salud else 12,
            "pasta": int(re.sub(r"\D", "", entre("Pasta", "Puteo:")) or 0),
            "puteo": int(re.search(r"Puteo:\s*(\d+)", t).group(1)),
            "extras": entre("Extras?", "Aspecto:"),
            "aspecto": entre("Aspecto", "Personalidad:"), "personalidad": entre("Personalidad", "Trasfondo:"),
            "trasfondo": re.search(r"Trasfondo:\s*(.*?)(?=\s*INEPTITUDES|\s*Salud:|$)", t, re.S).group(1).strip(),
        })
    guarda("pregenerados", out)


if __name__ == "__main__":
    conceptos(); categorias(); penejotas(); vehiculos(); movidas(); pregenerados()
