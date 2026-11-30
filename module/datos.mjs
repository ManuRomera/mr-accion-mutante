/**
 * Datos de juego de MR- Acción Mutante. Todo lo que es contenido del manual vive en `libro.mjs`
 * (generado por tools/compendios.py); aquí solo se adapta para el código.
 * Módulo puro (sin Foundry) para poder probarlo con `node --test`.
 */
import { AMENAZAS, TIEMPO, RUTAS, CONCEPTOS, TARAS, FLIPADAS, TARAS_TEMPORALES, MOVIDAS } from "./libro.mjs";

export { TIEMPO, RUTAS, CONCEPTOS, TARAS, FLIPADAS, TARAS_TEMPORALES, MOVIDAS };

/** Las cuatro ineptitudes y para qué se usan (resumen del capítulo de reglas). */
export const INEPTITUDES = {
  torpeza: { clave: "torpeza", nombre: "Torpeza", corto: "TOR", icono: "fa-solid fa-person-falling-burst",
    descripcion: "Destreza y agilidad: disparar, lanzar, esquivar, conducir, moverse, robar, reparar." },
  debilidad: { clave: "debilidad", nombre: "Debilidad", corto: "DEB", icono: "fa-solid fa-hand-fist",
    descripcion: "Fuerza y resistencia: golpes cuerpo a cuerpo, aguantar, empujar, defenderse de mamporros." },
  estupidez: { clave: "estupidez", nombre: "Estupidez", corto: "EST", icono: "fa-solid fa-brain",
    descripcion: "Darle al coco: memoria, astucia, saber o recordar, jaquear, curar, explosivos, engañar." },
  asocialidad: { clave: "asocialidad", nombre: "Asocialidad", corto: "ASO", icono: "fa-solid fa-face-angry",
    descripcion: "Relaciones y emociones: convencer, regatear, ligar, intimidar, insultar, desanimar." }
};

export const ORDEN_INEPTITUDES = ["torpeza", "debilidad", "estupidez", "asocialidad"];

/** Tabla de amenazas y Precariedad (y su versión de penejotas, con la Salud). */
export const TABLA_AMENAZAS = AMENAZAS.map(a => {
  const [min, max] = a.p.split("-").map(Number);
  return { min: Math.min(min, max), max: Math.max(min, max), grado: a.grado, penejota: a.penejota, parcial: a.parcial, total: a.total, saludPnj: a.saludPnj };
});

/** Lo que mueve la Precariedad en un chequeo (capítulo de reglas). */
export const MODIFICADORES_PRECARIEDAD = [
  { clave: "currarselo", etiqueta: "Se lo ha currado (descripción flipante)", valor: +1 },
  { clave: "escenario", etiqueta: "Uso creativo del escenario", valor: +1 },
  { clave: "oportunidadUps", etiqueta: "Nuevo enfoque tras un ups", valor: +2 },
  { clave: "reintento", etiqueta: "Reintentar el mismo chequeo", valor: -2 }
];
