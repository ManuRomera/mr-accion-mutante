// Pruebas con los ejemplos literales del manual (capítulo de reglas).
import test from "node:test";
import assert from "node:assert/strict";
import { convalidarDanoPorTara, evaluarChequeo, vueltaALaTortilla, ordenarColaIniciativa, calcularCaducidadPuteo, aplicarDanoPejota } from "../module/reglas.mjs";
import { CONCEPTOS, MOVIDAS, TARAS, FLIPADAS, AMENAZAS } from "../module/libro.mjs";

const hdemei = (d, u) => evaluarChequeo({ decenas: d, unidades: u, ineptitudValor: 35, precariedadEfectiva: 7 });

test("HDemeí trastea con el panel (Estupidez 35 contra P7)", () => {
  assert.equal(hdemei(6, 1).resultado, "exito");
  assert.equal(hdemei(4, 8).resultado, "casi");
  assert.equal(hdemei(4, 8).danoRecibido, 1); // «el daño recibido solo sería de 1»
  assert.equal(hdemei(3, 5).resultado, "ups"); // igualar la ineptitud es fallar
  // El libro pone un 27 como desastre, pero con P7 un 7 en las unidades no supera la P (errata del ejemplo): se prueba con 28.
  assert.equal(hdemei(2, 7).resultado, "ups");
  assert.equal(hdemei(2, 8).resultado, "desastre");
  assert.equal(hdemei(2, 8).danoRecibido, 2); // «recibe 2 puntos de daño (el daño total de la amenaza)»
  const cero = hdemei(0, 7);
  assert.equal(cero.resultado, "ups");
  assert.equal(cero.marcaInvolucion, true);
});

test("Cero a la izquierda falla aunque la ineptitud sea menor que el resultado", () => {
  const r = evaluarChequeo({ decenas: 0, unidades: 5, ineptitudValor: 3, precariedadEfectiva: 6 });
  assert.equal(r.resultado, "ups");
});

test("¡A cien! con 00 ignora cualquier amenaza", () => {
  const r = evaluarChequeo({ decenas: 0, unidades: 0, ineptitudValor: 95, precariedadEfectiva: 1 });
  assert.equal(r.resultado, "aCien");
  assert.equal(r.marcaInvolucion, false);
});

test("Fidelkastro: el dejota le da la vuelta a la tortilla a un 82 y queda en 28", () => {
  const r = vueltaALaTortilla(8, 2);
  assert.equal(r.porcentaje, 28);
});

test("Defenderse de varios atacantes: +1 al parcial en casi éxito, +1 por atacante extra en ups y desastre", () => {
  const base = { ineptitudValor: 40, precariedadEfectiva: 5, movidaClave: "defenderse", atacantesExtra: 2 };
  assert.equal(evaluarChequeo({ ...base, decenas: 9, unidades: 9 }).danoRecibido, 2 + 1);
  assert.equal(evaluarChequeo({ ...base, decenas: 1, unidades: 3 }).danoRecibido, 4 + 2);
  assert.equal(evaluarChequeo({ ...base, decenas: 1, unidades: 9 }).danoRecibido, 4 + 2);
});

test("Cubrirse: casi éxito deja elegir y el desastre da «Desorientado»", () => {
  const base = { ineptitudValor: 40, precariedadEfectiva: 5, movidaClave: "cubrirse" };
  assert.equal(evaluarChequeo({ ...base, decenas: 9, unidades: 9 }).exigeEleccionCasi, true);
  const d = evaluarChequeo({ ...base, decenas: 1, unidades: 9 });
  assert.equal(d.taraFija, "Desorientado");
  assert.equal(d.danoRecibido, 2);
  assert.equal(evaluarChequeo({ ...base, decenas: 1, unidades: 9, esExplosivo: true }).danoRecibido, 4);
});

test("Iniciativa: Golum 9, Juliana 4 y la zarigüeya con PF9 (el penejota va antes en el empate)", () => {
  const cola = ordenarColaIniciativa([
    { nombre: "Golum", iniciativa: 9, tipo: "pejota", torpeza: 47 },
    { nombre: "Juliana", iniciativa: 4, tipo: "pejota", torpeza: 25 },
    { nombre: "Zarigüeya", iniciativa: 9, tipo: "penejota" }
  ]).map(c => c.nombre);
  assert.deepEqual(cola, ["Juliana", "Zarigüeya", "Golum"]);
});

test("Caducidad del puteo: 3 pejotas acaban con 5 puntos y el dejota se queda 1", () => {
  const r = calcularCaducidadPuteo({ puteosActualesPejotas: [2, 2, 1], numPejotas: 3 });
  assert.equal(r.excesoParaDejota, 1);
});

test("Juliana con 11 puntos de daño: 5 leves, 4 graves y 2 críticos", () => {
  const r = aplicarDanoPejota({ leve: { actual: 0, max: 5 }, grave: { actual: 0, max: 4 }, critico: { actual: 0, max: 3 } }, 11);
  assert.deepEqual([r.salud.leve.actual, r.salud.grave.actual, r.salud.critico.actual], [5, 4, 2]);
});

test("Los datos del libro están completos", () => {
  assert.equal(CONCEPTOS.length, 18);
  assert.ok(CONCEPTOS.some(c => c.nombre === "Iñaki"));
  assert.equal(TARAS.length, 20);
  assert.equal(FLIPADAS.length, 16);
  assert.equal(AMENAZAS.length, 5);
  for (const k of ["atacar", "defenderse", "cubrirse", "moverse", "curar", "saber-o-recordar", "colaborar", "regatear"]) {
    assert.ok(MOVIDAS.some(m => m.clave === k), `falta la movida ${k}`);
  }
});

test("Cuarta tara temporal: una pasa a permanente y no se apunta la nueva", () => {
  const r = convalidarDanoPorTara({ tarasTemporales: ["Mareo", "Dolor", "Fatiga"], tarasPermanentes: ["Intensito"], nuevaTaraNombre: "Hemorragia" });
  assert.deepEqual(r.tarasTemporales, ["Dolor", "Fatiga"]);
  assert.deepEqual(r.tarasPermanentes, ["Intensito", "Mareo"]);
});
