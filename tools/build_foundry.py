#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Construye `_data/*.json` (compendios LevelDB) y `content/direccion-es.json` (integración con MR- Dirección)
para el sistema `mr-accion-mutante` a partir de los datos exactos del manual oficial «Acción Mutante: El Juego de Rol».
Cero invención («Nada se inventa»): todas las fichas, precios, tablas, vehículos y aventuras provienen del libro.
"""
import copy
import hashlib
import html
import json
from pathlib import Path

MOD = "mr-accion-mutante"
RAIZ = Path(__file__).resolve().parent.parent
DATA_DIR = RAIZ / "_data"
CONTENT_DIR = RAIZ / "content"
DATA_DIR.mkdir(parents=True, exist_ok=True)
CONTENT_DIR.mkdir(parents=True, exist_ok=True)

AHORA = 1762320000000
ABC62 = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"
_usados, _cache = set(), {}


def fid(clave):
    """Genera un _id determinista de 16 caracteres en base62 a partir de sha256."""
    if clave in _cache:
        return _cache[clave]
    num = int.from_bytes(hashlib.sha256(f"{MOD}:{clave}".encode()).digest()[:12], "big")
    cand = ""
    for _ in range(16):
        cand += ABC62[num % 62]
        num //= 62
    n = 1
    while cand in _usados:
        cand = cand[:14] + ABC62[n % 62] + ABC62[(n * 7) % 62]
        n += 1
    _usados.add(cand)
    _cache[clave] = cand
    return cand


def stats_doc():
    return {
        "systemId": MOD,
        "systemVersion": "1.0.0",
        "coreVersion": "13",
        "createdTime": AHORA,
        "modifiedTime": AHORA,
    }


def esc(s):
    return html.escape(str(s or ""), quote=True)


def ruta(rel):
    return f"systems/{MOD}/assets/{rel}"


# ───────────────────────── CARPETAS DEL MUNDO (ADVENTURE) ─────────────────────────
CARPETAS = [
    {"_id": fid("folder:act:fidelkastro"), "name": "01 · Los de Fidelkastro (Pejotas)", "type": "Actor", "sorting": "m", "sort": 100000, "color": "#558b2f", "folder": None, "flags": {}},
    {"_id": fid("folder:act:zirimiri"), "name": "02 · Aventura 1: Zirimiri", "type": "Actor", "sorting": "m", "sort": 200000, "color": "#a81818", "folder": None, "flags": {}},
    {"_id": fid("folder:act:poni"), "name": "03 · Aventura 2: Mi Pequeño Poni", "type": "Actor", "sorting": "m", "sort": 300000, "color": "#8e24aa", "folder": None, "flags": {}},
    {"_id": fid("folder:act:mariana"), "name": "04 · Aventura 3: Revelación Mariana", "type": "Actor", "sorting": "m", "sort": 400000, "color": "#d84315", "folder": None, "flags": {}},
    {"_id": fid("folder:act:opresores"), "name": "05 · Fuerzas del Orden, Opresores y Bichos", "type": "Actor", "sorting": "m", "sort": 500000, "color": "#37474f", "folder": None, "flags": {}},
    {"_id": fid("folder:act:vehiculos"), "name": "06 · Vehículos y Naves Espaciales", "type": "Actor", "sorting": "m", "sort": 600000, "color": "#f57f17", "folder": None, "flags": {}},
    {"_id": fid("folder:jrn:manual"), "name": "01 · Manual y Chuleta de Reglas", "type": "JournalEntry", "sorting": "m", "sort": 100000, "color": "#a81818", "folder": None, "flags": {}},
    {"_id": fid("folder:jrn:campana"), "name": "02 · Campaña Ranciapocalíptica (3 Aventuras)", "type": "JournalEntry", "sorting": "m", "sort": 200000, "color": "#558b2f", "folder": None, "flags": {}},
    {"_id": fid("folder:scn:campana"), "name": "Escenas y Planos Oficiales", "type": "Scene", "sorting": "m", "sort": 100000, "color": "#a81818", "folder": None, "flags": {}},
    {"_id": fid("folder:tbl:manual"), "name": "Tablas Oficiales (1d10)", "type": "RollTable", "sorting": "m", "sort": 100000, "color": "#a81818", "folder": None, "flags": {}},
]


# ───────────────────────── 1. EQUIPO Y ARSENAL ─────────────────────────
def construir_equipo():
    items = []

    def add_item(clave, nombre, tipo, icono, system_data):
        base_sys = {
            "calidad": 2,
            "espacios": 1,
            "precio": 100,
            "cantidad": 1,
            "ubicacion": "encima",
            "tara": "",
            "flipada": "",
            "descripcion": "",
        }
        base_sys.update(system_data)
        items.append({
            "_id": fid(f"item:{clave}"),
            "name": nombre,
            "type": tipo,
            "img": ruta(f"iconos/{icono}.webp"),
            "system": base_sys,
            "effects": [],
            "folder": None,
            "flags": {MOD: {"clave": clave}},
            "_stats": stats_doc(),
        })

    # Armas cuerpo a cuerpo y a distancia (págs. 78–79)
    armas = [
        ("navaja-muelle", "Navaja de muelle / Pincho", "cuerpo", "debilidad", 1, 0, 0, 50, 2, "", "", "Objeto minúsculo fácil de esconder. Daño +1 (+1 adicional por ataque cuerpo a cuerpo = 2)."),
        ("puno-americano", "Puño americano / Porra", "cuerpo", "debilidad", 1, 0, 1, 80, 2, "", "", "Contundente y callejero. Daño +1 (total 2 en cuerpo a cuerpo)."),
        ("llave-inglesa-tocha", "Llave inglesa tocha / Tubería", "cuerpo", "debilidad", 2, 0, 2, 100, 2, "", "", "Herramienta pesada para abrir cabezas. Daño +2 (total 3 en cuerpo a cuerpo)."),
        ("machete-hacha", "Machete / Hacha de carnicero", "cuerpo", "debilidad", 2, 0, 2, 200, 2, "", "", "Hoja pesada para despiezar opresores. Daño +2 (total 3 en cuerpo a cuerpo)."),
        ("porra-electrica", "Porra eléctrica antidisturbios", "cuerpo", "debilidad", 2, 4, 1, 450, 2, "", "", "Reglamentaria de la madera. Daño +2 (total 3 en cuerpo a cuerpo), Recarga 4."),
        ("motosierra", "Motosierra oxidada", "cuerpo", "debilidad", 3, 3, 4, 600, 2, "Ruidosa de cojones", "", "Consume combustible (Recarga 3). Daño +3 (total 4 en cuerpo a cuerpo)."),
        ("pistola-precaria", "Pistola precaria / Pipeta casera", "distancia", "torpeza", 1, 2, 1, 150, 1, "Se encasquilla al mirarla", "", "Arma de fuego barata de fabricación casera. Daño 1, Recarga 2."),
        ("pistola-estandar", "Pistola semiautomática", "distancia", "torpeza", 2, 3, 1, 400, 2, "", "", "Arma corta fiable de 9 mm. Daño 2, Recarga 3."),
        ("revolver-tocho", "Revólver tocho (.44 Magnum)", "distancia", "torpeza", 3, 2, 1, 750, 2, "", "", "Cañón de mano devastador. Daño 3, Recarga 2."),
        ("escopeta-recortada", "Escopeta recortada", "distancia", "torpeza", 3, 1, 2, 500, 2, "", "Disparo a bocajarro", "Causa estragos a corta distancia. Daño 3, Recarga 1."),
        ("escopeta-corredera", "Escopeta de corredera", "distancia", "torpeza", 3, 2, 3, 700, 2, "", "", "Escopeta policial de repetición. Daño 3, Recarga 2."),
        ("subfusil", "Subfusil (Metralleta)", "distancia", "torpeza", 2, 3, 2, 900, 2, "", "Ráfaga", "Permite barrer una habitación a tiros. Daño 2, Recarga 3."),
        ("fusil-asalto", "Fusil de asalto", "distancia", "torpeza", 3, 3, 3, 1500, 2, "", "Fuego automático", "Armamento de guerra. Daño 3, Recarga 3."),
        ("rifle-francotirador", "Rifle de francotirador", "distancia", "torpeza", 4, 1, 4, 2200, 2, "", "Mira telescópica (+1 P apuntando)", "Rifle de precisión de largo alcance. Daño 4, Recarga 1."),
        ("pistola-laser", "Pistola láser corporativa", "distancia", "torpeza", 2, 4, 1, 1800, 3, "", "Precisión óptica (+1 P)", "Tecnología puntera de seguridad privada. Daño 2, Recarga 4."),
        ("canon-laser-latitatun", "Cañón láser de Latitatún", "distancia", "torpeza", 5, 2, 6, 6000, 2, "Tiro torcido", "", "Cañón industrial soldado a la armadura de Latitatún (pág. 199). Daño 3/5, Recarga 2, 6 espacios."),
        ("lanzallamas", "Lanzallamas casero", "distancia", "torpeza", 4, 2, 4, 1400, 1, "Depósito volátil", "", "Rocía gasolina ardiente sobre grupos. Daño 4, Recarga 2."),
    ]
    for cl, nom, sub, inep, dano, rec, esp, pr, cal, tara, flip, desc in armas:
        add_item(cl, nom, "arma", "cat-arma-cuerpo" if sub == "cuerpo" else "cat-arma-fuego", {
            "subtipo": sub, "ineptitud": inep, "dano": dano, "recarga": rec, "recargaActual": rec,
            "espacios": esp, "precio": pr, "calidad": cal, "tara": tara, "flipada": flip, "descripcion": desc
        })

    # Explosivos (pág. 80)
    explosivos = [
        ("petardo-casero", "Cóctel molotov / Petardo casero (Ligero)", "ligero", 7, 1, 2, 1, 50, 1, "Estabilidad 7 · Daño 1/2."),
        ("granada-fragmentacion", "Granada de mano / Dinamita (Medio)", "medio", 6, 3, 5, 1, 250, 2, "Estabilidad 6 · Daño 3/5."),
        ("carga-amonal", "Carga de amonal / C4 (Pesado)", "pesado", 5, 4, 8, 2, 600, 2, "Estabilidad 5 · Daño 4/8."),
        ("bomba-termobarica", "Bomba industrial / Mina (Muy pesado)", "muy-pesado", 4, 6, 10, 4, 1500, 2, "Estabilidad 4 · Daño 6/10."),
    ]
    for cl, nom, pot, est, dp, dt, esp, pr, cal, desc in explosivos:
        add_item(cl, nom, "explosivo", "cat-explosivo", {
            "potencia": pot, "estabilidad": est, "danoParcial": dp, "danoTotal": dt,
            "espacios": esp, "precio": pr, "calidad": cal, "descripcion": desc
        })

    # Armaduras (pág. 81)
    armaduras = [
        ("chupa-cuero", "Chupa de cuero con tachuelas (Ligera)", 1, 1, 200, 2, "", "Protección 1."),
        ("chaleco-antibalas", "Chaleco antibalas / Armadura de gladiador (Media)", 2, 2, 600, 2, "", "Protección 2."),
        ("armadura-antidisturbios", "Armadura pesada antidisturbios (Pesada)", 3, 4, 1400, 2, "Aparatosa (−1 P en Torpeza)", "Protección 3."),
        ("exoesqueleto-blindado", "Blindaje militar / Exoesqueleto (Muy pesada)", 4, 6, 3500, 2, "Lenta y cantosa (−2 P en Torpeza)", "Protección 4."),
    ]
    for cl, nom, prot, esp, pr, cal, tara, desc in armaduras:
        add_item(cl, nom, "armadura", "cat-armadura", {
            "proteccion": prot, "proteccionMax": prot, "equipada": True,
            "espacios": esp, "precio": pr, "calidad": cal, "tara": tara, "descripcion": desc
        })

    # Útiles y herramientas (págs. 76–77)
    utiles = [
        ("abrecartas-laser", "Abrecartas láser", 0, 50, 2, 0, 0, "Objeto minúsculo. Corta papel, precintos o dedos descuidados."),
        ("botiquin-basico", "Botiquín básico", 1, 200, 2, 3, 0, "Vendas y mercromina para realizar la movida de Curar."),
        ("maletin-medico", "Maletín médico profesional", 2, 800, 2, 5, 1, "Instrumental quirúrgico (+1 a la P en Curar)."),
        ("caja-herramientas", "Caja de herramientas", 2, 300, 2, 0, 0, "Llaves inglesas, alicates y cinta americana para Reparar objetos."),
        ("taller-portatil", "Taller mecánico portátil", 4, 1200, 2, 0, 1, "Soldador y recambios (+1 a la P al Reparar vehículos)."),
        ("ganzuas", "Juego de ganzúas", 0, 150, 2, 0, 0, "Objeto minúsculo para abrir cerraduras mecánicas."),
        ("ordenador-portatil", "Ordenador portátil", 1, 1000, 2, 0, 0, "Permite conectarse al ultranet y Jaquear sistemas."),
        ("kit-jaqueo", "Kit de jaqueo clandestino", 1, 2500, 3, 0, 1, "Pinzas y decodificadores (+1 a la P al Jaquear sistemas o androides)."),
        ("gafas-vision-nocturna", "Gafas de visión nocturna", 1, 900, 2, 0, 1, "Permite ver en la oscuridad de túneles y cloacas."),
        ("mascara-antigas", "Máscara antigás", 1, 250, 2, 0, 0, "Protege de humos tóxicos y gases lacrimógenos."),
        ("traje-espacial-estandar", "Traje espacial estándar", 3, 3600, 2, 0, 0, "Escafandra reglamentaria con oxígeno para el vacío."),
        ("walkie-talkie", "Pareja de walkie-talkies", 1, 120, 2, 0, 0, "Comunicación por radio de corto alcance."),
        ("cuerda-garfio", "Cuerda con garfio (15 m)", 2, 100, 2, 0, 0, "Para escalar o amarrar prisioneros."),
        ("grilletes-acero", "Grilletes de acero", 0, 80, 2, 0, 0, "Objeto minúsculo. Esposas metálicas."),
    ]
    for cl, nom, esp, pr, cal, usos, bon, desc in utiles:
        add_item(cl, nom, "equipo", "cat-equipo", {
            "espacios": esp, "precio": pr, "calidad": cal, "usos": usos, "usosMax": usos, "bonificadorP": bon, "descripcion": desc
        })

    # Munición y Drogas
    municiones = [
        ("municion-ligera", "Cargador de munición ligera (Pistola / Subfusil)", 1, 40, 3, "ligera"),
        ("cartuchos-escopeta", "Caja de cartuchos de posta (Escopeta)", 1, 50, 3, "escopeta"),
        ("municion-pesada", "Cargador de munición pesada (Fusil / Magnum)", 1, 80, 3, "pesada"),
        ("bateria-laser", "Batería de células energéticas (Láser)", 1, 150, 3, "laser"),
    ]
    for cl, nom, esp, pr, usos, calb in municiones:
        add_item(cl, nom, "municion", "cat-municion", {
            "espacios": esp, "precio": pr, "usos": usos, "usosMax": usos, "calibre": calb, "descripcion": f"{usos} recargas."
        })

    drogas = [
        ("kalimotxo-garrafon", "Litro de kalimotxo de garrafón", 1, 5, 1, "+1 a la P en el primer chequeo de Debilidad."),
        ("orujo-axturiano", "Botella de Orujo Axturiano 70º", 1, 20, 2, "Ignora −2 P por daño Crítico durante una escena."),
        ("espid-mutante", "Papelina de Espid Mutante", 0, 100, 2, "+2 a la P en Torpeza durante una escena; luego deja «Bajón químico»."),
        ("furia-de-taigeto", "Inhalador de «Furia de Taigeto»", 0, 250, 2, "+2 a la P en Debilidad y +1 daño cuerpo a cuerpo; luego causa 2 daño Leve."),
        ("neurona-express", "Pastillas «Neurona Express»", 0, 180, 2, "+2 a la P en Estupidez durante una hora; luego deja jaqueca (tara temporal)."),
    ]
    for cl, nom, esp, pr, cal, ef in drogas:
        add_item(cl, nom, "droga", "cat-droga", {
            "espacios": esp, "precio": pr, "calidad": cal, "efecto": ef, "descripcion": ef
        })

    return items


def clonar_item_embebido(catalogo_items, actor_id, clave_item, ubicacion="encima", calidad_override=None):
    base = next((i for i in catalogo_items if i["flags"][MOD]["clave"] == clave_item), None)
    if not base:
        return None
    copia = copy.deepcopy(base)
    copia["_id"] = fid(f"{actor_id}:item:{clave_item}:{ubicacion}")
    copia["system"]["ubicacion"] = ubicacion
    if calidad_override is not None:
        copia["system"]["calidad"] = calidad_override
    return copia


# ───────────────────────── 2. LOS 6 PEJOTAS DE «LOS DE FIDELKASTRO» (págs. 38–43) + COMANDO ─────────────────────────
def construir_pejotas(catalogo_items):
    actores = []
    f_id = fid("folder:act:fidelkastro")

    pejotas_datos = [
        {
            "slug": "fidel",
            "nombre": "Fidel",
            "mote": "Fidelkastro",
            "concepto": "Exconvicto vengativo y líder revolucionario",
            "cita": "¡La revolución no se televisa, se dispara en toda la jeta!",
            "lugarNacimiento": "Barakaldo",
            "residencia": "Piso franco en Rekalde (Neobilbao)",
            "quieresCargarte": "A la familia Orujo y al juez que nos metió en Basauri",
            "jugariasPellejo": "Por mis muchachos del comando",
            "funcionComando": "Líder indiscutible y estratega",
            "ineptitudes": {"torpeza": 50, "debilidad": 45, "estupidez": 55, "asocialidad": 45},
            "flipadas": {
                "torpeza": ["Disparar con el puro en la boca"],
                "debilidad": ["Pelea sucia de patio de cárcel"],
                "estupidez": ["Planificar golpes y fugas"],
                "asocialidad": ["Arenga revolucionaria", "Mirada de psicópata"]
            },
            "tarasPermanentes": ["Tuerto", "Obsesión con el Comandante"],
            "salud": {"leve": 5, "grave": 5, "critico": 3},
            "puteo": 1,
            "proteccion": 1,
            "pasta": 1200,
            "extras": ["Reducir un 5 % Asocialidad", "Salud adicional (+1 Grave)"],
            "equipo": [("pistola-estandar", "encima"), ("machete-hacha", "encima"), ("chupa-cuero", "encima"), ("municion-ligera", "encima")],
            "biografia": "Fundador y cabecilla de «Los de Fidelkastro». Acaba de salir del penal de Basauri con sus compañeros y unos viejos planos de la mansión Orujo bajo el brazo."
        },
        {
            "slug": "la-jenny",
            "nombre": "Jennifer López de Heredia",
            "mote": "La Jenny",
            "concepto": "Gladiadora punki y macarra de barrio",
            "cita": "¿Me estás mirando el chándal o quieres que te arranque la tráquea?",
            "lugarNacimiento": "Santutxu",
            "residencia": "Gimnasio abandonado en Rekalde",
            "quieresCargarte": "A los promotores pijos de la Arena Sangrienta",
            "jugariasPellejo": "Por mi moto y por Fidel",
            "funcionComando": "Músculo de choque y conductora",
            "ineptitudes": {"torpeza": 40, "debilidad": 35, "estupidez": 65, "asocialidad": 55},
            "flipadas": {
                "torpeza": ["Conducir motos y furgonetas a lo loco"],
                "debilidad": ["Mamporro de campeonato", "Aguantar de pie sangrando"],
                "estupidez": ["Trucos sucios de la Arena Sangrienta"],
                "asocialidad": ["Intimidar escupiendo al suelo"]
            },
            "tarasPermanentes": ["Mal perder explosivo", "Cicatrices de la Arena"],
            "salud": {"leve": 5, "grave": 5, "critico": 3},
            "puteo": 1,
            "proteccion": 2,
            "pasta": 900,
            "extras": ["Reducir un 5 % Debilidad", "Salud adicional (+1 Grave)"],
            "equipo": [("escopeta-recortada", "encima"), ("puno-americano", "encima"), ("chaleco-antibalas", "encima"), ("cartuchos-escopeta", "encima")],
            "biografia": "Exluchadora de la Arena Sangrienta de Neobilbao. Reparte estopa primero y ni siquiera pregunta después."
        },
        {
            "slug": "mbaka-fataki",
            "nombre": "Mbaka Fataki",
            "mote": "El Pum",
            "concepto": "Artificiero chalado y activista radical",
            "cita": "¡Si no huele a amonal por la mañana, no es un buen día!",
            "lugarNacimiento": "Suburbios de Eurovegas",
            "residencia": "Sótano lleno de cables en Rekalde",
            "quieresCargarte": "Cualquier edificio de más de tres plantas donde vivan pijos",
            "jugariasPellejo": "Por una buena explosión en hora punta",
            "funcionComando": "Experto en explosivos y demoliciones",
            "ineptitudes": {"torpeza": 45, "debilidad": 55, "estupidez": 40, "asocialidad": 55},
            "flipadas": {
                "torpeza": ["Implante Acelerón (anticipación en iniciativa)", "Lanzar granadas al hueco exacto"],
                "debilidad": ["Soportar ondas expansivas"],
                "estupidez": ["Fabricar y manipular explosivos", "Sabotear sistemas eléctricos"],
                "asocialidad": ["Risa desquiciada"]
            },
            "tarasPermanentes": ["Sordo de un oído por los petardazos", "Dedos chamuscados"],
            "salud": {"leve": 5, "grave": 4, "critico": 3},
            "puteo": 1,
            "proteccion": 1,
            "pasta": 1100,
            "extras": ["Reducir un 5 % Estupidez", "Material a elegir (Explosivos)"],
            "equipo": [("pistola-precaria", "encima"), ("granada-fragmentacion", "encima"), ("carga-amonal", "macuto"), ("petardo-casero", "encima"), ("caja-herramientas", "macuto")],
            "biografia": "Artificiero oficial de «Los de Fidelkastro». Siempre lleva encima suficientes petardos como para poner en órbita medio barrio."
        },
        {
            "slug": "el-mierdas",
            "nombre": "Higinio",
            "mote": "El Mierdas",
            "concepto": "Rata de alcantarilla y despojo escurridizo",
            "cita": "¡No me peguéis en la cara, que vivo de mi cuerpo!",
            "lugarNacimiento": "Cloacas de la Ría de Neobilbao",
            "residencia": "Alcantarilla 14-B",
            "quieresCargarte": "A los maderos que me quitaron el carrito del chatarreo",
            "jugariasPellejo": "Por una lata de albóndigas sin caducar",
            "funcionComando": "Infiltración, robo y canario chivato",
            "ineptitudes": {"torpeza": 35, "debilidad": 65, "estupidez": 50, "asocialidad": 45},
            "flipadas": {
                "torpeza": ["Escurrirse por cualquier agujero", "Forzar cerraduras y birlar carteras"],
                "debilidad": ["Hacerse el muerto"],
                "estupidez": ["Canario chivato (detectar emboscadas)", "Orientarse por las cloacas"],
                "asocialidad": ["Dar pena y asco a partes iguales"]
            },
            "tarasPermanentes": ["Olor a vertedero", "Cobarde patológico"],
            "salud": {"leve": 5, "grave": 4, "critico": 3},
            "puteo": 2,
            "proteccion": 0,
            "pasta": 650,
            "extras": ["Reducir un 5 % Torpeza", "Punto de puteo adicional"],
            "equipo": [("navaja-muelle", "encima"), ("ganzuas", "encima"), ("linterna-dinamo", "encima"), ("cuerda-garfio", "macuto")],
            "biografia": "Pequeño, maloliente y traicionero, pero nadie se cuela mejor por una rejilla de ventilación ni huele antes a la madera."
        },
        {
            "slug": "paqui-y-paca",
            "nombre": "Paqui y Paca",
            "mote": "Las Mellizas",
            "concepto": "Siamesas matonas y curritas explotadas",
            "cita": "Paqui: ¡Te voy a partir las piernas! — Paca: ¡Y yo los brazos, imbécil!",
            "lugarNacimiento": "Maternidad clandestina de Sestao",
            "residencia": "Piso franco en Rekalde",
            "quieresCargarte": "A los médicos genetistas del DCD y los trillizos Gordobil",
            "jugariasPellejo": "La una por la otra (no nos queda más remedio)",
            "funcionComando": "Fuerza bruta pesada e intimidación doble",
            "ineptitudes": {"torpeza": 60, "debilidad": 30, "estupidez": 55, "asocialidad": 50},
            "flipadas": {
                "torpeza": ["Cuatro ojos ven más que dos"],
                "debilidad": ["Fuerza descomunal a cuatro manos", "Aguante de tanque"],
                "estupidez": ["Discutir hasta volver loco al rival"],
                "asocialidad": ["Intimidación en estéreo"]
            },
            "tarasPermanentes": ["Siamesas mal avenidas", "Bocachancla (Paca no se calla nunca)"],
            "salud": {"leve": 5, "grave": 5, "critico": 4},
            "puteo": 1,
            "proteccion": 2,
            "pasta": 1000,
            "extras": ["Salud adicional (+1 Grave)", "Salud adicional (+1 Crítico)"],
            "equipo": [("llave-inglesa-tocha", "encima"), ("escopeta-corredera", "encima"), ("chaleco-antibalas", "encima"), ("cartuchos-escopeta", "encima")],
            "biografia": "Dos cabezas y un solo cuerpo de pura mala hostia proletaria. Discuten por todo salvo cuando toca machacar cráneos pijos."
        },
        {
            "slug": "sor-citroena",
            "nombre": "Sor Citroëna",
            "mote": "La Monja",
            "concepto": "Exmonja sanitaria y jáquer autodidacta",
            "cita": "Que Yisus 2.0 te perdone, hijo mío, porque yo te voy a meter 220 voltios.",
            "lugarNacimiento": "Convento de Santa Teodosia (Burgus)",
            "residencia": "Piso franco en Rekalde",
            "quieresCargarte": "A Sor Teodosia y a los jerarcas de la Orden de Carlsagan",
            "jugariasPellejo": "Por los niños puteados y los desfavorecidos",
            "funcionComando": "Médica de campaña y jáquer del comando",
            "ineptitudes": {"torpeza": 50, "debilidad": 60, "estupidez": 35, "asocialidad": 50},
            "flipadas": {
                "torpeza": ["Conducir furgonetas como alma que lleva el diablo"],
                "debilidad": ["Fe inquebrantable"],
                "estupidez": ["Cirugía y primeros auxilios de urgencia", "Jaquear ordenadores y androides"],
                "asocialidad": ["Apariencia de monjita inocente"]
            },
            "tarasPermanentes": ["Hábito monjil inconfundible", "Sermoneadora"],
            "salud": {"leve": 5, "grave": 4, "critico": 3},
            "puteo": 2,
            "proteccion": 1,
            "pasta": 1400,
            "extras": ["Reducir un 5 % Estupidez", "Punto de puteo adicional"],
            "equipo": [("maletin-medico", "encima"), ("ordenador-portatil", "encima"), ("porra-electrica", "encima"), ("pistola-estandar", "encima")],
            "biografia": "Renegó de Las Esclavas de la Santa Pupa cuando vio el percal. Ahora cose tripas mutantes y piratea cajeros para la Causa."
        },
    ]

    for d in pejotas_datos:
        aid = fid(f"actor:pj:{d['slug']}")
        emb = [clonar_item_embebido(catalogo_items, aid, cl, ub) for cl, ub in d["equipo"]]
        emb = [x for x in emb if x is not None]
        actores.append({
            "_id": aid,
            "name": d["nombre"],
            "type": "pejota",
            "img": ruta(f"retratos/{d['slug']}.webp"),
            "system": {
                "mote": d["mote"],
                "concepto": d["concepto"],
                "cita": d["cita"],
                "lugarNacimiento": d["lugarNacimiento"],
                "residencia": d["residencia"],
                "quieresCargarte": d["quieresCargarte"],
                "jugariasPellejo": d["jugariasPellejo"],
                "funcionComando": d["funcionComando"],
                "ineptitudes": d["ineptitudes"],
                "marcasInvolucion": {"torpeza": False, "debilidad": False, "estupidez": False, "asocialidad": False},
                "flipadas": d["flipadas"],
                "tarasPermanentes": d["tarasPermanentes"],
                "tarasTemporales": [],
                "salud": {
                    "value": d["salud"]["leve"] + d["salud"]["grave"] + d["salud"]["critico"],
                    "max": d["salud"]["leve"] + d["salud"]["grave"] + d["salud"]["critico"],
                    "leve": {"actual": 0, "max": d["salud"]["leve"]},
                    "grave": {"actual": 0, "max": d["salud"]["grave"]},
                    "critico": {"actual": 0, "max": d["salud"]["critico"]},
                    "estabilizado": True,
                },
                "puteo": {"value": d["puteo"], "max": d["puteo"]},
                "proteccion": {"actual": d["proteccion"], "max": d["proteccion"], "cobertura": 0},
                "pasta": d["pasta"],
                "oportunidadUps": False,
                "bonoACien3d10": False,
                "extras": d["extras"],
                "biografia": f"<p>{esc(d['biografia'])}</p>",
                "notas": "",
            },
            "prototypeToken": {
                "name": d["mote"],
                "displayName": 40,
                "actorLink": True,
                "disposition": 1,
                "texture": {"src": ruta(f"tokens/{d['slug']}.webp")},
                "bar1": {"attribute": "salud"},
                "bar2": {"attribute": "puteo"},
                "displayBars": 40,
            },
            "items": emb,
            "effects": [],
            "folder": f_id,
            "flags": {MOD: {"clave": d["slug"], "tipo": "pj", "figura": ruta(f"figuras/{d['slug']}.webp")}},
            "_stats": stats_doc(),
        })

    # Ficha del Comando «Los de Fidelkastro»
    cmd_id = fid("actor:comando:los-de-fidelkastro")
    actores.append({
        "_id": cmd_id,
        "name": "Comando «Los de Fidelkastro»",
        "type": "comando",
        "img": ruta("iconos/cat-comando.webp"),
        "system": {
            "lema": "¡Patria, Kalimotxo o Muerte!",
            "saludoSecreto": "Encender un puro invisible y rascarse la entrepierna",
            "baseOperaciones": "Trastienda húmeda en el barrio de Rekalde (Neobilbao)",
            "pastaComun": 1500,
            "factorIra": 2,
            "personal": [
                {"nombre": "Fidel «Fidelkastro»", "rol": "Líder y estratega", "actorUuid": f"Actor.{fid('actor:pj:fidel')}"},
                {"nombre": "La Jenny", "rol": "Músculo de choque y conductora", "actorUuid": f"Actor.{fid('actor:pj:la-jenny')}"},
                {"nombre": "Mbaka Fataki", "rol": "Experto en explosivos", "actorUuid": f"Actor.{fid('actor:pj:mbaka-fataki')}"},
                {"nombre": "El Mierdas", "rol": "Infiltración y canario chivato", "actorUuid": f"Actor.{fid('actor:pj:el-mierdas')}"},
                {"nombre": "Paqui y Paca", "rol": "Fuerza bruta pesada", "actorUuid": f"Actor.{fid('actor:pj:paqui-y-paca')}"},
                {"nombre": "Sor Citroëna", "rol": "Médica y jáquer", "actorUuid": f"Actor.{fid('actor:pj:sor-citroena')}"},
            ],
            "basesIdeologicas": [
                "Marxismo-Yarritismo ortodoxo",
                "Redistribución violenta de los ecus ajenos",
            ],
            "gentuzaConocida": [
                "Álex Abadíe y Patricia Pecado (Comando Agapimú)",
                "Un traficante de armas del puerto espacial La Paloma",
            ],
            "accionesObjetivos": [
                "Dar un golpe en la mansión de la familia Orujo",
                "Desmantelar el gran plan secreto del Club Gilderberg",
            ],
            "rasgosUsados": [],
            "notas": "<p>Recién salidos del penal de Basauri con los viejos planos de la mansión Orujo que les legó un anciano compañero de celda.</p>",
        },
        "prototypeToken": {
            "name": "Los de Fidelkastro",
            "displayName": 40,
            "actorLink": True,
            "disposition": 1,
            "texture": {"src": ruta("iconos/cat-comando.webp")},
        },
        "items": [],
        "effects": [],
        "folder": f_id,
        "flags": {MOD: {"clave": "comando-fidelkastro"}},
        "_stats": stats_doc(),
    })

    return actores


# ───────────────────────── 3. PENEJOTAS, GRUPOS, OPRESORES Y BICHOS (Cap. 4 y 6) ─────────────────────────
def construir_penejotas():
    pnjs = []

    def add_pnj(clave, nombre, carpeta_key, arte_slug, subtipo, pf, dfp, dft, pm, dmp, dmt, salud, prot, bonus_puteo, taras, flipadas, cita, bio):
        aid = fid(f"actor:pnj:{clave}")
        tiene_fig = arte_slug in ("ramon-yarritu", "donato-el-mekes", "androide-s-tir-a2", "mercenarios", "trapichero-espabilado", "piratas-espaciales")
        pnjs.append({
            "_id": aid,
            "name": nombre,
            "type": "penejota",
            "img": ruta(f"retratos/{arte_slug}.webp"),
            "system": {
                "concepto": "Grupo de enemigos" if subtipo == "grupo" else ("Criatura mutante" if subtipo == "bicho" else "Penejota"),
                "cita": cita,
                "subtipo": subtipo,
                "miembrosIniciales": salud if subtipo == "grupo" else 1,
                "pf": pf,
                "danoFisicoParcial": dfp,
                "danoFisicoTotal": dft,
                "pm": pm,
                "danoMentalParcial": dmp,
                "danoMentalTotal": dmt,
                "salud": {"value": salud, "max": salud, "marcadas": 0},
                "proteccion": prot,
                "bonusPuteo": bonus_puteo,
                "taras": taras,
                "tarasMarcadasTurno": 0,
                "flipadas": flipadas,
                "defensaTotal": False,
                "biografia": f"<p>{bio}</p>",
                "notas": "",
            },
            "prototypeToken": {
                "name": nombre,
                "displayName": 20,
                "actorLink": False,
                "disposition": -1,
                "texture": {"src": ruta(f"tokens/{arte_slug}.webp")},
                "bar1": {"attribute": "salud"},
                "displayBars": 20,
            },
            "items": [],
            "effects": [],
            "folder": fid(f"folder:act:{carpeta_key}"),
            "flags": {MOD: {"clave": clave, **({"figura": ruta(f"figuras/{arte_slug}.webp")} if tiene_fig else {})}},
            "_stats": stats_doc(),
        })

    # Aventura 1: Zirimiri (págs. 173–176)
    add_pnj(
        "donato-el-mekes", "Donato «El Mekes»", "zirimiri", "donato-el-mekes", "individuo",
        5, 2, 4, 7, 1, 2, 6, 2, 1,
        ["Peluquín escurridizo", "Escocido con tanto látex"],
        ["Armadura de gladiador (Protección 2)", "Revólver tocho (daño +1)", "Buscar cobertura"],
        "¿Crees tú que me tiembla el pulso con esto? ¡En Marbella me cargué hasta al apuntador!",
        "Líder de la banda «Los Trapis de Vista Alegre» y patrocinador de gladiadores punkis (pág. 174)."
    )
    add_pnj(
        "gladiadores-punkis", "Gladiadores punkis (Grupo pequeño)", "zirimiri", "gladiadores-punkis", "grupo",
        7, 1, 2, 9, 0, 1, 4, 0, 0,
        ["Difíciles de mirar", "Asilvestraos"],
        ["Pistola precaria", "Pelea sucia (daño +1)"],
        "¡Trae pacá eso, joder!",
        "Secuaces del Mekes vestidos como el hermano malote de Locomía (pág. 174). Cada punto de Salud representa a 1 gladiador."
    )
    add_pnj(
        "grupo-androides-s-tir-a2", "Grupo de androides S-TIR-A2", "zirimiri", "androide-s-tir-a2", "grupo",
        7, 1, 2, 8, 1, 2, 3, 0, 0,
        ["Articulaciones rígidas"],
        ["Sopapo táser (daño +1)", "Pistolilla integrada", "Modo jukebox (−1 a P en chequeos de Asocialidad)"],
        "No puede pasar.",
        "Androides de seguridad y protocolo de la familia Orujo, capaces de actuar como guardaespaldas o animar una fiesta con una ranchera (pág. 176)."
    )
    add_pnj(
        "grupo-drones-combate", "Grupo de drones de combate", "zirimiri", "androide-s-tir-a2", "grupo",
        6, 2, 4, 8, 1, 2, 5, 0, 0,
        ["Sensor de frenada disfuncional"],
        ["Lluvia de rayitos láser (daño +1 muy cerca)", "Disparos automáticos", "Autodestrucción (al perder el último punto de Salud, explota y causa 3/5 a los cercanos)"],
        "Muere, escoria [con voz enlatada].",
        "Drones voladores armados de los Orujo (pág. 176)."
    )

    # Aventura 2: Mi Pequeño Poni de los Cojones (págs. 175–185)
    add_pnj(
        "patricia-pecado", "Patricia Pecado (Comando Agapimú)", "poni", "patricia-y-alex", "individuo",
        4, 3, 6, 4, 3, 6, 8, 1, 2,
        ["Manca de un brazo", "Obsesionada con su herencia y con Ponito"],
        ["Subfusil automático (daño +2)", "Carisma de icono mutante", "Conoce los secretos de la mansión Orujo"],
        "No puedes imaginar lo importante que será recuperar ese juguete de casa de mis papis…",
        "Antes Patricia Orujo; hoy colíder del Comando Agapimú junto a Álex Abadíe (pág. 139 y 175)."
    )
    add_pnj(
        "alex-abadie", "Álex Abadíe (Comando Agapimú)", "poni", "patricia-y-alex", "individuo",
        6, 2, 4, 5, 2, 4, 6, 1, 1,
        ["Calvo y anodino", "Dependiente emocional de Patricia"],
        ["Veterano del comando original", "Pistola semiautomática (daño +1)", "Coordenadas aproximadas de Axturias"],
        "Conseguiremos esos planos, mi amor, no te preocupes.",
        "Único superviviente activo del comando original de Ramón Yarritu (pág. 139 y 175)."
    )
    add_pnj(
        "cayetana-de-butron", "Cayetana de Butrón (Viuda de Orujo)", "poni", "cayetana-orujo", "individuo",
        8, 1, 2, 4, 3, 6, 4, 0, 2,
        ["Adoradora del lujo y las cremitas", "Vicios inconfesables con Ponito"],
        ["Millonaria opresora", "Llamar a seguridad privada", "Miembro del Club Gilderberg"],
        "Tras la próxima cumbre en Salina Silver activaremos la fase dos del plan y ¡se van a cagar!",
        "Matriarca de la familia Orujo en su mansión de Abando (pág. 111 y 184)."
    )
    add_pnj(
        "sirvientes-morenitos", "Gualdo y los sirvientes de la mansión", "poni", "pijos-opresores", "grupo",
        8, 1, 2, 7, 1, 2, 4, 0, 0,
        ["Mal pagados", "En tanga de leopardo"],
        ["Bandejazo de plata", "Conocen cada rincón de la mansión"],
        "¿Desean otro canapé de caviar sintético, señores?",
        "Servicio doméstico explotado de las fiestas de Cayetana en la mansión Orujo (pág. 181)."
    )

    # Aventura 3: Revelación Mariana (págs. 186–200)
    add_pnj(
        "la-laganas", "La Lagañas (Chatarrera de Sestao)", "mariana", "la-laganas", "individuo",
        7, 0, 1, 5, 2, 4, 4, 0, 0,
        ["La ablandan las causas justas", "Tuerta"],
        ["Brazo calculadora", "¿Me tomas por tonta? (si nota que intentan mentirle)", "Pistola (daño +1)"],
        "No he sido capaz de quitarle del todo el olor a tocino al Fitipaldi IV, pero lo he dejado fino fino.",
        "Vendedora clandestina de naves espaciales de segunda mano en Sestao (pág. 188)."
    )
    add_pnj(
        "mineros-locos-grupo", "Grupo de mineros locos de Axturias", "mariana", "mineros-locos-axturias", "grupo",
        6, 2, 4, 8, 1, 2, 5, 0, 0,
        ["Fanáticos del Gran Gato", "Puestos de polvo rojo"],
        ["Picos, palas y escopetas viejas (daño +1)", "Robar condensadores de refractancia"],
        "¡Energía atómica para el Gran Gato!",
        "Sectarios enloquecidos que custodian el perímetro del Zigurat en Axturias (pág. 121 y 190)."
    )
    add_pnj(
        "mariano-r", "Mariano R. (Líder sectario del Zigurat)", "mariana", "mariano-y-gran-gato", "individuo",
        7, 1, 2, 6, 2, 4, 4, 2, 3,
        ["Miope", "Discurso incoherente"],
        [
            "Verborrea anestésica",
            "Protecciones flipadas (Protección 2 bajo la capa de leopardo)",
            "Convocar esbirros (aparece un minero de Salud 1 que ataca o se interpone; evitable con Estupidez/Asocialidad vs PM6)",
        ],
        "Es el vecino el que elige al Gran Gato y es el Gran Gato el que quiere que sean los vecinos el Gran Gato.",
        "Líder fanático de la secta del Templo del Gran Gato. Lleva un sobre con 15 000 ecus en el bolsillo (pág. 199)."
    )
    add_pnj(
        "latitatun", "Latitatún (Guardaespaldas acorazado)", "mariana", "mariano-y-gran-gato", "individuo",
        4, 3, 6, 9, 0, 1, 8, 2, 0,
        ["Le dio un aire de pequeño", "Armadura pesada (y cutre)", "Soldaduras reguleras"],
        [
            "Armadura de latas (Protección 2)",
            "Cañón láser (daño +1; solo 2 disparos por escena antes de recargar batería varios minutos)",
            "Sierras en el antebrazo",
        ],
        "¡LATITATÚN APLASTA!",
        "Mole embutida en chatarra soldada y armada con un cañón láser industrial de 6000 ecus (pág. 199)."
    )
    add_pnj(
        "el-gran-gato", "El Gran Gato (Aberración del Zigurat)", "mariana", "mariano-y-gran-gato", "bicho",
        3, 3, 6, 9, 0, 1, 8, 2, 0,
        ["Desbocado", "Sordociego", "Mutaciones inestables"],
        [
            "Latigazos tentaculares (dos ataques)",
            "Estrangular",
            "Onda atómica (mismo efecto que explosivo medio 3/5; 1 vez)",
            "Piel dura (Protección 2)",
            "Regenerarse (descansa 2 turnos y recupera la mitad de la Salud perdida)",
        ],
        "¡MIAUGRRRRRGH!",
        "Monstruo mutante radiactivo adorado como un dios en las entrañas de la Virgen del Carmen (pág. 199)."
    )
    add_pnj(
        "ciervos-alados-feos", "Estampida de ciervos alados feos", "mariana", "bichos-mutantes", "grupo",
        6, 2, 4, 9, 0, 1, 6, 0, 0,
        ["Vuelo torpe", "Ciegos de furia"],
        ["Estamparse contra el parabrisas", "Cornada mutante (daño +1)"],
        "¡BERRIDO ESTRIDENTE!",
        "Fauna autóctona de Axturias famosa por estrellarse contra las naves al aterrizar (pág. 125 y 189)."
    )
    add_pnj(
        "bicho-esmayao", "Bicho esmayao (Cría del Gran Gato)", "mariana", "bichos-mutantes", "bicho",
        6, 2, 4, 9, 0, 1, 4, 0, 0,
        ["Muerto de hambre", "Se distrae con cualquier trozo de carne"],
        ["Mordisco ansioso (daño +1)", "Saltar desde los conductos"],
        "¡Ñam, ñam, grrrr!",
        "Criaturas menores criadas en las celdas del Zigurat (pág. 126 y 196)."
    )

    # Capítulo 4: Fuerzas del Orden, Opresores, Despojos y Piratas (págs. 105–135)
    add_pnj(
        "maderos-estandar", "Grupo de Maderos estándar (Policía)", "opresores", "maderos-estandar", "grupo",
        6, 2, 4, 7, 1, 2, 5, 1, 0,
        ["Burocráticos", "Se venden por un buen soborno"],
        ["Porra eléctrica y pistola reglamentaria (daño +1)", "Chaleco ligero (Protección 1)", "Pedir refuerzos por radio"],
        "¡Alto a la autoridad! ¡Documentación en la boca!",
        "Patrulla policial habitual de Neobilbao (pág. 105)."
    )
    add_pnj(
        "antidisturbios-elite", "Antidisturbios de élite", "opresores", "antidisturbios-elite", "individuo",
        4, 3, 6, 7, 1, 2, 8, 3, 1,
        ["Visión reducida por el casco", "Poca iniciativa propia"],
        ["Armadura antidisturbios (Protección 3)", "Escopeta o subfusil (daño +2)", "Gases lacrimógenos"],
        "¡Disuelvan la manifestación o abrimos fuego!",
        "Fuerzas de choque acorazadas para reprimir disturbios mutantes (pág. 106)."
    )
    add_pnj(
        "mercenarios-estandar", "Pareja de Mercenarios a sueldo", "opresores", "mercenarios", "grupo",
        5, 2, 4, 6, 2, 4, 4, 2, 1,
        ["Solo les importa cobrar", "Sin escrúpulos"],
        ["Fusil de asalto (daño +2)", "Chaleco antibalas (Protección 2)", "Granada de mano"],
        "Nada personal, feos: los Orujo pagan al contado.",
        "Matones profesionales contratados por corporaciones y familias pijas (pág. 110)."
    )
    add_pnj(
        "bargo-gordobil", "Bargo Gordobil (Mente criminal del DCD)", "opresores", "pijos-opresores", "individuo",
        8, 1, 2, 3, 3, 6, 4, 1, 3,
        ["Arrogante hasta la náusea", "Necesita presumir de sus planes"],
        ["Genio genetista del DCD", "Inyectar suero mutágeno experimental", "Guardaespaldas y torretas"],
        "Vuestro ADN es un borrador lamentable; permitid que lo corrija.",
        "Uno de los trillizos Gordobil, cerebro científico de los laboratorios DCD (pág. 113 y 159)."
    )
    add_pnj(
        "despojos-violentos", "Horda de Despojos violentos", "opresores", "despojos-violentos", "grupo",
        6, 2, 4, 9, 0, 1, 6, 0, 0,
        ["Fotofobia", "Sin líder ni estrategia"],
        ["Tuberías oxidadas y mordiscos (daño +1)", "Emboscar en la oscuridad"],
        "¡Carne tierna en el túnel!",
        "Habitantes degenerados de las cloacas y túneles abandonados del metro (pág. 114)."
    )
    add_pnj(
        "la-cosa-rompeojales", "La Cosa «Rompeojales»", "opresores", "bichos-mutantes", "bicho",
        3, 3, 6, 8, 1, 2, 10, 2, 2,
        ["Comportamiento errático", "Sensible a los focos potentes"],
        ["Fuerza monstruosa (daño +2)", "Piel encallecida (Protección 2)", "Arrastrar hacia las sombras"],
        "¡GRRRRROOOAAAR!",
        "Terror de los subterráneos de Eurovegas y las cloacas profundas (pág. 115 y 160)."
    )
    add_pnj(
        "trapichero-espabilado", "Trapichero espabilado", "opresores", "trapichero-espabilado", "individuo",
        7, 1, 2, 5, 2, 4, 4, 0, 0,
        ["Avaro", "Siempre tiene una salida trasera"],
        ["Navaja oculta (daño +1)", "Ojo para el regateo", "Conoce a toda la chusma del barrio"],
        "Bonito cacharro me traes, pero está rallao: te doy cien ecus y me arriesgo.",
        "Comerciante del mercado negro y parroquiano de las tabernas portuarias (pág. 115)."
    )
    add_pnj(
        "piratas-espaciales", "Banda de Piratas del Circuito Undercósmico", "opresores", "piratas-espaciales", "grupo",
        5, 2, 4, 7, 1, 2, 6, 1, 1,
        ["Codiciosos", "Borrachos de orujo estelar"],
        ["Abordaje con garfios magnéticos", "Subfusiles y sables (daño +2)", "Traje espacial parcheado (Protección 1)"],
        "¡Soltad la carga y los condensadores o abrimos las esclusas!",
        "Saqueadores de los cinturones de asteroides en las rutas ilegales (pág. 123)."
    )

    return pnjs


# ───────────────────────── 4. VEHÍCULOS Y NAVES ESPACIALES ─────────────────────────
def construir_vehiculos():
    vehs = []
    f_id = fid("folder:act:vehiculos")
    datos = [
        ("llamaja-gladiator", "Llamaja voladora RD500 (Gladiator edition)", "terrestre", 5, 2, 4, 7, "1–2", 2, 4500, ["Volar a ras", "Giros precisos"], ["Remendada", "Humo tóxico"], "Moto aerodeslizante de Donato el Mekes y sus gladiadores punkis (pág. 174)."),
        ("furgoneta-comando", "Furgoneta de reparto del Comando", "terrestre", 5, 3, 5, 10, "1–8", 2, 6000, ["Amplio maletero para bultos", "Chasis duro"], ["Lenta en las curvas"], "Furgoneta abollada para llevar a toda la banda de misión (pág. 84)."),
        ("lechera-policial", "Lechera blindada de la Madera", "terrestre", 4, 3, 6, 12, "1–10", 2, 18000, ["Blindaje antidisturbios (Protección 2)", "Sirena aturdidora"], ["Radio conectada a la central"], "Furgón policial acorazado de Neobilbao (pág. 85)."),
        ("fitipaldi-iv", "Carguero ligero «Fitipaldi IV»", "espacial", 5, 2, 4, 10, "1–8", 2, 300000, ["Remolque diésel acoplado", "Bodega frigorífica", "Cañoncito defensivo (daño +1)"], ["Olor perpetuo a tocino rancio", "Condensador de refractancia temperamental"], "Carguero de segunda mano que ofrece la Lagañas en Sestao para viajar a Axturias (pág. 121 y 188)."),
        ("caza-espacial", "Caza espacial interceptor", "espacial", 3, 3, 6, 8, "1–2", 2, 500000, ["Cañones láser gemelos (daño +2)", "Propulsores de combate"], ["Sin bodega de carga"], "Nave de persecución empleada por mercenarios y piratas espaciales (pág. 122)."),
        ("fragata-recreativa", "Fragata recreativa turística", "espacial", 6, 2, 4, 12, "2–40", 2, 600000, ["Bodega amplia donde colarse de polizón", "Hilo musical"], ["Desarmada", "Llena de chavales de viaje de fin de curso"], "Lanzadera comercial de la ruta Tierra–Axturias (pág. 187)."),
    ]
    for cl, nom, sub, p, lp, lt, est, ocu, cal, pr, flips, taras, desc in datos:
        ico = "cat-nave" if sub == "espacial" else "cat-vehiculo"
        vehs.append({
            "_id": fid(f"actor:veh:{cl}"),
            "name": nom,
            "type": "vehiculo",
            "img": ruta(f"iconos/{ico}.webp"),
            "system": {
                "subtipo": sub,
                "precariedad": p,
                "lenazoParcial": lp,
                "lenazoTotal": lt,
                "salud": {"value": est, "max": est, "marcadas": 0},
                "ocupantes": ocu,
                "calidad": cal,
                "precio": pr,
                "flipadas": flips,
                "taras": taras,
                "tripulacion": [],
                "notas": f"<p>{esc(desc)}</p>",
            },
            "prototypeToken": {
                "name": nom,
                "displayName": 20,
                "actorLink": False,
                "disposition": 0,
                "texture": {"src": ruta(f"iconos/{ico}.webp")},
                "bar1": {"attribute": "salud"},
                "displayBars": 20,
            },
            "items": [],
            "effects": [],
            "folder": f_id,
            "flags": {MOD: {"clave": cl}},
            "_stats": stats_doc(),
        })
    return vehs


# ───────────────────────── 5. CONCEPTOS, TARAS Y FLIPADAS (PACK ITEM) ─────────────────────────
def construir_taras_y_flipadas():
    docs = []
    taras = [
        ("Ciego de verdad", "permanente"), ("Fantasioso", "permanente"), ("Enano", "permanente"),
        ("Cortito", "permanente"), ("Cojo de solemnidad", "permanente"), ("Jorobado", "permanente"),
        ("Tuerto", "permanente"), ("Manco", "permanente"), ("Siameses mal avenidos", "permanente"),
        ("Bocachancla", "permanente"), ("Gatillo fácil", "permanente"), ("Olor a vertedero", "permanente"),
        ("Drogodependiente", "permanente"), ("Alcohólico", "permanente"), ("Cleptómano", "permanente"),
        ("Aturdido", "temporal"), ("Sangrando a chorros", "temporal"), ("Costilla fisurada", "temporal"),
        ("Tobillo torcido", "temporal"), ("Ojo morado", "temporal"), ("Hombro dislocado", "temporal"),
        ("Resacón cósmico", "temporal"), ("Bajón químico", "temporal"), ("Apestados en Sestao", "temporal"),
    ]
    for nom, tipo in taras:
        docs.append({
            "_id": fid(f"tara:{nom}"),
            "name": f"Tara ({tipo}): {nom}",
            "type": "tara",
            "img": ruta("iconos/cat-tara.webp"),
            "system": {"tipo": tipo, "descripcion": f"<p>Tara {tipo} oficial del manual de Acción Mutante.</p>"},
            "effects": [],
            "folder": None,
            "flags": {},
            "_stats": stats_doc(),
        })
    return docs


# ───────────────────────── 6. TABLAS ALEATORIAS (ROLLTABLES) ─────────────────────────
def construir_tablas():
    tablas_def = [
        ("seguridad-mansion-orujo", "Seguridad de la Mansión Orujo (1d10)", "Capítulo 6 · Mi Pequeño Poni de los Cojones (pág. 180)", [
            (1, 2, "Patrulla de drones de combate: Dos drones sobrevuelan el jardín con focos infrarrojos (PF 6, Salud 2)."),
            (3, 4, "Láseres de movimiento en el pasillo: Red de haces invisibles conectada a torreta aturdidora (daño 2/4)."),
            (5, 6, "Androide S-TIR-A2 de guardia: Vigila el acceso con bandeja y táser integrado (PF 7, PM 8)."),
            (7, 8, "Cerradura biométrica Orujo: Exige huella/contraseña de Patricia o jaquear a P5."),
            (9, 10, "Perros dóberman cibernéticos: Dos canes con mandíbulas de titanio sueltos por la planta baja (PF 5, daño 2/4, Salud 4)."),
        ]),
        ("reaccion-globazo", "Reacción al Globazo en la Fiesta (1d10)", "Capítulo 6 · Mi Pequeño Poni de los Cojones (pág. 182)", [
            (1, 2, "Potada monumental: Vomita encima del vestido de diseño de una marquesa pija; todo el salón le mira."),
            (3, 4, "Exaltación terrorista: Se sube a la mesa del bufé a cantar el himno de Acción Mutante a grito pelado."),
            (5, 6, "Paranoia aguda: Cree que los sirvientes morenitos son reptiles alienígenas e intenta placar al más cercano."),
            (7, 8, "Amor robótico: Se enamora perdidamente de un androide S-TIR-A2 y trata de morrearlo en la pista."),
            (9, 10, "Coma etílico selectivo: Se desploma debajo de la mesa de canapés durante media hora (oculto pero inconsciente)."),
        ]),
        ("puertas-zigurat", "Puertas de la Trampa Hidráulica del Zigurat (1d10)", "Capítulo 6 · Revelación Mariana (pág. 197)", [
            (1, 2, "Se abre la Puerta 1 (Norte) y se cierra la 3: El flujo hidráulico empuja hacia el pasillo exterior."),
            (3, 4, "Se abre la Puerta 2 (Este) y se cierra la 4: Queda despejado el acceso hacia el nivel intermedio de celdas."),
            (5, 6, "Se abren las Puertas 3 y 5 simultáneamente: Sale un bicho esmayao hambriento del conducto lateral."),
            (7, 8, "Se abre la Puerta 4 (Oeste) hacia la rampa superior: Chorro de vapor hirviente (P6 o 1 daño)."),
            (9, 10, "Cortocircuito hidráulico: Todas las compuertas del anillo quedan medio abiertas un turno (Torpeza P7 para pasar)."),
        ]),
        ("generador-planetas", "Generador Ranciapocalíptico de Planetas (1d10)", "Capítulo 4 · El Sistema Lácteo (págs. 128–137)", [
            (1, 1, "Planeta minero desértico (estilo Axturias): Polvo rojo, cero mujeres y mineros desquiciados con escopetas."),
            (2, 2, "Colonia balneario para megarricos (estilo Salina Silver): Cúpulas de cristal, clínicas estéticas y seguridad letal."),
            (3, 3, "Mundo santuario teocrático (estilo Carlsagan): Catedrales parabólicas y prohibición total de ser feo."),
            (4, 4, "Vertedero orbital industrial: Montañas de chatarra espacial, lluvia ácida y basureros caníbales."),
            (5, 5, "Colonia agrícola de carne sintética: Cubas clónicas con olor a tocino rancio y capataces con látigo láser."),
            (6, 6, "Prisión planetaria de máxima seguridad: Cantera helada para los mutantes más peligrosos."),
            (7, 7, "Estación de peaje y aduanas (estilo Enlace Burgus): Burocracia infinita y contrabando en cada hangar."),
            (8, 8, "Paraíso fiscal y narcocolonia: Rascacielos de neón barato gobernados por el Club Gilderberg."),
            (9, 9, "Planeta jungla mutágeno: Flora carnívora radiactiva y un laboratorio secreto del DCD en ruinas."),
            (10, 10, "Asteroide taberna del Circuito Undercósmico: Refugio de piratas espaciales y peleas en gravedad baja."),
        ]),
    ]
    out = []
    f_id = fid("folder:tbl:manual")
    for cl, nom, orig, filas in tablas_def:
        tid = fid(f"table:{cl}")
        res = []
        for idx, (rmin, rmax, txt) in enumerate(filas):
            res.append({
                "_id": fid(f"table:{cl}:res:{idx}"),
                "type": "text",
                "name": txt.split(":")[0],
                "description": txt,
                "img": ruta("iconos/emblema-am.webp"),
                "weight": rmax - rmin + 1,
                "range": [rmin, rmax],
                "drawn": False,
                "flags": {},
            })
        out.append({
            "_id": tid,
            "name": nom,
            "description": f"<p><b>Origen:</b> {esc(orig)}</p>",
            "img": ruta("iconos/emblema-am.webp"),
            "formula": "1d10",
            "replacement": True,
            "displayRoll": True,
            "results": res,
            "folder": f_id,
            "flags": {MOD: {"clave": cl}},
            "_stats": stats_doc(),
        })
    return out


# ───────────────────────── 7. DIARIOS DEL MANUAL Y LAS 3 AVENTURAS ─────────────────────────
def construir_diarios():
    diarios = []

    def crear_diario(clave, titulo, carpeta_key, paginas):
        jid = fid(f"journal:{clave}")
        pages_docs = []
        for idx, (ptitulo, phtml) in enumerate(paginas):
            pages_docs.append({
                "_id": fid(f"journal:{clave}:p:{idx}"),
                "name": ptitulo,
                "type": "text",
                "title": {"show": True, "level": 1},
                "text": {"format": 1, "content": phtml},
                "sort": (idx + 1) * 1000,
                "flags": {},
                "_stats": stats_doc(),
            })
        diarios.append({
            "_id": jid,
            "name": titulo,
            "pages": pages_docs,
            "folder": fid(f"folder:jrn:{carpeta_key}"),
            "flags": {MOD: {"clave": clave}},
            "_stats": stats_doc(),
        })

    crear_diario("00-guia-rapida", "00 · Empieza Aquí · Guía Rápida y Chuleta Ranciapocalíptica", "manual", [
        ("Bienvenidos a MR- Acción Mutante", """
        <p><b>¡A por ellos, que son muchos más y están totalmente mazados!</b> Este sistema implementa al 100 % el manual oficial de <i>Acción Mutante: El Juego de Rol</i> (Nosolorol) con automatización completa de mesa:</p>
        <ul>
          <li><b>Chequeos 2d10 simultáneos (Decenas + Unidades):</b> Compara el porcentaje (<code>01</code> a <code>100</code>) para superar tu <b>Ineptitud</b> (sacar <i>más</i> de tu % de Torpeza, Debilidad, Estupidez o Asocialidad) y el dado de Unidades (<code>1</code> a <code>10</code>, donde el <code>0</code> vale <code>10</code>) para no superar la <b>Precariedad efectiva (P)</b> de la amenaza.</li>
          <li><b>¡A cien! (<code>00</code> = 100 %):</b> Éxito automático sin importar tu ineptitud ni la P, más 1 ventaja a elegir en la tarjeta de chat (<i>+2 al daño</i>, <i>tirar 3d10 en el próximo chequeo</i> o <i>marcar 1 tara gratis en el objetivo</i>).</li>
          <li><b>Cero a la izquierda (<code>01</code> a <code>09</code>):</b> Marca automáticamente la casilla de involución de la ineptitud usada. Al marcar las 4 ineptitudes, aparece en tu ficha el botón <b>«¡INVOLUCIONAR!»</b> (+5 % a una ineptitud &lt;90 % a cambio de una nueva flipada o quitar una tara permanente).</li>
          <li><b>Manipulación de dados en el chat (Flipadas y Puteo):</b> Desde la propia tarjeta de chat puedes pulsar <b>Vuelta a la tortilla</b> (intercambiar decenas y unidades), <b>3.er dado</b> o <b>Repetir 2d10</b>.</li>
          <li><b>Fluctuación de Precariedad vs. Daño Base (pág. 25):</b> El sistema aplica todos los modificadores a la <b>P efectiva</b> de la tirada, pero calcula siempre el daño parcial/total según la <b>P inicial</b> de la amenaza.</li>
          <li><b>Convalidar daño por Tara temporal (pág. 68):</b> Ante cualquier golpe, pulsa el botón de la tarjeta de chat o de tu ficha para apuntarte 1 Tara temporal (máx. 3; o convertir 1 en permanente) en lugar de perder casillas de Salud.</li>
        </ul>
        """),
        ("Tabla Oficial de Amenazas y Penejotas (pág. 204)", """
        <table>
          <thead><tr><th>Precariedad</th><th>Grado de Amenaza</th><th>Categoría Penejota</th><th>Parcial (Casi éxito)</th><th>Total (Desastre)</th><th>Salud PNJ</th></tr></thead>
          <tbody>
            <tr><td><b>P 9–10</b></td><td>Insignificante</td><td>Tirillas</td><td>Narrativas (Daño 0)</td><td>Daño 1</td><td>2 casillas</td></tr>
            <tr><td><b>P 7–8</b></td><td>Ridícula</td><td>Tiene madera</td><td>Daño 1</td><td>Daño 2</td><td>4 casillas</td></tr>
            <tr><td><b>P 5–6</b></td><td>Asumible</td><td>Duro de pelar</td><td>Daño 2</td><td>Daño 4</td><td>6 casillas</td></tr>
            <tr><td><b>P 3–4</b></td><td>Peligrosa</td><td>Puto amo</td><td>Daño 3</td><td>Daño 6</td><td>8 casillas</td></tr>
            <tr><td><b>P 1–2</b></td><td>Mortal</td><td>Maquinón supremo</td><td>Daño 4</td><td>Daño 8</td><td>10 casillas</td></tr>
          </tbody>
        </table>
        """),
    ])

    crear_diario("01-aventura-zirimiri", "01 · Aventura 1 · Zirimiri (Polvo rápido en Neobilbao)", "campana", [
        ("Planteamiento: Los planos del Viejo y el Abanderado", """
        <p>Los pejotas acaban de salir del penal de Basauri con los viejos planos del sistema de seguridad de la <b>mansión Orujo</b> que su anciano compañero de celda les legó antes de espicharla (y después de que rescataran los planos de la papelera en llamas con la movida <b>Recuperar los planos del fuego</b>, Torpeza contra P5).</p>
        <p>Citados bajo la lluvia ácida (<i>zirimiri</i>) en un bar de Rekalde, negocian la venta de los planos con <b>El Abanderado</b>, intermediario que les ofrece 1500 ecus por cabeza (regateable hasta 2500 ecus con Asocialidad contra PM6). Pero cuando el Abanderado abre la puerta para marcharse, un disparo de revólver del calibre .44 le abre un boquete en el pecho por el que se ve el gres del suelo.</p>
        """),
        ("Nudo y Desenlace: El Mekes, Agapimú y los Androides Orujo", """
        <p>En la puerta aparece <b>Donato «El Mekes»</b> (PF 5, PM 7, Salud 6, Protección 2, Bonus de puteo +1) escoltado por <b>4 Gladiadores punkis</b> (grupo PF 7, PM 9, Salud 4) montados en <b>Llamajas voladoras RD500 (Gladiator edition)</b>.</p>
        <ul>
          <li>Del micrófono intacto en la solapa del cadáver del Abanderado suena la voz de <b>Álex Abadíe</b> (junto a <b>Patricia Pecado</b>, líderes del <b>Comando Agapimú</b>), que anima a los pejotas a salvar los planos y reunirse con ellos.</li>
          <li>Durante el turno 1 solo atacan el Mekes (que actúa primero en la iniciativa) y 1 gladiador; en el turno 2 entran los otros 3 gladiadores. Si los pejotas huyen, se desata una persecución con las Llamajas voladoras hasta que aparece una lechera policial.</li>
          <li>Al reunirse después con el Comando Agapimú (o con los Trapis), irrumpen <b>3 Androides S-TIR-A2</b> y <b>5 Drones de combate</b> enviados por los Orujo tras el chivatazo de un traidor de la banda del Mekes, forzando una alianza con Álex y Patricia que da pie a la segunda aventura.</li>
        </ul>
        """),
    ])

    crear_diario("02-aventura-poni", "02 · Aventura 2 · Mi Pequeño Poni de los Cojones", "campana", [
        ("Planteamiento: La propuesta en el bar Mamotreto", """
        <p>En el grasiento reservado del bar <b>Mamotreto</b> (Santutxu), mientras Tekale le da a la plancha a todo gas, <b>Patricia Pecado</b> y <b>Álex Abadíe</b> proponen el golpe definitivo: aprovechar los ataques simultáneos del Comando Agapimú para infiltrarse en la <b>mansión Orujo</b> (en el exclusivo barrio de Abando).</p>
        <p>Los pejotas pueden quedarse con los <b>200 000 ecus</b> de la cámara acorazada familiar (cuya contraseña les facilita Patricia) y todo lo que pillen, con una única condición sagrada: recuperar a <b>Ponito</b>, el poni robótico que su ex Luisma de Ostolaza le regaló y que ahora está en el dormitorio de su madre, <b>Cayetana de Butrón</b>.</p>
        """),
        ("El Asalto, la Fiesta Pija y la Revelación del Club Gilderberg", """
        <ul>
          <li><b>Vías de entrada:</b> A través de los túneles abandonados del metro (donde acechan despojos) o colándose en la fiesta de gala que celebra Cayetana en la planta baja (donde deberán <b>Resistir el globazo</b> con Debilidad contra P5 o tirar en la <i>Tabla de Reacción al Globazo</i>).</li>
          <li><b>Seguridad de la mansión:</b> Usa la movida <b>Violar la seguridad de la mansión Orujo</b> (Estupidez o Torpeza contra P7 con los planos, o P4 sin ellos) y la <i>Tabla de Seguridad de la Mansión Orujo (1d10)</i>.</li>
          <li><b>La Revelación:</b> Al examinar el puerto secreto de Ponito, descubren que el poni grababa en vídeo todas las sesiones. En la última grabación aparece Cayetana en pleno éxtasis confesándole a un amante de acento chinorri que el <b>Club Gilderberg</b> activará la «fase dos» de su gran plan tras la cumbre de Salina Silver, y que el único que descubrió detalles fue <b>Ramón Yarritu</b>… quien los guardaba en la caja negra de la <b>Virgen del Carmen</b>, estrellada en el planeta Axturias.</li>
        </ul>
        """),
    ])

    crear_diario("03-aventura-mariana", "03 · Aventura 3 · Revelación Mariana (El Templo del Gran Gato)", "campana", [
        ("De los Astilleros de Sestao al desierto de Axturias", """
        <p>Con un holograma de recomendación de Álex y Patricia (con musiquilla de Ana Belén de fondo, que sirve como Flipada de un uso), los pejotas buscan transporte en las tabernas de <b>La Naval de Sestao</b> (movida <b>Encontrar a un chatarrero espacial decente</b>, Asocialidad contra P5).</p>
        <ul>
          <li><b>La Lagañas (PF 7, PM 5):</b> Les vende el carguero ligero <b>Fitipaldi IV</b> por 300 000 ecus o se lo alquila por 2000 ecus/día si superan Asocialidad contra su PM5 (aprovechando su tara «La ablandan las causas justas»). También pueden viajar como turistas (800 ecus + pasaporte) o polizones en una fragata de viaje de fin de curso.</li>
          <li><b>Aterriza como puedas:</b> Al aproximarse al zigurat en el desierto de Axturias, una estampida de <b>ciervos alados feos</b> se estrella contra el parabrisas (Conducción de riesgo espacial contra P5 o 4 puntos de daño a todos). Cinco mineros locos atacan mientras un sexto intenta robar el condensador de refractancia en 3 turnos.</li>
        </ul>
        """),
        ("El Zigurat, la Trampa Hidráulica, Mariano R. y el Gran Gato", """
        <p>Los restos de la <i>Virgen del Carmen</i> están incrustados en lo alto de un zigurat industrial regentado por la secta de <b>Mariano R.</b>:</p>
        <ul>
          <li><b>Planta baja y celdas (Plano del Zigurat):</b> Almacenes de chatarra, celdas de bichos esmayaos y los «niños puteados» (ayudarles otorga un fondo común de Puntos de Puteo para el clímax).</li>
          <li><b>La Trampa Hidráulica (Plano pág. 195):</b> Anillo giratorio de pistones y compuertas que cambian cada turno tirando 1d10 en la <i>Tabla de Puertas de la Trampa Hidráulica</i>.</li>
          <li><b>El Altar Superior:</b> Defendido por el líder sectario <b>Mariano R.</b> (PF 7, PM 6, Salud 4, Protección 2, Bonus de puteo +3, flipada <i>Convocar esbirros</i>) y su mole acorazada <b>Latitatún</b> (PF 4, PM 9, Salud 8, Protección 2, <i>Cañón láser</i> daño 3/5).</li>
          <li><b>Salir a lo Alien:</b> Al extraer la caja negra de la <i>Virgen del Carmen</i>, despierta <b>El Gran Gato</b> (PF 3, PM 9, Salud 8, Protección 2, <i>Onda atómica</i>), desatando la movida final <b>Escapar del zigurat huyendo del Gran Gato</b> (Debilidad contra P3).</li>
          <li><b>La Contraseña de Yarritu:</b> La carpeta secreta de la caja negra pide una clave de 5 letras con la pista «Manjar de dioses»: <b><code>JJJJJ</code></b> (jamón Cinco Jotas). Dentro aguardan las pruebas del Gran Plan del Club Gilderberg (<i>Que se mueran los feos</i>, <i>El caldito</i> o <i>La mandanga</i>).</li>
        </ul>
        """),
    ])

    return diarios


# ───────────────────────── 8. ESCENAS Y PLANOS OFICIALES ─────────────────────────
def construir_escenas():
    escenas = []
    f_id = fid("folder:scn:campana")

    definiciones = [
        ("portada", "00 · Portada · Acción Mutante", "escenas/portada.webp", 1200, 1536, True, []),
        ("bar-zirimiri", "01 · Zirimiri · Bar de Rekalde y Estampida", "escenas/escena-bar-patxi-zirimiri.webp", 1600, 900, True, []),
        ("mansion-orujo", "02 · Mi Pequeño Poni · Mansión Orujo (Abando)", "escenas/escena-mansion-orujo.webp", 1696, 1084, True, []),
        ("tuneles-metro", "03 · Mi Pequeño Poni · Túneles del Metro", "escenas/escena-tuneles-metro.webp", 1600, 1100, True, []),
        ("espaciopuerto-sestao", "04 · Revelación Mariana · Sestao y Espaciopuerto", "escenas/escena-espaciopuerto-sestao.webp", 1600, 880, True, []),
        ("desierto-axturias", "05 · Revelación Mariana · Desierto de Axturias", "escenas/escena-planeta-axturias.webp", 1696, 1084, True, []),
        ("mapa-zigurat", "06 · Plano Táctico · El Zigurat (Templo del Gran Gato)", "mapas/mapa-zigurat.webp", 1696, 2168, False, [
            (420, 1850, "1 · Entrada y Perímetro de Vallas"),
            (840, 1620, "2 · Almacén de Chatarra y Condensadores"),
            (520, 1280, "3 · Celdas de los Bichos Esmayaos"),
            (1140, 1260, "4 · Celdas de los Niños Puteados"),
            (850, 960, "5 · Acceso a la Trampa Hidráulica"),
            (850, 520, "6 · Altar de Mariano R. y Latitatún"),
            (850, 260, "7 · Restos de la Virgen del Carmen y Caja Negra (Guarida del Gran Gato)"),
        ]),
        ("mapa-trampa-hidraulica", "07 · Plano Táctico · La Trampa Hidráulica", "mapas/mapa-trampa-hidraulica.webp", 1698, 1154, False, [
            (850, 220, "Puerta 1 (Norte)"),
            (1320, 560, "Puerta 2 (Este)"),
            (1120, 920, "Puerta 3 (Sureste)"),
            (380, 560, "Puerta 4 (Oeste)"),
            (580, 920, "Puerta 5 (Suroeste)"),
        ]),
        ("mapa-sistema-lacteo", "08 · Mapa Estelar · El Sistema Lácteo", "mapas/mapa-sistema-lacteo.webp", 1696, 1084, True, []),
    ]

    jrn_mariana_id = fid("journal:03-aventura-mariana")
    for idx, (cl, nom, bg_rel, w, h, es_imagen, pines) in enumerate(definiciones):
        sid = fid(f"scene:{cl}")
        notas = []
        for n_idx, (nx, ny, ntexto) in enumerate(pines):
            notas.append({
                "_id": fid(f"scene:{cl}:note:{n_idx}"),
                "entryId": jrn_mariana_id,
                "x": nx,
                "y": ny,
                "iconSize": 36,
                "text": ntexto,
                "fontSize": 20,
                "textAnchor": 1,
                "flags": {},
            })
        escenas.append({
            "_id": sid,
            "name": nom,
            "active": cl == "portada",
            "navigation": True,
            "navOrder": (idx + 1) * 10,
            "background": {"src": ruta(bg_rel)},
            "width": w,
            "height": h,
            "padding": 0.05,
            "grid": {"type": 0 if es_imagen else 1, "size": 100, "distance": 1.5, "units": "m", "alpha": 0 if es_imagen else 0.2},
            "tokenVision": False,
            "fog": {"exploration": False},
            "notes": notas,
            "tokens": [],
            "walls": [],
            "lights": [],
            "drawings": [],
            "sounds": [],
            "templates": [],
            "tiles": [],
            "regions": [],
            "folder": f_id,
            "sort": (idx + 1) * 1000,
            "flags": {MOD: {"clave": cl, "imagen": es_imagen}},
            "_stats": stats_doc(),
        })
    return escenas


# ───────────────────────── 9. MACROS DEL SISTEMA ─────────────────────────
def construir_macros():
    defs = [
        ("panel-dejota", "AM · Panel del Dejota", "iconos/emblema-am.webp", "game.mrAccionMutante.abrirPanelDejota();"),
        ("chequeo-mutante", "AM · Chequeo / Movida (2d10)", "iconos/cat-arma-fuego.webp", "game.mrAccionMutante.dialogoChequeo();"),
        ("creador-pejota", "AM · Creador de Pejotas", "iconos/cat-concepto.webp", "game.mrAccionMutante.abrirAsistente();"),
        ("fin-sesion", "AM · Fin de Sesión (Caducidad Puteo)", "iconos/cat-tara.webp", "game.mrAccionMutante.abrirPanelDejota();"),
        ("chuleta-reglas", "AM · Chuleta de Reglas", "iconos/cat-equipo.webp", "const p = game.mrAccionMutante.abrirPanelDejota(); p.changeTab('chuleta', 'principal');"),
    ]
    out = []
    for idx, (cl, nom, ico, cmd) in enumerate(defs):
        out.append({
            "_id": fid(f"macro:{cl}"),
            "name": nom,
            "type": "script",
            "author": "0000000000000000",  # Obligatorio en Foundry v13 para documentos Adventure
            "img": ruta(ico),
            "scope": "global",
            "command": cmd,
            "folder": None,
            "sort": (idx + 1) * 1000,
            "flags": {MOD: {"clave": cl}},
            "_stats": stats_doc(),
        })
    return out


# ───────────────────────── 10. PAQUETE ADVENTURE Y MR- DIRECCIÓN ─────────────────────────
def construir_aventura(pejotas, penejotas, vehiculos, items, taras_flips, tablas, diarios, escenas, macros):
    todos_actores = copy.deepcopy(pejotas + penejotas + vehiculos)
    todos_items = copy.deepcopy(items + taras_flips)
    return [{
        "_id": fid("adventure:campana-completa"),
        "name": "Acción Mutante · Campaña Ranciapocalíptica Completa",
        "img": ruta("escenas/portada.webp"),
        "caption": "Incluye los 6 pregenerados de «Los de Fidelkastro», su Comando, todos los Penejotas y Bichos, Vehículos, Naves, Planos y las 3 aventuras oficiales («Zirimiri», «Mi Pequeño Poni de los Cojones» y «Revelación Mariana»).",
        "description": "<p>Paquete completo listo para jugar de <b>Acción Mutante: El Juego de Rol</b>.</p>",
        "actors": todos_actores,
        "items": todos_items,
        "journal": copy.deepcopy(diarios),
        "scenes": copy.deepcopy(escenas),
        "tables": copy.deepcopy(tablas),
        "macros": copy.deepcopy(macros),
        "playlists": [],
        "cards": [],
        "combats": [],
        "folders": CARPETAS,
        "sort": 1000,
        "flags": {MOD: {"clave": "campana-completa"}},
        "_stats": stats_doc(),
    }]


def construir_pack_direccion(pejotas, penejotas, escenas):
    return {
        "id": MOD,
        "title": "MR- Acción Mutante · Campaña Ranciapocalíptica",
        "lang": "es",
        "clocks": [
            {"id": "tiempo-presion", "name": "Luchar contra el tiempo (P6 → P4 → P2)", "value": 0, "max": 3, "color": "#c41e24"},
            {"id": "alarma-orujo", "name": "Alerta en la Mansión Orujo", "value": 0, "max": 4, "color": "#d48812"},
            {"id": "condensador-minero", "name": "Robo del condensador (Minero mecánico)", "value": 0, "max": 4, "color": "#609918"},
            {"id": "despertar-gran-gato", "name": "Furia del Gran Gato en el Zigurat", "value": 0, "max": 6, "color": "#c41e24"},
        ],
        "milestones": [
            {"id": "Z1", "title": "Zirimiri · Cita con el Abanderado y emboscada del Mekes", "done": False},
            {"id": "Z2", "title": "Zirimiri · Alianza con el Comando Agapimú frente a los androides Orujo", "done": False},
            {"id": "P1", "title": "Mi Pequeño Poni · Reunión en el bar Mamotreto con Patricia y Álex", "done": False},
            {"id": "P2", "title": "Mi Pequeño Poni · Infiltración en la Mansión Orujo y robo de Ponito", "done": False},
            {"id": "P3", "title": "Mi Pequeño Poni · Vídeo secreto de Cayetana y el Club Gilderberg", "done": False},
            {"id": "M1", "title": "Revelación Mariana · Trato con la Lagañas en Sestao (Fitipaldi IV)", "done": False},
            {"id": "M2", "title": "Revelación Mariana · Aterrizaje en Axturias bajo estampida de ciervos alados", "done": False},
            {"id": "M3", "title": "Revelación Mariana · Superar la Trampa Hidráulica del Zigurat", "done": False},
            {"id": "M4", "title": "Revelación Mariana · Derrotar a Mariano R. y Latitatún", "done": False},
            {"id": "M5", "title": "Revelación Mariana · Extraer la caja negra («JJJJJ») y escapar del Gran Gato", "done": False},
        ],
        "scenes": [
            {"id": s["_id"], "name": s["name"], "slug": s["flags"][MOD]["clave"]}
            for s in escenas
        ],
    }


def guardar_json(ruta_archivo, datos):
    with open(ruta_archivo, "w", encoding="utf-8") as f:
        json.dump(datos, f, ensure_ascii=False, indent=2)


def main():
    equipo = construir_equipo()
    pejotas = construir_pejotas(equipo)
    penejotas = construir_penejotas()
    vehiculos = construir_vehiculos()
    taras_flips = construir_taras_y_flipadas()
    tablas = construir_tablas()
    diarios = construir_diarios()
    escenas = construir_escenas()
    macros = construir_macros()
    aventuras = construir_aventura(pejotas, penejotas, vehiculos, equipo, taras_flips, tablas, diarios, escenas, macros)

    # En los compendios sueltos `folder` va a None para que no den referencias huérfanas fuera de la Adventure
    def sin_carpeta(lista):
        copia = copy.deepcopy(lista)
        for d in copia:
            d["folder"] = None
        return copia

    guardar_json(DATA_DIR / "equipo-y-arsenal.json", sin_carpeta(equipo))
    guardar_json(DATA_DIR / "pejotas.json", sin_carpeta(pejotas))
    guardar_json(DATA_DIR / "penejotas-y-bichos.json", sin_carpeta(penejotas))
    guardar_json(DATA_DIR / "vehiculos-y-naves.json", sin_carpeta(vehiculos))
    guardar_json(DATA_DIR / "taras-y-flipadas.json", sin_carpeta(taras_flips))
    guardar_json(DATA_DIR / "tablas.json", sin_carpeta(tablas))
    guardar_json(DATA_DIR / "manual-y-ayudas.json", sin_carpeta(diarios))
    guardar_json(DATA_DIR / "escenas.json", sin_carpeta(escenas))
    guardar_json(DATA_DIR / "macros.json", sin_carpeta(macros))
    guardar_json(DATA_DIR / "aventuras.json", aventuras)

    pack_dir = construir_pack_direccion(pejotas, penejotas, escenas)
    guardar_json(CONTENT_DIR / "direccion-es.json", pack_dir)

    print(f"[OK] _data/*.json generados: {len(pejotas)} pejotas/comando, {len(penejotas)} penejotas/bichos, "
          f"{len(vehiculos)} vehículos/naves, {len(equipo)} objetos de arsenal/equipo, {len(escenas)} escenas, "
          f"{len(diarios)} diarios, {len(tablas)} tablas, {len(macros)} macros y 1 Adventure completa.")


if __name__ == "__main__":
    main()
