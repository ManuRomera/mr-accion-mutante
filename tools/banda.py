#!/usr/bin/env python3
"""Banda sonora de Acción Mutante a partir de grabaciones con licencia libre (créditos en NOTICE.md):
surf rock de guitarras reales de Blue Wave Theory (CC BY-NC-SA 3.0), piano, guitarra y cuerdas de Blue Dot Sessions
(CC BY 3.0) y efectos y ambientes grabados de Freesound (CC0). Todo pasa por el mismo máster de cinta y los efectos
comparten sala, para que suene a una sola película. La música se repite ENTERA con un fundido circular de 6 s
(nunca bucles cortos); los ambientes, con fundido circular de 3 s. loudnorm −26 LUFS (bucles) y −18 (efectos).
Fuentes en «Trabajo AM/audio-fuentes». Uso: python3 tools/banda.py [clave ...]  (escribe también tools/datos/banda.json)"""
import json, subprocess, sys
from pathlib import Path
import numpy as np

R = Path(__file__).resolve().parent.parent
SRC = Path("/Volumes/Datos_Dock/FoundryVTT/Trabajo AM/audio-fuentes")
OUT = R / "assets" / "audio"
SR = 48000
CINTA = "highpass=f=40,lowpass=f=14000,acompressor=threshold=-20dB:ratio=2:attack=15:release=250"
SALA = "aecho=0.85:0.5:31|71:0.14|0.08"

BWT = ("Blue Wave Theory", "CC BY-NC-SA 3.0", "https://creativecommons.org/licenses/by-nc-sa/3.0/")
BDS = ("Blue Dot Sessions", "CC BY 3.0", "https://creativecommons.org/licenses/by/3.0/")
DISCOS = {"bwt-1": ("Blue Wave Theory", BWT, "https://archive.org/details/jamendo-145367"),
          "bwt-superstorm": ("Superstorm", BWT, "https://archive.org/details/jamendo-146380"),
          "bds-caruthersville": ("Caruthersville", BDS, "https://archive.org/details/jamendo-160718"),
          "bds-castro": ("Castro", BDS, "https://archive.org/details/jamendo-160770"),
          "bds-cloudcover": ("Cloud Cover", BDS, "https://archive.org/details/jamendo-160773"),
          "bds-nocturnal": ("Blue Nocturnal", BDS, "https://archive.org/details/jamendo-160717")}

