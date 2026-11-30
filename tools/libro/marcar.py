#!/usr/bin/env python3
"""Vuelca el PDF del manual a texto marcado por estilo: ‹H›titular, ‹B›negrita, ‹I›cursiva, ‹R›rotulador.
Salida: Trabajo AM/pdf/marcado.txt (una línea por línea de PDF, con «=====P<n>=====» por página)."""
import fitz, sys
from pathlib import Path
PDF = "/Volumes/Datos_Dock/Rol/01 Sistemas de juego/Colección de sistemas/Acción Mutante/Accion_Mutante.pdf"
OUT = Path("/Volumes/Datos_Dock/FoundryVTT/Trabajo AM/pdf/marcado.txt")

def clase(font, flags):
    f = font.split("+")[-1]
    if "Peace" in f or "Veneer" in f or "Victor" in f: return "H"
    if "Rowdy" in f or "Kalam" in f: return "R"
    if "Italic" in f or flags & 2: return "I"
    if any(k in f for k in ("Med", "Demi", "Heavy", "Bold")) or flags & 16: return "B"
    return ""

with OUT.open("w") as o:
    for i, p in enumerate(fitz.open(PDF)):
        o.write(f"=====P{i+1}=====\n")
        for b in p.get_text("dict")["blocks"]:
            for l in b.get("lines", []):
                parts, prev = [], None
                for s in l["spans"]:
                    c = clase(s["font"], s["flags"]); t = s["text"]
                    if not t.strip(): parts.append(t); continue
                    if c != prev:
                        if prev: parts.append("›")
                        if c: parts.append(f"‹{c}")
                        prev = c or None
                    parts.append(t)
                if prev: parts.append("›")
                o.write("".join(parts) + "\n")
            o.write("¶\n")
print(OUT)
