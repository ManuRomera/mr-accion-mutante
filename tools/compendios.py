#!/usr/bin/env python3
"""MR- Acción Mutante 2.0 · construye los compendios (_data/*.json) y las constantes del libro (module/libro.mjs)
a partir de lo extraído del manual (tools/datos/*.json, ver tools/libro/) y del texto marcado del PDF.
Nada se inventa: todo sale del libro; lo que es del sistema (guía de uso, macros) va marcado como tal.

Uso: npm run datos   (marcar.py → extraer.py → equipo.py → compendios.py) y después npm run build
"""
import hashlib, html, json, re, sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "tools" / "libro"))
import comun  # noqa: E402

ID = "mr-accion-mutante"
DATOS = RAIZ / "tools" / "datos"
SALIDA = RAIZ / "_data"
ASSETS = RAIZ / "assets"
VERSION = json.loads((RAIZ / "system.json").read_text())["version"]
AHORA = 1764500000000
INEP = {"torpeza": "Torpeza", "debilidad": "Debilidad", "estupidez": "Estupidez", "asocialidad": "Asocialidad"}
ORDEN = list(INEP)

# ───────────── utilidades ─────────────
ABC = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"
_ids = {}


def fid(clave):
    if clave not in _ids:
        n = int.from_bytes(hashlib.sha256(f"{ID}:{clave}".encode()).digest()[:12], "big")
        s = ""
        for _ in range(16):
            s += ABC[n % 62]; n //= 62
        assert s not in _ids.values(), clave
        _ids[clave] = s
    return _ids[clave]


def cargar(n):
    return json.loads((DATOS / f"{n}.json").read_text())


def slug(s):
    s = s.lower()
    for a, b in zip("áéíóúüñàèçï", "aeiouunaeci"):
        s = s.replace(a, b)
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")[:40]


def esc(s):
    return html.escape(str(s or ""), quote=False)


def stats():
    return {"systemId": ID, "systemVersion": VERSION, "coreVersion": "13.351", "createdTime": AHORA, "modifiedTime": AHORA}


def ruta(rel, defecto):
    """Ruta de asset si existe; si no, la genérica."""
    return f"systems/{ID}/assets/{rel}" if (ASSETS / rel).exists() else f"systems/{ID}/assets/{defecto}"


def flags(clave, **extra):
    return {ID: {"clave": clave, **extra}}


def carpeta(clave, nombre, tipo, color="#b3191f", sort=0, padre=None):
    return {"_id": fid(f"folder:{clave}"), "name": nombre, "type": tipo, "sorting": "m", "sort": sort,
            "color": color, "folder": padre, "flags": {}, "description": ""}


def pagina_html(nombre, contenido, clave, sort=0, nivel=1):
    return {"_id": fid(f"page:{clave}"), "name": nombre, "type": "text", "title": {"show": True, "level": nivel},
            "text": {"format": 1, "content": contenido}, "sort": sort, "ownership": {"default": -1}, "flags": {},
            "image": {}, "video": {"controls": True, "volume": 0.5}, "src": None, "system": {}, "_stats": stats()}


def diario(clave, nombre, paginas, carpeta_id=None, sort=0, flags_extra=None):
    return {"_id": fid(f"journal:{clave}"), "name": nombre, "pages": paginas, "folder": carpeta_id, "sort": sort,
            "ownership": {"default": 0}, "flags": flags(clave, **(flags_extra or {})), "categories": [], "_stats": stats()}


def lista_frases(s):
    return [x.strip(" .") for x in re.split(r"\.\s+(?![^(]*\))", s or "") if x.strip(" .")]


# ───────────── ITEMS: equipo ─────────────
def item(clave, nombre, tipo, sistema, img, carpeta_id=None, sort=0, desc=""):
    if "descripcion" not in sistema:
        sistema["descripcion"] = desc
    return {"_id": fid(f"item:{clave}"), "name": nombre, "type": tipo, "img": img, "system": sistema, "effects": [],
            "folder": carpeta_id, "sort": sort, "ownership": {"default": 0}, "flags": flags(clave), "_stats": stats()}


def comunes(pasta, inventario, calidad=2):
    return {"pasta": pasta, "inventario": inventario, "calidad": {"valor": calidad, "max": calidad}, "ubicacion": "encima",
            "tara": "", "nota": ""}


def icono(nombre, cat):
    base = nombre.replace(" (casero)", "")
    return ruta(f"iconos/{slug(base)}.webp", f"iconos/cat-{cat}.webp")


def construir_equipo():
    eq = cargar("equipo")
    C = [carpeta("eq-utiles", "Útiles y herramientas", "Item", "#6d6a5f", 1),
         carpeta("eq-armas", "Arsenal", "Item", "#b3191f", 2), carpeta("eq-municion", "Munición", "Item", "#8a6d1c", 3),
         carpeta("eq-explosivos", "Explosivos", "Item", "#d1491a", 4), carpeta("eq-protecciones", "Armadura y protección", "Item", "#33586b", 5),
         carpeta("eq-drogas", "Drogas y estimulantes", "Item", "#6b3a7a", 6)]
    f = lambda k: fid(f"folder:{k}")  # noqa: E731
    out = []
    for i, u in enumerate(eq["utiles"]):
        s = comunes(u["pasta"], u["inventario"]); s.update({"bonusP": 0})
        out.append(item(f"util-{slug(u['nombre'])}", u["nombre"], "equipo", s, icono(u["nombre"], "equipo"), f("eq-utiles"), i,
                        "<p>Útil de la tabla de útiles y herramientas. Algunos chequeos exigen el objeto; en otros, el dejota puede subir 1 punto (o 2-3 si es de gran calidad) la P de la amenaza cuando se usa.</p>"))
    for i, a in enumerate(eq["armas"]):
        s = comunes(a["pasta"], a["inventario"])
        s.update({"danoParcial": a["parcial"], "danoTotal": a["total"], "cuerpo": a["cuerpo"], "recarga": a["recarga"],
                  "recargaActual": a["recarga"], "nota": a["nota"]})
        d = ("<p>Arma cuerpo a cuerpo: los ataques hacen siempre 1 punto de daño de base, al que se suma este bonus.</p>" if a["cuerpo"]
             else f"<p>Recarga {a['recarga']}: turnos que se puede disparar antes de tener que recargar (recargar es una acción).</p>")
        if a["nota"]: d += f"<p><em>{esc(a['nota'])}</em></p>"
        out.append(item(f"arma-{slug(a['nombre'])}", a["nombre"], "arma", s, icono(a["nombre"], "arma-cuerpo" if a["cuerpo"] else "arma-fuego"), f("eq-armas"), i, d))
    for i, m in enumerate(eq["municion"]):
        s = comunes(m["pasta"], m["inventario"]); s.update({"usos": m["usos"], "usosMax": m["usos"]})
        out.append(item(f"municion-{slug(m['nombre'])}", m["nombre"], "municion", s, icono(m["nombre"], "municion"), f("eq-municion"), i, f"<p>{esc(m['nota'])}</p>"))
    for i, x in enumerate(eq["explosivos"]):
        s = comunes(x["pasta"], x["inventario"]); s["calidad"] = {"valor": 0, "max": 0}
        s.update({"estabilidad": x["estabilidad"], "danoParcial": x["parcial"], "danoTotal": x["total"], "casero": "casero" in x["nombre"]})
        d = ("<p>La <strong>Estabilidad</strong> funciona como la P de la amenaza en la movida de manipular explosivos (chequeo de Estupidez). "
             "Bien colocado, causa su daño total a todos los que estén en la zona de combate salvo que se cubran. Los explosivos no tienen Calidad: o petan o no petan.</p>"
             if x["estabilidad"] else "<p>Necesario para detonar un explosivo a distancia.</p>")
        out.append(item(f"explosivo-{slug(x['nombre'])}", x["nombre"], "explosivo", s, icono(x["nombre"], "explosivo"), f("eq-explosivos"), i, d))
    for i, p in enumerate(eq["protecciones"]):
        s = comunes(p["pasta"], 0); s.update({"proteccion": p["proteccion"], "proteccionMax": p["proteccion"], "equipada": True, "tara": p["tara"]})
        out.append(item(f"proteccion-{slug(p['nombre'])}", p["nombre"], "armadura", s, icono(p["nombre"], "armadura"), f("eq-protecciones"), i,
                        "<p>Absorbe tanto daño como su Protección. Cada desastre al defenderse (o al no defenderse) le quita un punto de Protección para siempre; a 0 queda hecha jirones hasta que se repare. Las protecciones no ocupan inventario.</p>"))
    for i, g in enumerate(eq["drogas"]):
        s = comunes(g["pasta"], 0); s["calidad"] = {"valor": 0, "max": 0}
        s.update({"efecto": g["efecto"], "secundarios": g["secundarios"], "modP": g["modP"], "cura": g["cura"]})
        out.append(item(f"droga-{slug(g['nombre'])}", g["nombre"], "droga", s, icono(g["nombre"], "droga"), f("eq-drogas"), i,
                        f"<p><strong>Efecto:</strong> {esc(g['efecto'])}</p><p><strong>Efectos secundarios:</strong> {esc(g['secundarios'])}</p>"))
    return C, out