# clave: (título de la pista, nombre en Foundry)
MUSICA = {
    "music/portada": ("Get Your Kicks on Future 86", "Acción Mutante"), "music/neobilbao": ("Road Hazard", "Neobilbao bajo el zirimiri"),
    "music/bar-patxi": ("Jazz Hole", "El bar de Patxi"), "music/trapis": ("22 Hornet", "Los Trapis de Vista Alegre"),
    "music/tuneles-metro": ("Illway", "Los túneles del metro"), "music/mansion-orujo": ("Villa", "La mansión Orujo"),
    "music/camara-acorazada": ("Nervous Whisp", "La cámara acorazada"), "music/chatarreria-sestao": ("Hayburner", "La chatarrería de Sestao"),
    "music/carguero": ("Every Sunset is Different", "Viajar por el Espacio"), "music/axturias": ("Lava Spout", "Axturias"),
    "music/zigurat": ("Labyrinth", "El zigurat"), "music/templo-gran-gato": ("Xandre", "El templo del Gran Gato"),
    "moods/tension": ("Denzel Sprak", "Tensión"), "moods/sigilo": ("An Opus in Bb", "Sigilo"),
    "moods/mamporros": ("900 Turbo", "Mamporros"), "moods/persecucion": ("Skyhawk Beach", "Persecución"),
    "moods/triunfo": ("Frisbeat", "Triunfo"), "moods/derrota": ("A Minor Etude", "Derrota"),
    "moods/calma": ("Smooth Stone", "Calma"), "moods/misterio": ("Chain Link", "Misterio"),
}
# ambientes: nombre en Foundry, capas (archivo, ganancia dB, inicio, duración)
AMBIENTES = {
    "ambient/lluvia": ("Zirimiri en la calle", [("amb-lluvia", 0, 0, 32)]),
    "ambient/bar": ("Bar de barrio", [("amb-bar", 0, 0, 40.5)]),
    "ambient/tunel": ("Túnel con goteras", [("amb-tunel", 0, 115, 58)]),
    "ambient/fiesta": ("Fiesta de ricos", [("amb-fiesta", 0, 150, 100)]),
    "ambient/industria": ("Chatarrería industrial", [("amb-industria", 0, 0, 62)]),
    "ambient/nave": ("Bodega del carguero", [("amb-nave", 0, 21, 58)]),
    "ambient/desierto": ("Viento del desierto", [("amb-desierto", 0, 10, 25)]),
    "ambient/tambores": ("Tambores del ritual", [("amb-tambores", 0, 10, 110)]),
}
# efectos: nombre en Foundry, capas (archivo, ganancia dB, inicio o None = tramo más fuerte, duración, retardo)
EFECTOS = {
    "disparo": ("Disparo", [("disparo", 0, 0, 1.4, 0)]),
    "punetazo": ("Mamporro", [("punetazo", 0, 0.22, 0.65, 0)]),
    "sirena": ("Sirena de la poli", [("sirena", 0, 0, 8, 0)]),
    "trueno": ("Trueno", [("trueno", 0, 3.3, 6, 0)]),
    "tragaperras": ("Tragaperras", [("tragaperras", 0, None, 6, 0)]),
    "botella": ("Botellazo", [("botella", 0, 0.42, 1.8, 0)]),
    "brindis": ("Brindis", [("brindis", -3, 0, 3.2, 0)]),
    "motosierra": ("Motosierra", [("motosierra", 0, 0.2, 9, 0)]),
    "moto": ("Moto que pasa", [("moto", 0, 0, 12.5, 0)]),
    "coche": ("Buga a toda leche", [("coche", 0, 0, 10.4, 0)]),
    "metro": ("Pasa el metro", [("metro", 0, 0, 7.9, 0)]),
    "ratas": ("Ratas", [("ratas", 0, None, 5, 0)]),
    "alarma": ("Alarma antirrobo", [("alarma", 0, 0, 8, 0)]),
    "perros": ("Perros guardianes", [("perros", 0, None, 8, 0)]),
    "acorazada": ("Puerta acorazada", [("acorazada", 0, 0.15, 1.55, 0)]),
    "soldadura": ("Soplete", [("soldadura", 0, 0.1, 6, 0)]),
    "chatarra": ("Montón de chatarra", [("chatarra", 0, None, 5, 0)]),
    "despegue": ("Despegue", [("despegue", 0, None, 12, 0)]),
    "bocina": ("Bocina del carguero", [("bocina", 0, 0.1, 8, 0)]),
    "explosion": ("Explosión", [("explosion", 0, 0, 6.8, 0)]),
    "derrumbe": ("Derrumbe", [("derrumbe", 0, 0, 3, 0), ("chatarra", -10, None, 2.5, 0.3)]),
    "rugido": ("Rugido del Gran Gato", [("rugido", 0, 0, 6.5, 0)]),
    "bufido": ("Bufido", [("bufido", 0, 0.3, 7.5, 0)]),
}


