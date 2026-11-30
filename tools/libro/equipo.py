#!/usr/bin/env python3
"""Tablas de equipo del manual, transcritas a mano de las páginas impresas 72 (drogas), 76 (útiles y herramientas),
78 (armas y munición), 79 (explosivos) y 80 (protecciones). Escribe tools/datos/equipo.json."""
import json
from pathlib import Path

# (nombre, pasta, inventario)
UTILES = [
    ("Alicates y otras herramientas similares", 10, 1), ("Billetera, tarjetero", 25, 1), ("Caja herramientas básica", 100, 8),
    ("Calculadora", 25, 1), ("Ciberpatinete plegable", 300, 6), ("Gafas de sol", 100, 1), ("Juego de cartas", 25, 1),
    ("Kit de maquillaje", 100, 2), ("Libreta de notas, agenda", 10, 1), ("Linterna de petaca", 25, 1), ("Muda de repuesto", 50, 2),
    ("Navaja suiza", 100, 1), ("Novelilla barata", 10, 1), ("Ordenador «portátil»", 1500, 10), ("Paquete de clínex, tabaco o chicles", 10, 1),
    ("Pastillero", 10, 1), ("Peluco", 50, 1), ("Petaca", 50, 1), ("Radio AM/FM portátil", 50, 2), ("Tupper y cubiertos", 25, 2),
    ("Vaso con pajita", 10, 1), ("Vidroncámara con consola de monitorización", 1500, 15), ("Zapatos de repuesto", 50, 2),
]
# (nombre, pasta, inventario, recarga, daño parcial, daño total, cuerpo a cuerpo, nota)
ARMAS = [
    ("Navaja", 25, 1, 0, 0, 1, True, ""), ("Porra, bate, extintor", 25, 3, 0, 0, 1, True, ""),
    ("Machete, cuchillo carnicero", 50, 1, 0, 1, 2, True, ""), ("Pistola automática", 500, 1, 2, 1, 3, False, ""),
    ("Revólver tocho", 750, 2, 3, 2, 3, False, ""), ("Super pistola de rayos láser", 6000, 2, 8, 2, 3, False, ""),
    ("Subfusil", 1500, 3, 4, 2, 4, False, ""), ("Fusil", 2500, 4, 6, 3, 4, False, ""),
    ("Rifle", 1500, 4, 1, 2, 4, False, "Puede disparar la hostia de lejos."), ("Escopeta", 600, 4, 1, 2, 5, False, ""),
    ("Escopeta de doble cañón", 900, 4, 1, 3, 5, False, ""), ("Ametralladora", 6000, 6, 4, 3, 6, False, ""),
    ("Super fusil láser", 15000, 6, 8, 4, 6, False, ""), ("Enorme arma futurista", 25000, 10, 8, 5, 10, False, ""),
]
# (nombre, pasta, inventario, estabilidad, parcial, total)
EXPLOSIVOS = [
    ("Explosivo menor", 100, 1, 7, 2, 3), ("Explosivo menor (casero)", 20, 2, 4, 1, 2),
    ("Explosivo medio", 300, 2, 8, 3, 5), ("Explosivo medio (casero)", 50, 3, 5, 2, 4),
    ("Explosivo mayor", 500, 3, 9, 4, 7), ("Explosivo mayor (casero)", 125, 4, 6, 3, 6),
    ("Detonador y cables", 50, 1, 0, 0, 0), ("Detonador y cables (casero)", 15, 1, 0, 0, 0),
]
# (nombre, protección, tara, pasta)
PROTECCIONES = [
    ("Ropa reforzada", 1, "", 100), ("Protecciones deportivas varias", 2, "Incómodas", 200),
    ("Indumentaria antidisturbios", 3, "Pesada", 500), ("Exoesqueleto metálico y otras molonidades futuristas", 4, "Complicado", 0),
]
# (nombre, pasta, efecto, efectos secundarios, modP, cura)
DROGAS = [
    ("Estimulante «A tono»", 50, "+1 a cualquier P durante el resto de la escena (máximo 10).", "Tara temporal «Drogado».", 1, 0),
    ("Estimulante «Subidote»", 100, "+3 a cualquier P durante el resto de la escena (máximo 10).", "Tara temporal «Drogado» y daño +2 al acabar la escena.", 3, 0),
    ("Calmante «Suavex»", 50, "Elimina 1 punto de daño.", "Tara temporal «Drogado».", 0, 1),
    ("Calmante «Relax»", 100, "Elimina 3 puntos de daño.", "Tara temporal «Drogado» y –2 a cualquier P durante el resto de la escena (mínimo 1).", -2, 3),
]
MUNICION = [  # pág. 78: cajas de 50 ecus, 1 espacio; pistola, rifle y escopeta recargan 3 veces; láser = cargador especial
    ("Caja de munición (pistola, rifle o escopeta)", 50, 1, 3, "Permite recargar tres veces el arma antes de agotarse."),
    ("Caja de munición", 50, 1, 1, "Permite cargar por completo el arma una vez."),
    ("Cargador especial para armas láser", 1000, 1, 1, "Recarga un arma láser. Una batería nueva precargada vale unos 250 ecus."),
]

def main():
    out = {
        "utiles": [{"nombre": n, "pasta": p, "inventario": i, "pagina": 76} for n, p, i in UTILES],
        "armas": [{"nombre": n, "pasta": p, "inventario": i, "recarga": r, "parcial": dp, "total": dt, "cuerpo": c, "nota": x, "pagina": 78}
                  for n, p, i, r, dp, dt, c, x in ARMAS],
        "explosivos": [{"nombre": n, "pasta": p, "inventario": i, "estabilidad": e, "parcial": dp, "total": dt, "pagina": 79}
                       for n, p, i, e, dp, dt in EXPLOSIVOS],
        "protecciones": [{"nombre": n, "proteccion": v, "tara": t, "pasta": p, "pagina": 80} for n, v, t, p in PROTECCIONES],
        "drogas": [{"nombre": n, "pasta": p, "efecto": e, "secundarios": s, "modP": m, "cura": c, "pagina": 72} for n, p, e, s, m, c in DROGAS],
        "municion": [{"nombre": n, "pasta": p, "inventario": i, "usos": u, "nota": x, "pagina": 78} for n, p, i, u, x in MUNICION],
    }
    f = Path(__file__).resolve().parents[1] / "datos" / "equipo.json"
    f.write_text(json.dumps(out, ensure_ascii=False, indent=1))
    print("  equipo:", sum(len(v) for v in out.values()))

if __name__ == "__main__":
    main()