# ───────────── ITEMS: rasgos (conceptos, taras, flipadas) ─────────────
def construir_rasgos():
    C = [carpeta("ra-conceptos", "Conceptos", "Item", "#b3191f", 1), carpeta("ra-taras", "Taras permanentes (ideas)", "Item", "#4a4a4a", 2),
         carpeta("ra-temporales", "Taras temporales (ideas)", "Item", "#7a5b2a", 3), carpeta("ra-flipadas", "Flipadas (ideas)", "Item", "#1f7a6b", 4)]
    out = []
    for i, c in enumerate(cargar("conceptos")):
        s = {"cita": c["cita"], "destacada": c["destacada"], "pasta": c["pasta"], "motes": c["motes"], "lugares": c.get("lugares", ""),
             "taras": c["taras"], "flipadas": c["flipadas"], "extras": c.get("extras", ""), "descripcion": f"<p>{esc(c['descripcion'])}</p>"}
        out.append(item(f"concepto-{slug(c['nombre'])}", c["nombre"], "concepto", s, ruta(f"iconos/concepto-{slug(c['nombre'])}.webp", "iconos/cat-concepto.webp"),
                        fid("folder:ra-conceptos"), i))
    for i, t in enumerate(cargar("taras")):
        s = {"tipo": "permanente", "ineptitud": t["ineptitud"], "ejemplos": t["ejemplos"], "descripcion": f"<p>{esc(t['descripcion'])}</p>"}
        out.append(item(f"tara-{slug(t['categoria'])}", t["categoria"], "tara", s, ruta("iconos/cat-tara.webp", "iconos/cat-tara.webp"), fid("folder:ra-taras"), i))
    for i, t in enumerate(cargar("taras-temporales")):
        s = {"tipo": "temporal", "ineptitud": "", "ejemplos": [], "descripcion": "<p>Tara temporal de ejemplo del manual. Convalida el daño de un golpe entero; se cura con descanso (una hora más de reposo por cada tara).</p>"}
        out.append(item(f"temporal-{slug(t)}", t, "tara", s, ruta("iconos/cat-tara-temporal.webp", "iconos/cat-tara.webp"), fid("folder:ra-temporales"), i))
    for i, t in enumerate(cargar("flipadas")):
        cat = t["categoria"].replace("¿Un opresor?, ¡banzai! ", "")
        s = {"ineptitud": t["ineptitud"], "ejemplos": list(t["ejemplos"]), "descripcion": f"<p>{esc(t['descripcion'])}</p>"}
        if cat == "Enajenaciones varias":  # el extractor dejó este ejemplo pegado a la categoría siguiente
            s["ejemplos"].append("¿Un opresor?, ¡banzai!")
        out.append(item(f"flipada-{slug(cat)}", cat, "flipada", s, ruta("iconos/cat-flipada.webp", "iconos/cat-flipada.webp"), fid("folder:ra-flipadas"), i))
    return C, out


# ───────────── ACTORES ─────────────
def token(img, nombre, ancho=1, disp=-1, vision=False, actorlink=False):
    return {"name": nombre, "texture": {"src": img, "scaleX": 1, "scaleY": 1}, "width": ancho, "height": ancho, "disposition": disp,
            "actorLink": actorlink, "sight": {"enabled": vision}, "displayName": 20, "displayBars": 20,
            "bar1": {"attribute": "barraSalud"}, "bar2": {"attribute": None}}


def actor(clave, nombre, tipo, sistema, img, tok, carpeta_id=None, sort=0, items=None, extra_flags=None):
    return {"_id": fid(f"actor:{clave}"), "name": nombre, "type": tipo, "img": img, "system": sistema, "items": items or [],
            "effects": [], "folder": carpeta_id, "sort": sort, "ownership": {"default": 0}, "prototypeToken": tok,
            "flags": flags(clave, **(extra_flags or {})), "_stats": stats()}


ARTE_LIBRO = {  # figura del libro extraída por tools/arte_libro.py
    "Fidelkastro": "fidelkastro", "Mantécora": "mantecora", "HDemeí": "hdemei", "Golum": "golum", "Juliana": "juliana", "Güiliver": "guiliver",
    "Sor Teodosia, «La Extremaunción»": "sor-teodosia", "Perro policía": "perro-policia", "ES-209 (aquellos robots grandotes de Robocop)": "es-209",
    "Vanesa Gordobil": "vanesa-gordobil", "Capitán pirata": "capitan-pirata", "Mariano R.": "mariano-r",
}


def imgs_personaje(nombre, prefijo="pnj-"):
    k = ARTE_LIBRO.get(nombre) or prefijo + slug(nombre)
    return ruta(f"retratos/{k}.webp", "retratos/sin-retrato.webp"), ruta(f"tokens/{k}.webp", "tokens/sin-retrato.webp")


def item_extra_pregen(nombre_pj, texto):
    """Objetos de los extras de los pregenerados (estadísticas tal cual vienen en su hoja)."""
    its = []
    for m in re.finditer(r"([A-ZÁÉÍÓÚ¿][^.()]*?)\s*\(([^)]*daño[^)]*)\)", texto):
        nombre = m.group(1).strip(" ,.")
        nombre = nombre.replace("Colección original de cuchillos Ginsu: conservas los diez del set original", "Cuchillos Ginsu")
        nombre = re.sub(r"^(Tu |Extra: )", "", nombre).split(", al que llamas")[0]
        d = m.group(2)
        dm = re.search(r"daño (\d+)/(\d+)", d); inv = re.search(r"inventario (\d+)", d); rec = re.search(r"recarga (\d+)", d)
        est = re.search(r"Estabilidad (\d+)", d)
        if est:
            s = comunes(0, int(inv.group(1)) if inv else 1); s["calidad"] = {"valor": 0, "max": 0}
            s.update({"estabilidad": int(est.group(1)), "danoParcial": int(dm.group(1)), "danoTotal": int(dm.group(2)), "casero": True})
            its.append(item(f"pj-{slug(nombre_pj)}-{slug(nombre)}", nombre, "explosivo", s, icono("Explosivo medio", "explosivo"), desc=f"<p>{esc(d)}.</p>"))
            continue
        s = comunes(0, int(inv.group(1)) if inv else 1)
        s.update({"danoParcial": int(dm.group(1)), "danoTotal": int(dm.group(2)), "cuerpo": False, "recarga": int(rec.group(1)) if rec else 0,
                  "recargaActual": int(rec.group(1)) if rec else 0, "nota": "Se repara gratis antes de cada nueva aventura."})
        img = icono("Fusil" if "usil" in nombre else "Pistola automática" if "istola" in nombre else "Navaja", "arma-fuego")
        its.append(item(f"pj-{slug(nombre_pj)}-{slug(nombre)}", nombre, "arma", s, img, desc=f"<p>{esc(d)}.</p>"))
    pm = re.search(r"([A-ZÁÉÍÓÚ][^.()]*?)\s*\(Protección (\d+)\)", texto)
    if pm:
        s = comunes(0, 0); s.update({"proteccion": int(pm.group(2)), "proteccionMax": int(pm.group(2)), "equipada": True, "tara": ""})
        its.append(item(f"pj-{slug(nombre_pj)}-{slug(pm.group(1))}", pm.group(1).strip(), "armadura", s, icono("Ropa reforzada", "armadura")))
    for m in re.finditer(r"([A-ZÁÉÍÓÚ][^.()]*?)\s*\(\+1 a P en movidas para ([^,)]*)(?:, inventario (\d+))?\)", texto):
        s = comunes(0, int(m.group(3) or 1)); s["bonusP"] = 1
        its.append(item(f"pj-{slug(nombre_pj)}-{slug(m.group(1))}", m.group(1).strip(), "equipo", s, icono("Caja herramientas básica", "equipo"),
                        desc=f"<p>+1 a P en movidas para {esc(m.group(2))}.</p>"))
    return its