def lee(ruta, ini=0.0, dur=None):
    cmd = ["ffmpeg", "-v", "error", "-ss", str(ini)] + (["-t", str(dur)] if dur else []) + ["-i", str(ruta), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"]
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()


def mas_fuerte(ruta, dur):
    """Inicio del tramo de `dur` s con más energía, adelantado 0,3 s para no comerse el ataque."""
    x = lee(ruta).mean(axis=1) ** 2
    c = np.concatenate([[0], np.cumsum(x)])
    n = int(dur * SR)
    if len(x) <= n:
        return 0.0
    k = int(np.argmax(c[n:] - c[:-n]))
    return max(0.0, k / SR - 0.3)


def fundidos(x, a=0.005, b=0.08):
    n, na, nb = len(x), int(a * SR), min(len(x), int(b * SR))
    x[:na] *= np.linspace(0, 1, na)[:, None]
    x[n - nb:] *= np.linspace(1, 0, nb)[:, None]
    return x


def bucle(x, xf):
    """Fundido circular de potencia constante: la cola se funde con el arranque y el archivo empieza donde acaba."""
    n = int(xf * SR)
    t = np.linspace(0, np.pi / 2, n)[:, None]
    return np.concatenate([x[-n:] * np.cos(t) + x[:n] * np.sin(t), x[n:-n]])


def recorta(x, umbral=-50):
    e = np.abs(x).max(axis=1)
    s = np.where(e > 10 ** (umbral / 20))[0]
    return x[s[0]: s[-1] + 1] if len(s) else x


def escribe(x, destino, es_bucle, filtro):
    destino.parent.mkdir(parents=True, exist_ok=True)
    ln = "loudnorm=I=-26:TP=-2:LRA=11" if es_bucle else "loudnorm=I=-18:TP=-1.5"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-",
                    "-af", f"{filtro},{ln}", "-ar", "48000", "-c:a", "libopus", "-b:a", "96k" if es_bucle else "80k", str(destino)],
                   input=x.astype(np.float32).tobytes(), check=True)
    print("hecho", destino.relative_to(R), f"{len(x) / SR:.1f} s")


def pista(titulo):
    for disco in DISCOS:
        for f in (SRC / disco).glob(f"*-{titulo}.mp3"):
            return f, disco
    raise FileNotFoundError(titulo)


def mezcla(capas, con_retardo):
    pistas = []
    for nombre, db, ini, dur, *ret in capas:
        ruta = SRC / "freesound" / f"{nombre}.mp3"
        if ini is None:
            ini = mas_fuerte(ruta, dur)
        x = fundidos(lee(ruta, ini, dur)) * 10 ** (db / 20)
        if con_retardo and ret and ret[0]:
            x = np.concatenate([np.zeros((int(ret[0] * SR), 2), np.float32), x])
        pistas.append(x)
    n = max(len(p) for p in pistas)
    return sum(np.pad(p, ((0, n - len(p)), (0, 0))) for p in pistas)


def construir(clave):
    if clave in MUSICA:
        ruta, _ = pista(MUSICA[clave][0])
        return escribe(bucle(recorta(lee(ruta)), 6.0), OUT / f"{clave}.ogg", True, CINTA)
    if clave in AMBIENTES:
        return escribe(bucle(mezcla(AMBIENTES[clave][1], False), 3.0), OUT / f"{clave}.ogg", True, CINTA)
    x = np.concatenate([mezcla(EFECTOS[clave][1], True), np.zeros((int(0.5 * SR), 2), np.float32)])   # sitio para la cola de sala
    escribe(fundidos(x, 0.002, 0.3), OUT / "sfx" / f"{clave}.ogg", False, f"{CINTA},{SALA}")


def creditos():
    """tools/datos/banda.json: qué suena en cada archivo y a quién se lo debemos (lo leen compendios.py y NOTICE.md)."""
    fs = json.loads((SRC / "freesound" / "creditos.json").read_text())
    out = {}
    for clave, (titulo, nombre) in MUSICA.items():
        _, disco = pista(titulo)
        album, (autor, lic, lic_url), url = DISCOS[disco]
        out[clave] = {"nombre": nombre, "obra": f"«{titulo}» ({album})", "autor": autor, "licencia": lic, "licenciaUrl": lic_url, "fuente": url}
    for grupo, prefijo in ((AMBIENTES, ""), (EFECTOS, "sfx/")):
        for clave, (nombre, capas) in grupo.items():
            usados = list(dict.fromkeys(c[0] for c in capas))
            out[prefijo + clave] = {"nombre": nombre, "licencia": "CC0", "licenciaUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
                                    "fuentes": [{"obra": fs[u]["titulo"], "autor": fs[u]["autor"], "url": f"https://freesound.org/s/{fs[u]['id']}/"} for u in usados]}
    (R / "tools" / "datos" / "banda.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))


TODO = list(MUSICA) + list(AMBIENTES) + list(EFECTOS)
if __name__ == "__main__":
    for clave in sys.argv[1:] or TODO:
        construir(clave)
    creditos()
