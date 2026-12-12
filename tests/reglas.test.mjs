import test from "node:test";
import assert from "node:assert/strict";
import {
  infoAmenaza,
  bonificadorTarasPnj,
  calcularPrecariedad,
  interpretarDados,
  evaluarChequeo,
  vueltaALaTortilla,
  aplicarTercerDado,
  estadoSaludPejota,
  aplicarDanoPejota,
  convalidarDanoPorTara,
  aplicarReposo,
  calcularInventario,
  calcularPrecioPorCalidad,
  calcularCaducidadPuteo,
  ordenarColaIniciativa,
  aplicarInvolucion
} from "../module/reglas.mjs";

test("Tabla de Amenazas y daño parcial/total según Precariedad", () => {
  // P 9-10: Insignificante (0 / 1)
  assert.equal(infoAmenaza(9).grado, "Insignificante");
  assert.equal(infoAmenaza(9).parcial, 0);
  assert.equal(infoAmenaza(9).total, 1);

  // P 7-8: Ridícula (1 / 2)
  assert.equal(infoAmenaza(7).grado, "Ridícula");
  assert.equal(infoAmenaza(7).parcial, 1);
  assert.equal(infoAmenaza(7).total, 2);

  // P 5-6: Asumible (2 / 4)
  assert.equal(infoAmenaza(6).grado, "Asumible");
  assert.equal(infoAmenaza(6).parcial, 2);
  assert.equal(infoAmenaza(6).total, 4);

  // P 3-4: Peligrosa (3 / 6)
  assert.equal(infoAmenaza(3).grado, "Peligrosa");
  assert.equal(infoAmenaza(3).parcial, 3);
  assert.equal(infoAmenaza(3).total, 6);

  // P 1-2: Mortal (4 / 8)
  assert.equal(infoAmenaza(1).grado, "Mortal");
  assert.equal(infoAmenaza(1).parcial, 4);
  assert.equal(infoAmenaza(1).total, 8);
});

test("Bonificador a la Precariedad por Taras de Penejota", () => {
  assert.equal(bonificadorTarasPnj(0), 0);
  assert.equal(bonificadorTarasPnj(1), 2);
  assert.equal(bonificadorTarasPnj(2), 3);
  assert.equal(bonificadorTarasPnj(3), 4);
});

test("Cálculo de Precariedad: P efectiva fluctúa pero daño base permanece en P inicial", () => {
  const res = calcularPrecariedad({
    precariedadBase: 5, // Arriesgada -> daño 2 / 4
    ineptitud: "torpeza",
    tieneMacuto: true,  // -1
    currarselo: true,   // +1
    aliados: 1,         // +1
    tarasMarcadasPnj: 1 // +2
  });
  assert.equal(res.precariedadBase, 5);
  assert.equal(res.precariedadEfectiva, 8);
  assert.equal(res.danoParcialBase, 2);
  assert.equal(res.danoTotalBase, 4);
});

test("Lectura del d100 y Cero a la izquierda", () => {
  // 00 = 100% («¡A cien!»), valorUnidades = 10
  const cien = interpretarDados(0, 0);
  assert.equal(cien.porcentaje, 100);
  assert.equal(cien.valorUnidades, 10);
  assert.equal(cien.aCien, true);
  assert.equal(cien.ceroIzquierda, false);

  // 04 = 4%, valorUnidades = 4, Cero a la izquierda
  const cuatro = interpretarDados(0, 4);
  assert.equal(cuatro.porcentaje, 4);
  assert.equal(cuatro.valorUnidades, 4);
  assert.equal(cuatro.ceroIzquierda, true);

  // 70 = 70%, valorUnidades = 10
  const setenta = interpretarDados(7, 0);
  assert.equal(setenta.porcentaje, 70);
  assert.equal(setenta.valorUnidades, 10);
});