def construir_pejotas():
    C = [carpeta("pj-fidelkastro", "Los de Fidelkastro", "Actor", "#b3191f", 1)]
    out = []
    for i, p in enumerate(cargar("pregenerados")):
        img, tok = imgs_personaje(p["nombre"])
        flip = {k: [p["ineptitudes"][k]["flipada"]] for k in ORDEN}
        tara = p["taras"][0]
        mi = re.search(r"\((Torpeza|Debilidad|Estupidez|Asocialidad)\)$", tara)
        ine_tara = mi.group(1).lower() if mi else max(ORDEN, key=lambda k: p["ineptitudes"][k]["valor"])
        tara = re.sub(r"\s*\((Torpeza|Debilidad|Estupidez|Asocialidad)\)$", "", tara)
        extra_salud = p["salud"] - 12
        s = {
            "mote": p["nombre"], "nombreReal": p["nombreReal"], "concepto": p["concepto"], "cita": p["cita"],
            "lugarNacimiento": p["nacimiento"], "residencia": "", "quieresCargarte": p["cargarte"], "jugariasPellejo": p["pellejo"],
            "ineptitudes": {k: p["ineptitudes"][k]["valor"] for k in ORDEN}, "flipadas": flip,
            "taras": {k: ([tara] if k == ine_tara else []) for k in ORDEN},
            "salud": {"leve": {"actual": 0, "max": 5}, "grave": {"actual": 0, "max": 4 + max(0, extra_salud)}, "critico": {"actual": 0, "max": 3}, "estabilizado": True},
            "puteo": {"value": p["puteo"], "max": p["puteo"]}, "pasta": p["pasta"], "extras": p["extras"],
            "aspecto": f"<p>{esc(p['aspecto'])}</p>", "personalidad": f"<p>{esc(p['personalidad'])}</p>",
            "biografia": f"<p>{esc(p['trasfondo'])}</p>", "notas": "",
        }
        its = item_extra_pregen(p["nombre"], p["extras"])
        out.append(actor(f"pj-{slug(p['nombre'])}", p["nombre"], "pejota", s, img, token(tok, p["nombre"], 1, 1, True, True),
                         fid("folder:pj-fidelkastro"), i, its, {"pagina": p["pagina"]}))
    funciones = [("Fidelkastro", "Líder del comando"), ("Mantécora", ""), ("HDemeí", ""), ("Golum", ""), ("Juliana", ""), ("Güiliver", "")]
    s = {"funciones": [{"nombre": n, "funcion": f, "actorUuid": f"Actor.{fid('actor:pj-' + slug(n))}"} for n, f in funciones],
         "saludo": "", "bases": [], "gentuza": [], "objetivos": [], "inventario": [], "pasta": 0,
         "notas": "<p>El comando de ejemplo del manual. El nombre viene del mote que le pusieron a Fidel en el cole por sus arrebatos comunistas («Los de Fidelkastro, así, con ka»).</p>"}
    emb = ruta("iconos/emblema-am.webp", "iconos/emblema-am.webp")
    out.append(actor("comando-fidelkastro", "Los de Fidelkastro", "comando", s, emb, token(emb, "Los de Fidelkastro", 1, 1), fid("folder:pj-fidelkastro"), 9))
    return C, out


SECCIONES_PNJ = [  # (desde pág. PDF, carpeta)
    (90, "pnj-mundo", "Opresores"), (116, "pnj-oprimidos", "Oprimidos"), (119, "pnj-espacio", "El Espacio"),
    (133, "pnj-mutante", "Mundo mutante"), (170, "pnj-zirimiri", "Aventura · Zirimiri"), (177, "pnj-poni", "Aventura · Mi Pequeño Poni de los Cojones"),
    (187, "pnj-mariana", "Aventura · Revelación Mariana"),
]


def seccion_pnj(pag):
    s = SECCIONES_PNJ[0]
    for x in SECCIONES_PNJ:
        if pag >= x[0]: s = x
    return s


def clave_pnj(p, vistos):
    clave = f"pnj-{slug(p['nombre'])}"
    if clave in vistos: clave += f"-{p['paginaPdf']}"
    vistos.add(clave)
    return clave


def construir_penejotas():
    C = [carpeta(k, n, "Actor", "#4a4a4a" if i < 4 else "#b3191f", i + 1) for i, (_, k, n) in enumerate(SECCIONES_PNJ)]
    out, vistos = [], set()
    for i, p in enumerate(cargar("penejotas")):
        _, k, _ = seccion_pnj(p["paginaPdf"])
        clave = clave_pnj(p, vistos)
        p["_clave"] = clave
        img, tok = imgs_personaje(p["nombre"])
        grupo = bool(re.match(r"(Grupo|Manada|Enjambre|Bichos|Gladiadores)", p["nombre"]))
        prot = re.search(r"Protección (\d+)", " ".join(p["flipadas"]))
        s = {"cita": p["cita"], "pf": p["pf"], "pm": p["pm"], "taras": p["taras"], "tarasTemporales": [], "flipadas": p["flipadas"],
             "salud": {"max": p["salud"], "marcadas": 0}, "proteccion": int(prot.group(1)) if prot else 0, "puteo": p["puteo"],
             "grupo": grupo, "pagina": p["pagina"], "notas": ""}
        out.append(actor(clave, p["nombre"], "penejota", s, img, token(tok, p["nombre"], 2 if grupo else 1), fid(f"folder:{k}"), i,
                         extra_flags={"pagina": p["pagina"], "paginaPdf": p["paginaPdf"]}))
    return C, out


def numero(s):
    return int(re.sub(r"\D", "", s or "0") or 0)