test("Evaluación de chequeo y Movidas Generales", () => {
  // Ineptitud 50%, Precariedad efectiva 6 (P base 6 -> daño 1/3):
  // Para superar Ineptitud hay que sacar > 50%. Para superar Amenaza hay que sacar unidades <= P (6).

  // 74 -> porcentaje 74 (>50 OK), unidades 4 (<=6 OK) -> Éxito
  const exito = evaluarChequeo({
    decenas: 7,
    unidades: 4,
    ineptitudValor: 50,
    precariedadEfectiva: 6,
    precariedadBase: 6,
    movidaClave: "atacar",
    danoArma: 3,
    esCuerpoACuerpo: true
  });
  assert.equal(exito.resultado, "exito");
  assert.equal(exito.danoInfligido, 4); // 3 + 1 CaC
  assert.equal(exito.danoRecibido, 0);

  // 78 -> porcentaje 78 (>50 OK), unidades 8 (>6 FALLO) -> Casi éxito
  const casi = evaluarChequeo({
    decenas: 7,
    unidades: 8,
    ineptitudValor: 50,
    precariedadEfectiva: 6,
    precariedadBase: 6,
    movidaClave: "atacar",
    danoArma: 3
  });
  assert.equal(casi.resultado, "casi");
  assert.equal(casi.exigeEleccionCasi, true);
  assert.equal(casi.danoInfligido, 3);
  assert.equal(casi.danoRecibido, 2);

  // 34 -> porcentaje 34 (<=50 FALLO), unidades 4 (<=6 OK) -> Ups
  const ups = evaluarChequeo({
    decenas: 3,
    unidades: 4,
    ineptitudValor: 50,
    precariedadEfectiva: 6,
    precariedadBase: 6,
    movidaClave: "defenderse"
  });
  assert.equal(ups.resultado, "ups");
  assert.equal(ups.danoRecibido, 4); // En Defenderse el Ups recibe el daño total (4 en P=6) pero da oportunidad (+2 P)
  assert.equal(ups.otorgaOportunidad, true);

  // 08 -> porcentaje 8 (<=50 FALLO), unidades 8 (>6 FALLO) -> Desastre + Cero a la izquierda
  const desastre = evaluarChequeo({
    decenas: 0,
    unidades: 8,
    ineptitudValor: 50,
    precariedadEfectiva: 6,
    precariedadBase: 6,
    movidaClave: "cubrirse"
  });
  assert.equal(desastre.resultado, "desastre");
  assert.equal(desastre.marcaInvolucion, true);
  assert.equal(desastre.danoRecibido, 2); // en combate, daño parcial de una amenaza cercana
  assert.equal(desastre.taraFija, "Desorientado");
});

test("Darle la vuelta a la tortilla y Tercer dado", () => {
  // 28 invertido pasa a 82
  const inv = vueltaALaTortilla(2, 8);
  assert.equal(inv.porcentaje, 82);
  assert.equal(inv.valorUnidades, 2);

  // Tercer dado elige la mejor combinación (para Flipada) o la peor (para Puteo)
  const mejor = aplicarTercerDado({
    decenas: 2,
    unidades: 3,
    tercerDado: 8,
    sustituir: "mejor",
    ineptitudValor: 50,
    precariedadEfectiva: 6
  });
  assert.equal(mejor.elegido, "decenas");
  assert.equal(mejor.evaluacion.porcentaje, 83);
  assert.equal(mejor.evaluacion.resultado, "exito");
});

test("Salud de Pejota, Convalidación por Tara temporal y Reposo", () => {
  // Recibir 7 de daño con Protección 1 -> 6 neto: llena 5 Leves y 1 Grave
  const d1 = aplicarDanoPejota({ leve: { actual: 0, max: 5 }, grave: { actual: 0, max: 4 }, critico: { actual: 0, max: 3 } }, 7, 1);
  assert.equal(d1.danoNeto, 6);
  assert.equal(d1.salud.leve.actual, 5);
  assert.equal(d1.salud.grave.actual, 1);
  assert.equal(d1.salud.critico.actual, 0);

  // Convalidar daño cuando ya hay 3 taras temporales convierte 1 en permanente
  const conv = convalidarDanoPorTara({
    tarasTemporales: ["Cojera", "Tuerto", "Conmoción"],
    tarasPermanentes: ["Feo"],
    nuevaTaraNombre: "Costilla rota",
    indiceConvertirAPermanente: 0
  });
  assert.equal(conv.ok, true);
  assert.equal(conv.convertidaAPermanente, "Cojera");
  assert.equal(conv.tarasTemporales.length, 2);
  assert.equal(conv.tarasPermanentes.length, 2);

  // Reposo por horas: al recuperar la última casilla de daño Grave, borra automáticamente todo el daño Leve
  const rep = aplicarReposo({
    salud: d1.salud,
    tarasTemporales: [],
    tipo: "horas",
    horas: 1,
    conAtencionMedica: false
  });
  assert.equal(rep.salud.grave.actual, 0);
  assert.equal(rep.salud.leve.actual, 0);
});

test("Inventario, Calidad de equipo, Caducidad de Puteo, Iniciativa e Involución", () => {
  // Inventario: 8 huecos encima + 4 de desborde al macuto -> activa penalización de macuto (-1 a Torpeza)
  const inv = calcularInventario([
    { ubicacion: "encima", espacios: 6, cantidad: 1 },
    { ubicacion: "encima", espacios: 6, cantidad: 1 }
  ]);
  assert.equal(inv.encimaUsados, 8);
  assert.equal(inv.macutoUsados, 4);
  assert.equal(inv.tieneMacuto, true);
  assert.equal(inv.penalizacionTorpeza, -1);

  // Precio por calidad: Calidad 1 = x0.5, Calidad 2 = x1, Calidad 3 = x2
  assert.equal(calcularPrecioPorCalidad(100, 1), 50);
  assert.equal(calcularPrecioPorCalidad(100, 2), 100);
  assert.equal(calcularPrecioPorCalidad(100, 3), 200);

  // Caducidad de Puteo: límite = numPejotas + 1; el exceso pasa al Dejota en la siguiente sesión
  const cad = calcularCaducidadPuteo({ puteosActualesPejotas: [3, 2, 2], numPejotas: 3 });
  assert.equal(cad.limite, 4);
  assert.equal(cad.excesoParaDejota, 3);
  assert.equal(cad.puteoDejotaProximaSesion, 6);

  // Iniciativa: actúa antes el valor MÁS BAJO; empate favorece a Penejota y luego a menor % de Torpeza
  const cola = ordenarColaIniciativa([
    { id: "lento", iniciativa: 8, tipo: "pejota", torpeza: 40 },
    { id: "rapido", iniciativa: 2, tipo: "pejota", torpeza: 60 },
    { id: "empatePJ", iniciativa: 4, tipo: "pejota", torpeza: 45 },
    { id: "empatePNJ", iniciativa: 4, tipo: "penejota", torpeza: 70 }
  ]);
  assert.deepEqual(cola.map(c => c.id), ["rapido", "empatePNJ", "empatePJ", "lento"]);

  // Involución: con las 4 marcas de Cero a la izquierda, sube +5% una ineptitud (<90%) y limpia marcas
  const invol = aplicarInvolucion({
    ineptitudes: { torpeza: 55, debilidad: 50, estupidez: 45, asocialidad: 40 },
    marcasInvolucion: { torpeza: true, debilidad: true, estupidez: true, asocialidad: true },
    ineptitudElegida: "torpeza"
  });
  assert.equal(invol.ok, true);
  assert.equal(invol.valorNuevo, 60);
  assert.equal(invol.marcasInvolucion.torpeza, false);
});

test("Acciones múltiples del penejota: +2 a su P por cada una, sin tocar las consecuencias", () => {
  const res = calcularPrecariedad({ precariedadBase: 5, ineptitud: "debilidad", accionesExtraPnj: 1 });
  assert.equal(res.precariedadEfectiva, 7);
  assert.equal(res.danoTotalBase, 4);
});