def construir_vehiculos():
    C = [carpeta("veh-tierra", "Vehículos", "Actor", "#8a6d1c", 1), carpeta("veh-espacio", "Naves espaciales", "Actor", "#33586b", 2)]
    out = []
    lista = cargar("vehiculos") + [{"nombre": "La Yegua (cacharro de HDemeí)", "pasta": "", "precariedad": "6", "leñazo": "3", "estructura": "6",
                                    "flipadas": "Turbinas de suspensión. Pantalla de camuflaje. Ordenador de a bordo con conexiones analógicas.",
                                    "taras": "Filtros chungos. Batería regulera.", "pagina": 40, "paginaPdf": 42}]
    for i, v in enumerate(lista):
        espacial = 119 <= v["paginaPdf"] <= 127 and "truck" not in v["nombre"].lower()
        lp = v["leñazo"].split("/")
        parcial, total = (int(lp[0]), int(lp[1])) if len(lp) == 2 else ((int(lp[0]) + 1) // 2, int(lp[0]))
        k = "veh-" + slug(v["nombre"])
        img = ruta(f"vehiculos/{k}.webp", "iconos/cat-vehiculo.webp")
        s = {"precariedad": int(v["precariedad"]), "lenazo": {"parcial": parcial, "total": total},
             "estructura": {"max": int(v["estructura"]), "marcadas": 0}, "flipadas": lista_frases(v["flipadas"]), "taras": lista_frases(v["taras"]),
             "pasta": numero(v["pasta"]), "espacial": espacial, "pagina": v["pagina"], "notas": ""}
        v["_clave"] = k
        out.append(actor(k, v["nombre"], "vehiculo", s, img, token(img, v["nombre"], 3 if espacial else 2, 0),
                         fid("folder:veh-espacio" if espacial else "folder:veh-tierra"), i, extra_flags={"pagina": v["pagina"]}))
    return C, out


# ───────────── TABLAS ALEATORIAS DEL LIBRO ─────────────
def tabla(clave, nombre, formula, filas, desc=""):
    res = []
    for i, (a, b, t) in enumerate(filas):
        res.append({"_id": fid(f"res:{clave}:{i}"), "type": "text", "description": t, "name": "", "img": "icons/svg/d10-grey.svg",
                    "weight": 1, "range": [a, b], "drawn": False, "flags": {}, "_stats": stats()})
    return {"_id": fid(f"table:{clave}"), "name": nombre, "img": f"systems/{ID}/assets/iconos/cat-tabla.webp", "description": desc, "results": res,
            "formula": formula, "replacement": True, "displayRoll": True, "folder": None, "sort": 0, "ownership": {"default": 0},
            "flags": flags(clave), "_stats": stats()}


def construir_tablas():
    t = []
    s = comun.limpia(comun.texto(197, 198))
    m = re.search(r"10-9: (.*?) 8-7: (.*?) 6-5: (.*?) 4-3: (.*?) 2-1: (.*?Vuelve a ti.*?)(?=\s+(?:LA TRAMPA|Si es necesario|‹)|$)", s, re.I)
    if m:
        f = [(9, 10, m.group(1)), (7, 8, m.group(2)), (5, 6, m.group(3)), (3, 4, m.group(4)), (1, 2, m.group(5))]
        t.append(tabla("puertas-zigurat", "Puertas del zigurat", "1d10", [(a, b, f"<p>{esc(x.strip())}</p>") for a, b, x in f],
                       "<p>Revelación Mariana. Cada vez que los pejotas abren una puerta de la planta 3 (puede salir el mismo resultado varias veces). El 0 cuenta como 10.</p>"))
    else:
        print("  ¡AVISO! no encuentro la tabla de puertas del zigurat")
    t.append(tabla("reaccion-globazo", "Reacción chunga al globazo", "1d10",
                   [(1, 5, "<p>Escalofríos y tembleques.</p>"), (6, 8, "<p>Vómito a chorro.</p>"), (9, 10, "<p>Cagalera incontenible.</p>")],
                   "<p>Movida: resistir globazo (Revelación Mariana). En un desastre, el pejota queda incapacitado para su próxima acción por esta reacción (en el libro: 0-5, 6-8, 9-10).</p>"))
    temp = cargar("taras-temporales")
    t.append(tabla("taras-temporales", "Taras temporales (ideas del manual)", f"1d{len(temp)}",
                   [(i + 1, i + 1, f"<p>{esc(x)}</p>") for i, x in enumerate(temp)], "<p>Ejemplos de taras temporales del manual. No es una lista cerrada.</p>"))
    for ine in ORDEN:
        ej = [e for x in cargar("taras") if x["ineptitud"] == ine for e in x["ejemplos"]]
        t.append(tabla(f"taras-{ine}", f"Taras de {INEP[ine]} (ideas)", f"1d{len(ej)}", [(i + 1, i + 1, f"<p>{esc(e)}</p>") for i, e in enumerate(ej)]))
        ej = [e for x in cargar("flipadas") if x["ineptitud"] == ine for e in x["ejemplos"]]
        t.append(tabla(f"flipadas-{ine}", f"Flipadas de {INEP[ine]} (ideas)", f"1d{len(ej)}", [(i + 1, i + 1, f"<p>{esc(e)}</p>") for i, e in enumerate(ej)]))
    return t


# ───────────── TABLAS DEL LIBRO EN HTML (insertadas en los diarios) ─────────────
AMENAZAS = [("Insignificante", "Tirillas", "9-10", "Narrativas", 1, 2), ("Ridícula", "Tiene madera", "7-8", 1, 2, 4),
            ("Asumible", "Duro de pelar", "5-6", 2, 4, 6), ("Peligrosa", "Puto amo", "3-4", 3, 6, 8), ("Mortal", "Maquinón supremo", "1-2", 4, 8, 10)]
TIEMPO = [("Al límite", 2), ("Muy escaso", 4), ("Escaso", 6)]
RUTAS = [("Sencilla y muy frecuentada", "Insignificante (P9-10)"), ("Sencilla y poco frecuentada", "Ridícula (P7-8)"),
         ("Moderada y frecuentada", "Asumible (P5-6)"), ("Moderada y poco frecuentada", "Peligrosa (P3-4)"), ("Difícil", "Mortal (P1-2)")]


def tabla_html(titulo, cab, filas, nota=""):
    h = f'<table class="am-tabla"><caption>{esc(titulo)}</caption><thead><tr>' + "".join(f"<th>{esc(c)}</th>" for c in cab) + "</tr></thead><tbody>"
    for f in filas:
        h += "<tr>" + "".join(f"<td>{esc(c)}</td>" for c in f) + "</tr>"
    h += "</tbody></table>"
    if nota: h += f'<p class="am-nota-tabla">{nota}</p>'
    return h


def tablas_libro():
    eq = cargar("equipo")
    dano = lambda x: x if isinstance(x, str) else f"Daño {x}"  # noqa: E731
    am = tabla_html("Amenazas y Precariedad", ["Amenaza", "Precariedad (P)", "Consecuencias parciales", "Consecuencias totales"],
                    [(a, p, dano(pa), dano(t)) for a, _, p, pa, t, _ in AMENAZAS],
                    "El 10 equivale a un 0 en el dado. Siempre hay que describir las consecuencias narrativas aparte del daño; si no procede aplicar daño, el dejota puede añadir 1 punto de puteo a su reserva.")
    pn = tabla_html("Penejotas como amenazas", ["Amenaza", "Precariedad (P)", "Consecuencias parciales", "Consecuencias totales", "Salud"],
                    [(n, p, dano(pa), dano(t), s) for _, n, p, pa, t, s in AMENAZAS])
    T = {
        "la movida basica": am,
        "personajes como amenazas": pn,
        "movida: luchar contra el tiempo": tabla_html("Tiempo", ["Tiempo", "Cuenta atrás (P)", "Consecuencias"], [(a, p, "Narrativas + daño apropiado") for a, p in TIEMPO]),
        "movida: viajar": tabla_html("Rutas", ["Tipo de ruta", "Amenaza"], RUTAS),
        "drogas y estimulantes": tabla_html("Drogas", ["Droga", "Pasta", "Efecto", "Efectos secundarios"], [(d["nombre"], d["pasta"], d["efecto"], d["secundarios"]) for d in eq["drogas"]]),
        "utiles y herramientas": tabla_html("Útiles y herramientas", ["Útil", "Pasta", "Inventario"], [(u["nombre"], u["pasta"], u["inventario"]) for u in eq["utiles"]]),
        "arsenal": tabla_html("Armas", ["Arma", "Pasta", "Inventario", "Recarga", "Daño"],
                              [(a["nombre"] + ("**" if a["nota"] else ""), a["pasta"], a["inventario"], "No" if a["cuerpo"] else a["recarga"],
                                f"+{a['parcial']}/+{a['total']}" if a["cuerpo"] else f"{a['parcial']}/{a['total']}") for a in eq["armas"]],
                              "Los ataques de armas cuerpo a cuerpo hacen siempre 1 punto de daño de base. ** Puede disparar la hostia de lejos."),
        "explosivos": tabla_html("Explosivos", ["Explosivo", "Pasta", "Inventario", "Estabilidad", "Daño"],
                                 [(x["nombre"], x["pasta"], x["inventario"], x["estabilidad"] or "N/A", f"{x['parcial']}/{x['total']}" if x["total"] else "-") for x in eq["explosivos"]]),
        "armadura y proteccion": tabla_html("Protecciones", ["Tipo", "Protección", "Tara", "Pasta"], [(p["nombre"], p["proteccion"], p["tara"] or "-", p["pasta"] or "-") for p in eq["protecciones"]]),
    }
    return T


# ───────────── CONVERSOR DEL TEXTO DEL LIBRO A DIARIOS ─────────────
RESULTADOS = {"Éxito": "exito", "Casi éxito": "casi", "Ups": "ups", "Desastre": "desastre"}


def norm(s):
    s = comun.limpia(s).lower().replace("…", "").strip(" .:")
    for a, b in zip("áéíóúüñ", "aeiouun"): s = s.replace(a, b)
    return re.sub(r"\s+", " ", s)


def inline(s):
    s = esc(s)
    s = re.sub(r"‹B\s*(.*?)\s*›", lambda m: f"<strong>{m.group(1)}</strong>" if m.group(1).strip() else " ", s, flags=re.S)
    s = re.sub(r"‹I\s*(.*?)\s*›", lambda m: f"<em>{m.group(1)}</em>" if m.group(1).strip() else " ", s, flags=re.S)
    s = re.sub(r"‹R\s*(.*?)\s*›", r"<strong>\1</strong>", s, flags=re.S)
    s = re.sub(r"‹H\s*(.*?)\s*›", r"\1", s, flags=re.S)
    s = s.replace("‹", "").replace("›", "")
    s = re.sub(r"</em>\s*<em>", " ", s)
    s = re.sub(r"\s*\n\s*", " ", s)
    s = re.sub(r"(\w)(<strong>)", r"\1 \2", s)
    return re.sub(r"\s{2,}", " ", s).strip()


def es_basura(plano):
    """Trozos de tablas o fichas que el PDF vuelca en columnas (se sustituyen por tablas propias)."""
    return len(plano) < 38 and not re.search(r"[.!?»:;]$", plano) and not plano.startswith("•")


def bloque_pnj(p, por_nombre):
    a = por_nombre.get(p["nombre"])
    enlace = f'@UUID[Compendium.{ID}.penejotas.Actor.{fid("actor:" + a)}]{{{esc(p["nombre"])}}}' if a else esc(p["nombre"])
    pf, pm = p["pf"], p["pm"]
    filas = f'<p><strong>PF:</strong> {pf["valor"]} ({pf["parcial"]}/{pf["total"]}) · <strong>PM:</strong> {pm["valor"]} ({pm["parcial"]}/{pm["total"]})</p>'
    if p["taras"]: filas += f'<p><strong>Taras:</strong> {esc(". ".join(p["taras"]))}.</p>'
    if p["flipadas"]: filas += f'<p><strong>Flipadas:</strong> {esc(". ".join(p["flipadas"]))}.</p>'
    filas += f'<p><strong>Salud:</strong> {"☐ " * p["salud"]}</p>'
    cita = f'<p class="am-cita">{esc(p["cita"])}</p>' if p["cita"] else ""
    return f'<section class="am-bloque-pnj"><h4>{enlace}</h4>{cita}{filas}</section>'


def bloque_vehiculo(v):
    enlace = f'@UUID[Compendium.{ID}.vehiculos-y-naves.Actor.{fid("actor:" + v["_clave"])}]{{{esc(v["nombre"])}}}'
    filas = [("Pasta", v.get("pasta", "")), ("Precariedad", v["precariedad"]), ("Leñazo", v["leñazo"]), ("Estructura", v["estructura"]),
             ("Flipadas", v.get("flipadas", "")), ("Taras", v.get("taras", ""))]
    return f'<section class="am-bloque-vehiculo"><h4>{enlace}</h4>' + tabla_html("", ["", ""], filas).replace("<caption></caption>", "").replace("<thead><tr><th></th><th></th></tr></thead>", "") + "</section>"


def convertir(a, b, toc, penejotas, vehiculos, tablas, nivel_pagina):
    """Devuelve [(titulo, html)] cortando en páginas en los títulos del índice de nivel `nivel_pagina`."""
    texto = comun.texto(a, b, parrafos=True)
    bloques = [x.strip() for x in texto.split("¶")]
    toc_n = [(lv, norm(t)) for lv, t, pg in toc if a <= pg <= b + 1 and not t.startswith("Continu")]
    pnj_pag = {}
    for p in penejotas:
        if a <= p["paginaPdf"] <= b: pnj_pag.setdefault(norm(p["nombre"]), p)
    veh = {norm(v["nombre"]): v for v in vehiculos if a <= v["paginaPdf"] <= b}
    por_nombre = {p["nombre"]: p["_clave"] for p in penejotas}
    paginas, actual, html_ = [], None, []
    ult_titulo, saltar_ficha, basura = "", False, []

    def cerrar():
        if actual is not None or html_:
            paginas.append((actual or "Introducción", "\n".join(html_)))

    for blq in bloques:
        if not blq: continue
        plano = comun.limpia(blq)
        if not plano or re.fullmatch(r"\d{1,3}", plano): continue
        solo_r = re.fullmatch(r"‹R([^‹›]+)›", blq.strip())
        if blq.startswith("‹H") and re.fullmatch(r"‹H[^‹›]*›", blq.strip()):
            continue
        if saltar_ficha:
            if "Salud:" in plano:
                saltar_ficha = "x" if not re.search(r"X\s*X", plano) else False
            elif saltar_ficha == "x" and re.fullmatch(r"[X\s*]+", plano):
                saltar_ficha = False
            continue
        if re.search(r"‹B\s*PF:", blq) and (re.match(r"‹B\s*PF:", blq) or pnj_pag.get(norm(ult_titulo))):
            p = pnj_pag.get(norm(ult_titulo))
            if p:
                # la cita y el «Concepto:» que el libro pone encima de la ficha ya van dentro del bloque
                while html_ and p["cita"] and (comun.limpia(re.sub(r"<[^>]+>", "", html_[-1]))[:40] in p["cita"] or "Concepto:" in html_[-1][:40]):
                    html_.pop()
                html_.append(bloque_pnj(p, por_nombre))
            else: print("  ¡AVISO! ficha sin penejota:", ult_titulo, a)
            saltar_ficha = False if re.search(r"Salud:\s*X", plano) else True
            continue
        if solo_r:
            titulo = comun.limpia(solo_r.group(1))
            n = norm(titulo)
            nivel = next((lv for lv, t in toc_n if n == t or (len(t) > 6 and (n.startswith(t) or t.startswith(n)))), None)
            if nivel is not None and nivel <= nivel_pagina and n not in [norm(x) for x, _ in paginas]:
                cerrar(); actual, html_ = titulo, []
            elif n.startswith("movida"):
                html_.append(f'<h3 class="am-movida">{esc(titulo)}</h3>')
            else:
                html_.append(f"<h3>{esc(titulo)}</h3>")
            ult_titulo = titulo
            if n in veh:
                html_.append(bloque_vehiculo(veh[n]))
            for k, t in tablas.items():
                if n == k:
                    html_.append(t)
            continue
        if re.fullmatch(r"‹B([^‹›]+)›", blq.strip()) and len(plano) < 60 and norm(plano) in veh:
            ult_titulo = plano
            html_.append(f"<h3>{esc(plano)}</h3>" + bloque_vehiculo(veh[norm(plano)]))
            continue
        if "PF:" in plano and "PM:" in plano:
            dentro = [q for k2, q in pnj_pag.items() if q["nombre"] in plano]
            if dentro:
                html_.extend(bloque_pnj(q, por_nombre) for q in sorted(dentro, key=lambda q: plano.find(q["nombre"])))
                if not re.search(r"Salud:\s*X", plano): saltar_ficha = True
                continue
        if es_basura(plano):
            continue
        h = inline(blq)
        m = re.match(r"<strong>(Éxito|Casi éxito|Ups|Desastre):?</strong>:?\s*", h)
        if m:
            html_.append(f'<p class="am-res am-res-{RESULTADOS[m.group(1)]}"><strong>{m.group(1)}:</strong> {h[m.end():]}</p>')
        elif plano.startswith(("•", "×")):
            item_ = re.sub(r"^(<strong>)?[•×]\s*(</strong>)?\s*", "", h)
            if html_ and html_[-1].endswith("</ul>"):
                html_[-1] = html_[-1][:-5] + f"<li>{item_}</li></ul>"
            else:
                html_.append(f"<ul><li>{item_}</li></ul>")
        elif html_ and html_[-1].startswith("<p>") and not re.search(r"[.!?»:…)\]]</?\w*>?$|[.!?»:…)\]]$", re.sub(r"</p>$", "", html_[-1])) and plano[:1].islower():
            html_[-1] = html_[-1][:-4] + " " + h + "</p>"  # párrafo partido por columna o página
        else:
            html_.append(f"<p>{h}</p>")
    cerrar()
    return [(t, h) for t, h in paginas if h.strip()]


# ───────────── DIARIOS ─────────────
def toc():
    import fitz
    return fitz.open(comun.PDF).get_toc()


GUIA = """<p class="am-entradilla">Bienvenido al <strong>Ranciapocalipsis</strong>. Este sistema lleva a Foundry el juego de rol <em>Acción Mutante</em> de Nosolorol: el manual completo, los seis pregenerados de <em>Los de Fidelkastro</em>, todos los penejotas, el equipo y las tres aventuras.</p>
<h2>En la mesa</h2>
<ul>
<li><strong>Chequeo:</strong> pulsa el nombre de una ineptitud en la ficha . Eliges la amenaza (P) y, si quieres, la movida; los dados se leen solos: decenas contra tu ineptitud y unidades contra la P.</li>
<li><strong>Después de tirar</strong>, la tarjeta del chat ofrece lo que permite el libro: activar una <em>flipada</em> (dar la vuelta a la tortilla, tercer dado o repetir), que el dejota u otro jugador <em>marque una tara</em> pagando puteo, decidir el <em>casi éxito</em> y aplicar el daño con un clic (o convalidarlo con una tara temporal).</li>
<li><strong>Puteo:</strong> cada punto que gastas pasa al puteado. Al cerrar la sesión, el panel del dejota calcula la caducidad.</li>
<li><strong>Mamporros:</strong> la iniciativa ordena de menor a mayor; el que empieza la pelea va primero y los penejotas usan su P. Desde el combate se puede <em>putear la cola</em>.</li>
</ul>
<h2>Para el dejota</h2>
<ul>
<li>El <strong>panel del dejota</strong> (botón con la estrella en la barra de la izquierda) lleva tu reserva de puteo, la amenaza en juego, la chuleta y el cierre de sesión.</li>
<li>Los <strong>penejotas</strong> están por capítulos y aventuras; sus bloques de estadísticas en los diarios enlazan a su ficha.</li>
<li>Con <strong>MR- Dirección</strong> activo, cada escena trae su música y sus efectos.</li>
</ul>
<p class="am-nota-tabla">Las páginas del manual citadas en los diarios son las del libro impreso.</p>"""


def paginas_pregenerados():
    out = []
    for p in cargar("pregenerados"):
        enlace = f'@UUID[Compendium.{ID}.pejotas.Actor.{fid("actor:pj-" + slug(p["nombre"]))}]{{{esc(p["nombre"])}}}'
        filas = "".join(f'<tr><td>{INEP[k]}</td><td>{p["ineptitudes"][k]["valor"]} %</td><td>{esc(p["ineptitudes"][k]["flipada"])}</td></tr>' for k in ORDEN)
        h = (f'<section class="am-bloque-pj"><h4>{enlace}</h4><p class="am-cita">{esc(p["cita"])}</p>'
             f'<p><strong>Nombre real:</strong> {esc(p["nombreReal"])} · <strong>Concepto:</strong> {esc(p["concepto"])} · <strong>Lugar de nacimiento:</strong> {esc(p["nacimiento"])}</p>'
             f'<p><strong>Quieres cargarte:</strong> {esc(p["cargarte"])} · <strong>Te jugarías el pellejo por:</strong> {esc(p["pellejo"])}</p>'
             f'<table class="am-tabla"><thead><tr><th>Ineptitud</th><th>%</th><th>Flipada</th></tr></thead><tbody>{filas}</tbody></table>'
             f'<p><strong>Taras permanentes:</strong> {esc(p["taras"][0])} · <strong>Salud:</strong> {p["salud"]} · <strong>Pasta:</strong> {p["pasta"]} ecus · <strong>Puteo:</strong> {p["puteo"]}</p>'
             f'<p><strong>Extras:</strong> {esc(p["extras"])}</p></section>'
             f'<h3>Aspecto</h3><p>{esc(p["aspecto"])}</p><h3>Personalidad</h3><p>{esc(p["personalidad"])}</p><h3>Trasfondo</h3><p>{esc(p["trasfondo"])}</p>')
        out.append((p["nombre"], h))
    return out


def construir_diarios(penejotas, vehiculos):
    T = toc()
    tablas = tablas_libro()
    C = [carpeta("jr-manual", "Manual", "JournalEntry", "#b3191f", 1), carpeta("jr-aventuras", "Aventuras", "JournalEntry", "#1f1f1f", 2)]
    out = [diario("00-empieza-aqui", "00 · Empieza aquí", [pagina_html("Empieza aquí", GUIA, "guia")], fid("folder:jr-manual"), 0)]
    CAPS = [("01-espana-2025", "01 · España, 2025", 8, 12, 1), ("01-introduccion", "02 · Introducción", 13, 18, 2),
            ("02-creacion", "03 · Creación de pejotas", 19, 39, 2), ("03-reglas", "04 · Reglas", 46, 89, 2),
            ("04-mundo", "05 · Un mundo ranciapocalíptico", 90, 145, 2), ("05-dejota", "06 · Ser dejota", 146, 169, 2),
            ("06-chuleta", "07 · Chuleta de reglas", 206, 209, 4)]
    for i, (k, nombre, a, b, nivel) in enumerate(CAPS):
        pags = convertir(a, b, T, penejotas, vehiculos, tablas, nivel)
        if k == "02-creacion":
            pags += paginas_pregenerados()
        out.append(diario(k, nombre, [pagina_html(t, h, f"{k}:{j}", j * 100) for j, (t, h) in enumerate(pags)], fid("folder:jr-manual"), i + 1))
    AVS = [("av-zirimiri", "Zirimiri", 172, 179), ("av-poni", "Mi Pequeño Poni de los Cojones", 179, 189),
           ("av-mariana", "Revelación Mariana", 189, 205), ("av-ideas", "Ideas para aventuras", 206, 207)]
    todo = convertir(170, 207, T, penejotas, vehiculos, tablas, 3)
    # repartir las páginas de nivel 3 entre las aventuras por el título de nivel 2 que las abre
    nivel2 = {norm(t): t for lv, t, pg in T if lv == 2 and 170 <= pg <= 207}
    grupos, actual = {}, "Zirimiri"
    for t, h in todo:
        if norm(t) in nivel2: actual = nivel2[norm(t)]
        if norm(t) == "chuleta de reglas": break
        grupos.setdefault(actual, []).append((t, h))
    for i, (k, nombre, a, b) in enumerate(AVS):
        pags = grupos.get(nombre) or []
        if not pags: print("  ¡AVISO! aventura sin páginas:", nombre)
        out.append(diario(k, nombre, [pagina_html("Presentación" if norm(t) == norm(nombre) else t, h, f"{k}:{j}", j * 100) for j, (t, h) in enumerate(pags)],
                          fid("folder:jr-aventuras"), i, {"aventura": True}))
    return C, out


# ───────────── ESCENAS ─────────────
ESCENAS = [  # clave, nombre, aventura (página del diario a la que lleva la nota)
    ("portada", "Acción Mutante", None, None), ("neobilbao", "Neobilbao bajo el zirimiri", "av-zirimiri", "Introducción"),
    ("bar-patxi", "El bar de Patxi", "av-zirimiri", "El bar de Patxi"), ("trapis", "Los Trapis de Vista Alegre", "av-zirimiri", "Los Trapis de Vista Alegre"),
    ("tuneles-metro", "Los túneles del metro", "av-poni", "Los túneles del metro"), ("mansion-orujo", "La mansión Orujo", "av-poni", "Moverse por la casa"),
    ("camara-acorazada", "La cámara acorazada", "av-poni", "La cámara acorazada"), ("chatarreria-sestao", "La chatarrería de Sestao", "av-mariana", "La Lagañas"),
    ("carguero", "Viajar por el Espacio", "av-mariana", "Viajar por el Espacio"), ("axturias", "Axturias", "av-mariana", "Los alrededores del zigurat"),
    ("zigurat", "El zigurat", "av-mariana", "El zigurat"), ("templo-gran-gato", "El templo del Gran Gato", "av-mariana", "El ritual"),
]
MAPAS = [("mapa-zigurat", "Plano del zigurat", "av-mariana", "El zigurat"), ("mapa-trampa-hidraulica", "La trampa hidráulica", "av-mariana", "El zigurat"),
         ("mapa-sistema-lacteo", "El Sistema Lácteo", "04-mundo", "El Espacio")]


def tam_imagen(rel):
    try:
        from PIL import Image
        with Image.open(ASSETS / rel) as im:
            return im.size
    except Exception:
        return (1920, 1080)


def escena(clave, nombre, img, diarios, j_clave, j_pag, mapa=False, sort=0):
    w, h = tam_imagen(img.split("/assets/")[1])
    notas = []
    j = next((d for d in diarios if d["flags"][ID]["clave"] == j_clave), None) if j_clave else None
    if j:
        pag = next((p for p in j["pages"] if norm(p["name"]) == norm(j_pag)), j["pages"][0] if j["pages"] else None)
        notas.append({"_id": fid(f"note:{clave}"), "entryId": j["_id"], "pageId": pag["_id"] if pag else None, "x": int(w * .06), "y": int(h * .1),
                      "elevation": 0, "sort": 0, "texture": {"src": f"systems/{ID}/assets/iconos/nota.svg", "tint": "#ffffff"}, "iconSize": 48,
                      "text": nombre, "fontFamily": "Anton", "fontSize": 32, "textAnchor": 1, "textColor": "#ffffff", "global": False, "flags": {}})
    return {"_id": fid(f"scene:{clave}"), "name": nombre, "active": False, "navigation": True, "navOrder": sort, "navName": "",
            "background": {"src": img, "anchorX": 0.5, "anchorY": 0.5, "offsetX": 0, "offsetY": 0, "fit": "fill", "scaleX": 1, "scaleY": 1, "rotation": 0, "tint": "#ffffff", "alphaThreshold": 0},
            "foreground": None, "thumb": img.replace("/escenas/", "/escenas/thumbs/").replace("/mapas/", "/mapas/thumbs/") if (ASSETS / img.split("/assets/")[1].replace("escenas/", "escenas/thumbs/").replace("mapas/", "mapas/thumbs/")).exists() else None,
            "width": w, "height": h, "padding": 0, "initial": {"x": w // 2, "y": h // 2, "scale": 0.5},
            "backgroundColor": "#0d0b0b", "grid": {"type": 1 if mapa else 0, "size": 100, "style": "solidLines", "thickness": 1, "color": "#000000", "alpha": 0.15, "distance": 1, "units": "m"},
            "tokenVision": False, "fog": {"exploration": False}, "environment": {"globalLight": {"enabled": True}},
            "drawings": [], "tokens": [], "lights": [], "notes": notas, "sounds": [], "regions": [], "templates": [], "tiles": [], "walls": [],
            "playlist": None, "playlistSound": None, "journal": j["_id"] if j else None, "journalEntryPage": None, "weather": "",
            "folder": fid("folder:esc-mapas" if mapa else "folder:esc-escenas"), "sort": sort, "ownership": {"default": 0}, "flags": flags(clave), "_stats": stats()}


def construir_escenas(diarios):
    C = [carpeta("esc-escenas", "Escenas", "Scene", "#b3191f", 1), carpeta("esc-mapas", "Planos y mapas", "Scene", "#33586b", 2)]
    out = []
    for i, (k, n, jc, jp) in enumerate(ESCENAS):
        rel = f"escenas/{k}.webp"
        if (ASSETS / rel).exists():
            out.append(escena(k, n, f"systems/{ID}/assets/{rel}", diarios, jc, jp, False, i))
    for i, (k, n, jc, jp) in enumerate(MAPAS):
        rel = f"mapas/{k}.webp"
        if (ASSETS / rel).exists():
            out.append(escena(k, n, f"systems/{ID}/assets/{rel}", diarios, jc, jp, True, 50 + i))
    return C, out


# ───────────── MACROS ─────────────
MACROS = [("chequeo", "Chequeo", "game.mrAccionMutante.dialogoChequeo();", "iconos/macro-chequeo.webp"),
          ("panel", "Panel del dejota", "game.mrAccionMutante.abrirPanelDejota();", "iconos/macro-panel.webp"),
          ("creador", "Creador de pejotas", "game.mrAccionMutante.abrirAsistente();", "iconos/macro-creador.webp"),
          ("cierre", "Fin de sesión", "game.mrAccionMutante.cerrarSesion();", "iconos/macro-cierre.webp")]


def construir_macros():
    return [{"_id": fid(f"macro:{k}"), "name": n, "type": "script", "author": fid("usuario:autor"), "img": ruta(img, "iconos/emblema-am.webp"), "scope": "global",
             "command": c, "folder": None, "sort": i, "ownership": {"default": 2}, "flags": flags(k), "_stats": stats()} for i, (k, n, c, img) in enumerate(MACROS)]


# ───────────── BANDA SONORA Y MR- DIRECCIÓN ─────────────
# Lo que suena en cada escena. La música y los ambientes salen de tools/banda.py (créditos en tools/datos/banda.json).
MUSICA_ESCENA = {"mapa-zigurat": "zigurat", "mapa-trampa-hidraulica": "zigurat", "mapa-sistema-lacteo": "carguero"}
AMBIENTE_ESCENA = {"neobilbao": "lluvia", "bar-patxi": "bar", "trapis": "lluvia", "tuneles-metro": "tunel", "mansion-orujo": "fiesta",
                   "chatarreria-sestao": "industria", "carguero": "nave", "axturias": "desierto", "zigurat": "desierto",
                   "templo-gran-gato": "tambores", "mapa-zigurat": "desierto", "mapa-trampa-hidraulica": "desierto", "mapa-sistema-lacteo": "nave"}
# Dirección: en la barra global solo lo que puede pasar en cualquier escena; el resto, en la escena donde ocurre.
GLOBALES = ["disparo", "punetazo"]
EFECTOS_ESCENA = {
    "neobilbao": ["sirena", "moto", "perros", "trueno"], "bar-patxi": ["botella", "brindis", "tragaperras", "sirena"],
    "trapis": ["moto", "coche", "botella", "sirena"], "tuneles-metro": ["metro", "ratas", "derrumbe"],
    "mansion-orujo": ["brindis", "perros", "alarma"], "camara-acorazada": ["soldadura", "acorazada", "alarma", "explosion"],
    "chatarreria-sestao": ["chatarra", "soldadura", "motosierra", "perros"], "carguero": ["despegue", "bocina", "explosion"],
    "axturias": ["coche", "trueno", "explosion"], "zigurat": ["derrumbe", "bufido", "rugido"],
    "templo-gran-gato": ["rugido", "bufido", "derrumbe", "explosion"], "mapa-zigurat": ["derrumbe", "bufido", "rugido"],
    "mapa-trampa-hidraulica": ["derrumbe", "bufido"], "mapa-sistema-lacteo": ["despegue", "bocina", "explosion"],
}
ICONO_SFX = {"disparo": "gun", "punetazo": "hand-fist", "sirena": "tower-broadcast", "trueno": "cloud-bolt", "tragaperras": "coins",
             "botella": "wine-bottle", "brindis": "champagne-glasses", "motosierra": "screwdriver-wrench", "moto": "motorcycle",
             "coche": "car-side", "metro": "train-subway", "ratas": "bugs", "alarma": "bell", "perros": "dog", "acorazada": "vault",
             "soldadura": "fire", "chatarra": "dumpster", "despegue": "rocket", "bocina": "bullhorn", "explosion": "bomb",
             "derrumbe": "house-crack", "rugido": "paw", "bufido": "cat"}
MOTIVOS = [("tension", "hourglass-half"), ("sigilo", "user-ninja"), ("mamporros", "hand-fist"), ("persecucion", "car-burst"),
           ("misterio", "user-secret"), ("calma", "mug-hot"), ("triunfo", "trophy"), ("derrota", "skull")]
HITOS = [("planos", "Zirimiri · Los planos de la mansión"), ("mansion", "Poni · Dentro de la mansión Orujo"),
         ("camara", "Poni · La cámara acorazada, abierta"), ("despegue", "Mariana · Rumbo a Axturias"),
         ("ritual", "Mariana · El ritual del Gran Gato")]
LISTAS = [("music", "Música de escena", "music", True, 0.5), ("moods", "Motivos", "music", True, 0.5),
          ("ambient", "Ambientes", "environment", True, 0.4), ("sfx", "Efectos", "interface", False, 0.8)]


def credito_html(c):
    if "obra" in c:
        return f'{c["obra"]}, de {c["autor"]} · <a href="{c["licenciaUrl"]}">{c["licencia"]}</a> · <a href="{c["fuente"]}">fuente</a>'
    fuentes = ", ".join(f'<a href="{f["url"]}">«{esc(f["obra"])}»</a> de {esc(f["autor"])}' for f in c["fuentes"])
    return f'Grabación de Freesound ({fuentes}), <a href="{c["licenciaUrl"]}">CC0</a>; mezcla de MR- Acción Mutante'


def construir_banda():
    banda = cargar_banda()
    listas = []
    for i, (carp, nombre, canal, repetir, vol) in enumerate(LISTAS):
        claves = [k for k in banda if k.startswith(carp + "/")]
        sonidos = [{"_id": fid(f"sonido:{k}"), "name": banda[k]["nombre"], "description": credito_html(banda[k]), "path": f"systems/{ID}/assets/audio/{k}.ogg",
                    "channel": canal, "playing": False, "pausedTime": None, "repeat": repetir, "volume": vol, "fade": 2000 if repetir else None,
                    "sort": j, "flags": flags(k.replace("/", "-")), "_stats": stats()} for j, k in enumerate(claves)]
        listas.append({"_id": fid(f"lista:{carp}"), "name": f"Acción Mutante · {nombre}", "description": "Créditos en cada pista y en NOTICE.md.",
                       "mode": 0, "channel": canal, "sounds": sonidos, "playing": False, "fade": None, "folder": None, "sorting": "m", "sort": i,
                       "seed": None, "ownership": {"default": 0}, "flags": flags(f"lista-{carp}"), "_stats": stats()})
    return listas


def cargar_banda():
    return json.loads((DATOS / "banda.json").read_text())


def con_musica(escenas):
    for e in escenas:
        k = e["flags"][ID]["clave"]
        m = MUSICA_ESCENA.get(k, k)
        if (ASSETS / "audio" / "music" / f"{m}.ogg").exists():
            e["playlist"], e["playlistSound"] = fid("lista:music"), fid(f"sonido:music/{m}")
        if k in AMBIENTE_ESCENA:  # lo arranca mr-accion-mutante.mjs al activar la escena (lista «Ambientes»)
            e["flags"][ID]["ambiente"] = f"ambient-{AMBIENTE_ESCENA[k]}"
    return escenas


def paquete_direccion(escenas):
    """content/direccion-es.json para MR- Dirección. Las referencias van por la marca flags[ID].clave de cada documento."""
    ref = lambda k: {"flag": [ID, "clave", k]}
    banda = cargar_banda()
    assert all(f"sfx/{e}" in banda for v in EFECTOS_ESCENA.values() for e in v + GLOBALES), "efecto de escena desconocido"
    cue = lambda e: {"label": banda[f"sfx/{e}"]["nombre"], "icon": ICONO_SFX[e], "sound": ref(f"sfx-{e}")}
    dir_esc = []
    for i, e in enumerate(escenas):
        k = e["flags"][ID]["clave"]
        nota = e["notes"][0] if e["notes"] else None
        dir_esc.append({"ref": ref(k), "order": i, "name": e["name"],
                        "reading": {"uuid": f"JournalEntry.{nota['entryId']}.JournalEntryPage.{nota['pageId']}"} if nota and nota["pageId"] else None,
                        "music": ref(f"music-{MUSICA_ESCENA.get(k, k)}") if e["playlistSound"] else None, "motifs": None,
                        "cues": [cue(x) for x in EFECTOS_ESCENA.get(k, [])], "ambient": None,
                        "figures": [], "handouts": [], "notes": "", "thumb": e["thumb"] or e["background"]["src"],
                        "stage": {"eye": 0.5, "anchors": [[0.2, 0.9], [0.35, 0.92], [0.5, 0.93], [0.65, 0.92], [0.8, 0.9]]}})
    pack = {"schema": 1, "id": ID, "title": "MR- Acción Mutante", "version": VERSION, "author": "Manu Romera", "license": "CC BY-NC-SA 4.0",
            "settings": {"fade": 3, "motifs": [{"id": m, "label": banda[f"moods/{m}"]["nombre"], "icon": ic, "music": ref(f"moods-{m}")} for m, ic in MOTIVOS],
                         "effects": [{"id": e, "label": banda[f"sfx/{e}"]["nombre"], "icon": ICONO_SFX[e], "sound": ref(f"sfx-{e}")} for e in GLOBALES],
                         "markers": {"milestones": [{"id": h, "label": l} for h, l in HITOS], "clocks": []}},
            "scenes": dir_esc}
    (RAIZ / "content").mkdir(exist_ok=True)
    (RAIZ / "content" / "direccion-es.json").write_text(json.dumps(pack, ensure_ascii=False, indent=1))
    print(f"  content/direccion-es.json: {len(dir_esc)} escenas, {sum(len(s['cues']) for s in dir_esc)} efectos de escena")


# ───────────── CONSTANTES PARA EL CÓDIGO ─────────────
MOVIDAS_P = {  # P por defecto o regla de P que da el libro para cada movida
    "Oposición o competición": "P7 por defecto (o la P del penejota rival)", "Saber o recordar": "P7 conocido · P5 difícil · P3 casi secreto",
    "Curar": "P7 daño leve · P5 grave · P3 crítico", "Regatear": "PM del vendedor (6 por defecto)", "Endeudarse": "PM del vendedor (6 por defecto)",
    "Robar": "PM del penejota (o P del sistema de seguridad)", "Reparar objetos": "P8 Calidad 1 · P6 Calidad 2 · P4 Calidad 3",
    "Escoñar objetos o jaquear sistemas": "P8 baja calidad · P6 estándar · P4 buena calidad", "Manipular explosivos": "Estabilidad del explosivo",
    "Viajar": "Amenaza de la ruta o P del vehículo (la más baja)", "Luchar contra el tiempo": "P2 al límite · P4 muy escaso · P6 escaso",
}


def libro_mjs():
    movs, vistos = [], {}
    for m in cargar("movidas"):
        n = m["nombre"][0].upper() + m["nombre"][1:]
        k = slug(n)
        if k in vistos:  # la chuleta repite movidas: completa los resultados que falten
            for r, t in m["resultados"].items(): vistos[k]["resultados"].setdefault(r, t)
            continue
        if not m["resultados"]: continue
        vistos[k] = {"clave": k, "nombre": n, "ineptitudes": m["ineptitudes"], "p": m["p"], "reglaP": MOVIDAS_P.get(n, ""),
                     "descripcion": m["descripcion"], "resultados": dict(m["resultados"])}
        movs.append(vistos[k])
    datos = {
        "AMENAZAS": [{"grado": a, "penejota": pn, "p": p, "parcial": 0 if pa == "Narrativas" else pa, "total": t, "saludPnj": s} for a, pn, p, pa, t, s in AMENAZAS],
        "TIEMPO": [{"nombre": a, "p": p} for a, p in TIEMPO],
        "RUTAS": [{"nombre": a, "amenaza": b} for a, b in RUTAS],
        "CONCEPTOS": [{"clave": slug(c["nombre"]), "nombre": c["nombre"], "cita": c["cita"], "descripcion": c["descripcion"], "pasta": c["pasta"],
                       "motes": c["motes"], "lugares": c.get("lugares", ""), "destacada": c["destacada"], "taras": c["taras"], "flipadas": c["flipadas"],
                       "extras": c.get("extras", "")} for c in cargar("conceptos")],
        "TARAS": cargar("taras"), "FLIPADAS": cargar("flipadas"), "TARAS_TEMPORALES": cargar("taras-temporales"), "MOVIDAS": movs,
    }
    s = "/** Generado por tools/compendios.py a partir del manual. No editar a mano. */\n"
    for k, v in datos.items():
        s += f"export const {k} = {json.dumps(v, ensure_ascii=False, indent=1)};\n"
    (RAIZ / "module" / "libro.mjs").write_text(s)
    print(f"  module/libro.mjs: {len(movs)} movidas, {len(datos['CONCEPTOS'])} conceptos")


# ───────────── PRINCIPAL ─────────────
def guardar(pack, docs):
    (SALIDA / f"{pack}.json").write_text(json.dumps(docs, ensure_ascii=False, indent=1))
    print(f"  {pack}: {len(docs)}")


def con_carpetas(C, docs):
    """Los packs llevan sus carpetas como documentos Folder con la clave especial _carpeta (build.mjs las separa)."""
    return [{**c, "_carpeta": True} for c in C] + docs


def main():
    SALIDA.mkdir(exist_ok=True)
    pen = cargar("penejotas"); veh = cargar("vehiculos")
    Ceq, eq = construir_equipo()
    Cra, ra = construir_rasgos()
    Cpj, pj = construir_pejotas()
    Cpn, pn = construir_penejotas()
    for p, d in zip(pen, pn): p["_clave"] = d["flags"][ID]["clave"]
    Cve, ve = construir_vehiculos()
    for v, d in zip(veh, ve): v["_clave"] = d["flags"][ID]["clave"]
    Cjr, jr = construir_diarios(pen, veh)
    Ces, es = construir_escenas(jr)
    es = con_musica(es)
    pl = construir_banda()
    ta = construir_tablas()
    ma = construir_macros()
    guardar("equipo-y-arsenal", con_carpetas(Ceq, eq)); guardar("taras-y-flipadas", con_carpetas(Cra, ra))
    guardar("pejotas", con_carpetas(Cpj, pj)); guardar("penejotas", con_carpetas(Cpn, pn)); guardar("vehiculos-y-naves", con_carpetas(Cve, ve))
    guardar("manual", con_carpetas(Cjr, jr)); guardar("escenas", con_carpetas(Ces, es)); guardar("tablas", ta); guardar("macros", ma)
    guardar("banda-sonora", pl)
    # Documento Adventure con todo, para la importación de un clic
    cA = [None, carpeta("adv-pnj", "Penejotas", "Actor", "#4a4a4a", 2),
          carpeta("adv-veh", "Vehículos y naves", "Actor", "#8a6d1c", 3), carpeta("adv-eq", "Equipo", "Item", "#6d6a5f", 1),
          carpeta("adv-ra", "Conceptos, taras y flipadas", "Item", "#1f7a6b", 2), carpeta("adv-ta", "Tablas del libro", "RollTable", "#b3191f", 1),
          carpeta("adv-ma", "Acción Mutante", "Macro", "#b3191f", 1)]
    def reparent(cs, padre):
        return [{**c, "folder": c["folder"] or fid(f"folder:{padre}")} for c in cs]
    def en(docs, padre):
        return [{**d, "folder": d.get("folder") or fid(f"folder:{padre}")} for d in docs]
    folders = cA[1:] + reparent(Cpn, "adv-pnj") + reparent(Cve, "adv-veh") + reparent(Ceq, "adv-eq") + reparent(Cra, "adv-ra") + Cjr + Ces + Cpj
    adv = {"_id": fid("adventure:todo"), "name": "MR- Acción Mutante · Todo el contenido", "img": ruta("escenas/portada.webp", "iconos/emblema-am.webp"),
           "caption": "Manual, pregenerados, penejotas, equipo, escenas, banda sonora y las tres aventuras", "description": "<p>Importa todo el contenido del sistema al mundo, ordenado en carpetas.</p>",
           "actors": pj + pn + ve, "items": eq + ra, "journal": jr, "scenes": es, "tables": en(ta, "adv-ta"), "macros": en(ma, "adv-ma"),
           "playlists": pl, "cards": [], "combats": [], "folders": folders, "sort": 0, "flags": flags("todo"), "_stats": stats()}
    guardar("aventuras", [adv])
    paquete_direccion(es)
    libro_mjs()


if __name__ == "__main__":
    main()
