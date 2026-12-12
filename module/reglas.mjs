/**
 * Motor puro de reglas de «Acción Mutante: El Juego de Rol».
 * Sin dependencias de Foundry (`game`, `canvas`, `Hooks`) para poderse probar al 100 % con `node --test`.
 */
import { TABLA_AMENAZAS, ORDEN_INEPTITUDES } from "./datos.mjs";

const acota = (v, min, max) => Math.min(max, Math.max(min, Number(v) || 0));

/**
 * Devuelve la fila de la Tabla de Amenazas correspondiente a un valor de Precariedad (1 a 10).
 */
export function infoAmenaza(precariedad) {
  const p = acota(Math.round(Number(precariedad) || 6), 1, 10);
  return TABLA_AMENAZAS.find(f => p >= f.min && p <= f.max) ?? TABLA_AMENAZAS[2];
}

/**
 * Calcula la bonificación a la Precariedad por taras marcadas en un Penejota durante el turno:
 * +2 por la primera tara marcada y +1 por cada tara adicional en el mismo turno.
 */
export function bonificadorTarasPnj(tarasMarcadas = 0) {
  const n = Math.max(0, Math.floor(Number(tarasMarcadas) || 0));
  return n > 0 ? 2 + (n - 1) : 0;
}

/**
 * Calcula la Precariedad efectiva para el chequeo y conserva la Precariedad inicial para las consecuencias.
 */
export function calcularPrecariedad({
  precariedadBase = 6,
  ineptitud = "torpeza",
  tieneMacuto = false,
  sobrecargaHuecos = 0,
  tieneCritico = false,
  accionesExtra = 0,
  tarasMarcadasPnj = 0,
  accionesExtraPnj = 0,
  defensaTotalPnj = false,
  reintento = false,
  currarselo = false,
  aliados = 0,
  oportunidadUps = false,
  bonificadorExtra = 0
} = {}) {
  const base = acota(Math.round(Number(precariedadBase) || 6), 1, 10);
  const desglose = [];
  let delta = 0;

  if (ineptitud === "torpeza" && tieneMacuto) {
    delta -= 1;
    desglose.push({ etiqueta: "Macuto cargado (Torpeza)", valor: -1 });
  }
  if (ineptitud === "torpeza" && sobrecargaHuecos >= 3) {
    const pen = -Math.floor(sobrecargaHuecos / 3);
    delta += pen;
    desglose.push({ etiqueta: `Sobrecarga (${sobrecargaHuecos} huecos extra)`, valor: pen });
  }
  if (tieneCritico) {
    delta -= 2;
    desglose.push({ etiqueta: "Daño crítico", valor: -2 });
  }
  if (accionesExtra > 0) {
    const pen = -2 * Math.floor(accionesExtra);
    delta += pen;
    desglose.push({ etiqueta: `Acciones múltiples (${accionesExtra} extra)`, valor: pen });
  }
  if (reintento) {
    delta -= 2;
    desglose.push({ etiqueta: "Reintentar chequeo", valor: -2 });
  }
  if (defensaTotalPnj) {
    delta -= 2;
    desglose.push({ etiqueta: "Defensa total del oponente", valor: -2 });
  }
  if (currarselo) {
    delta += 1;
    desglose.push({ etiqueta: "Currárselo", valor: +1 });
  }
  if (aliados > 0) {
    const bon = Math.floor(aliados);
    delta += bon;
    desglose.push({ etiqueta: `Colaboración / Aliados (${bon})`, valor: bon });
  }
  if (oportunidadUps) {
    delta += 2;
    desglose.push({ etiqueta: "Oportunidad de «Ups»", valor: +2 });
  }
  if (accionesExtraPnj > 0) {
    const bon = 2 * Math.floor(accionesExtraPnj);
    delta += bon;
    desglose.push({ etiqueta: `Acciones múltiples del penejota (${accionesExtraPnj} extra)`, valor: bon });
  }
  const bonTaras = bonificadorTarasPnj(tarasMarcadasPnj);
  if (bonTaras > 0) {
    delta += bonTaras;
    desglose.push({ etiqueta: `Taras de Penejota (${tarasMarcadasPnj})`, valor: bonTaras });
  }
  const extra = Math.round(Number(bonificadorExtra) || 0);
  if (extra !== 0) {
    delta += extra;
    desglose.push({ etiqueta: "Modificador / Calidad", valor: extra });
  }

  const precariedadEfectiva = acota(base + delta, 1, 10);
  const amenazaBase = infoAmenaza(base);

  return {
    precariedadBase: base,
    precariedadEfectiva,
    delta,
    desglose,
    amenazaBase,
    danoParcialBase: amenazaBase.parcial,
    danoTotalBase: amenazaBase.total
  };
}

/**
 * Convierte los dos d10 (decenas 0–9 y unidades 0–9) en porcentaje (1–100) y valor de unidades (1–10).
 * En Acción Mutante:
 * - «00» en el par porcentual es 100 % («¡A cien!»).
 * - «0» en el dado de unidades equivale a 10 al comparar contra la Precariedad.
 */
export function interpretarDados(decenas, unidades) {
  const d = acota(Math.floor(Number(decenas) || 0), 0, 9);
  const u = acota(Math.floor(Number(unidades) || 0), 0, 9);
  const porcentaje = (d === 0 && u === 0) ? 100 : d * 10 + u;
  const valorUnidades = u === 0 ? 10 : u;
  const aCien = porcentaje === 100;
  const ceroIzquierda = d === 0 && u !== 0;
  return {
    decenas: d,
    unidades: u,
    porcentaje,
    textoPorcentaje: d === 0 && u === 0 ? "100" : `${d}${u}`,
    valorUnidades,
    aCien,
    ceroIzquierda
  };
}

/**
 * Evalúa un chequeo de Acción Mutante con sus dos d10, la ineptitud y la precariedad.
 */
export function evaluarChequeo({
  decenas,
  unidades,
  ineptitudValor = 50,
  precariedadEfectiva = 6,
  precariedadBase = precariedadEfectiva,
  movidaClave = "basica",
  esCuerpoACuerpo = false,
  danoArma = 0,
  atacantesExtra = 0,
  danoParcialFijo = null,
  danoTotalFijo = null,
  esExplosivo = false
} = {}) {
  const dados = interpretarDados(decenas, unidades);
  const inep = acota(Math.round(Number(ineptitudValor) || 50), 1, 100);
  const pEf = acota(Math.round(Number(precariedadEfectiva) || 6), 1, 10);
  const pBase = acota(Math.round(Number(precariedadBase) || pEf), 1, 10);

  // Cero a la izquierda (01-09): siempre como ups o desastre, según el dado de unidades.
  const bienIneptitud = dados.aCien || (!dados.ceroIzquierda && dados.porcentaje > inep);
  const bienAmenaza = dados.aCien || dados.valorUnidades <= pEf;

  let resultado = "desastre";
  let etiquetaResultado = "Desastre";
  if (dados.aCien) {
    resultado = "aCien";
    etiquetaResultado = "¡A cien! (Éxito crítico)";
  } else if (bienIneptitud && bienAmenaza) {
    resultado = "exito";
    etiquetaResultado = "Éxito";
  } else if (bienIneptitud && !bienAmenaza) {
    resultado = "casi";
    etiquetaResultado = "Casi éxito";
  } else if (!bienIneptitud && bienAmenaza) {
    resultado = "ups";
    etiquetaResultado = "Ups";
  }

  const amenaza = infoAmenaza(pBase);
  const dParcial = Number.isFinite(Number(danoParcialFijo)) && danoParcialFijo !== null ? Number(danoParcialFijo) : amenaza.parcial;
  const dTotal = Number.isFinite(Number(danoTotalFijo)) && danoTotalFijo !== null ? Number(danoTotalFijo) : amenaza.total;
  const extraAtq = Math.max(0, Math.floor(Number(atacantesExtra) || 0));
  const danoAtaque = Math.max(0, Math.floor(Number(danoArma) || 0)) + (esCuerpoACuerpo ? 1 : 0);

  let danoInfligido = 0;
  let danoRecibido = 0;
  let exigeEleccionCasi = false;
  let otorgaOportunidad = false;
  let exigeTaraOCalidad = false;
  let proteccionCobertura = 0;
  let taraFija = "";

  const esExito = resultado === "exito" || resultado === "aCien";

  if (movidaClave === "atacar") {
    if (esExito) {
      danoInfligido = danoAtaque;
    } else if (resultado === "casi") {
      exigeEleccionCasi = true;
      danoInfligido = danoAtaque;
      danoRecibido = dParcial;
    } else if (resultado === "ups") {
      otorgaOportunidad = true;
    } else if (resultado === "desastre") {
      // En «Atacar», el Desastre causa el daño PARCIAL del enemigo más tara temporal o pérdida de Calidad.
      danoRecibido = dParcial;
      exigeTaraOCalidad = true;
    }
  } else if (movidaClave === "defenderse") {
    if (esExito) {
      danoRecibido = 0;
    } else if (resultado === "casi") {
      // Varios atacantes: en un casi éxito se añade 1 punto al daño parcial (no uno por atacante).
      danoRecibido = dParcial + (extraAtq > 0 ? 1 : 0);
    } else if (resultado === "ups") {
      // En «Defenderse», el Ups sufre el daño TOTAL pero otorga oportunidad (+2 P).
      danoRecibido = dTotal + extraAtq;
      otorgaOportunidad = true;
    } else if (resultado === "desastre") {
      danoRecibido = dTotal + extraAtq;
      exigeTaraOCalidad = true;
    }
  } else if (movidaClave === "cubrirse") {
    if (esExito) {
      danoRecibido = 0;
      proteccionCobertura = 3;
    } else if (resultado === "casi") {
      // Puede tener éxito asumiendo el daño parcial de una amenaza cercana o echarse atrás (pierde la acción).
      exigeEleccionCasi = true;
      danoRecibido = dParcial;
      proteccionCobertura = 3;
    } else if (resultado === "ups") {
      danoRecibido = dTotal;
      otorgaOportunidad = true;
    } else if (resultado === "desastre") {
      // Explosivo: daño completo; en combate: daño parcial de una amenaza cercana. Siempre la tara «Desorientado».
      danoRecibido = esExplosivo ? dTotal : dParcial;
      taraFija = "Desorientado";
    }
  } else {
    if (esExito) {
      danoRecibido = 0;
    } else if (resultado === "casi") {
      exigeEleccionCasi = true;
      danoRecibido = dParcial;
    } else if (resultado === "ups") {
      otorgaOportunidad = true;
    } else if (resultado === "desastre") {
      danoRecibido = dTotal;
      exigeTaraOCalidad = true;
    }
  }

  return {
    ...dados,
    ineptitudValor: inep,
    precariedadEfectiva: pEf,
    precariedadBase: pBase,
    bienIneptitud,
    bienAmenaza,
    resultado,
    etiquetaResultado,
    marcaInvolucion: dados.ceroIzquierda,
    danoParcialBase: dParcial,
    danoTotalBase: dTotal,
    danoInfligido,
    danoRecibido,
    exigeEleccionCasi,
    otorgaOportunidad,
    exigeTaraOCalidad,
    proteccionCobertura,
    taraFija
  };
}

/**
 * «Darle la vuelta a la tortilla»: intercambia los dados de decenas y unidades.
 */
export function vueltaALaTortilla(decenas, unidades) {
  return interpretarDados(unidades, decenas);
}

/**
 * Orden de bondad de resultados para elegir automáticamente la mejor (Flipada) o peor (Puteo) combinación.
 */
const PESO_RESULTADO = { aCien: 5, exito: 4, casi: 3, ups: 2, desastre: 1 };

/**
 * Aplica un tercer d10 sustituyendo el dado de decenas o el de unidades.
 * `sustituir`: `"decenas"` | `"unidades"` | `"mejor"` | `"peor"`.
 */
export function aplicarTercerDado({
  decenas,
  unidades,
  tercerDado,
  sustituir = "mejor",
  ineptitudValor = 50,
  precariedadEfectiva = 6,
  precariedadBase = precariedadEfectiva,
  movidaClave = "basica"
} = {}) {
  const t = acota(Math.floor(Number(tercerDado) || 0), 0, 9);
  const opDecenas = evaluarChequeo({ decenas: t, unidades, ineptitudValor, precariedadEfectiva, precariedadBase, movidaClave });
  const opUnidades = evaluarChequeo({ decenas, unidades: t, ineptitudValor, precariedadEfectiva, precariedadBase, movidaClave });

  if (sustituir === "decenas") return { elegido: "decenas", evaluacion: opDecenas, alternativas: { decenas: opDecenas, unidades: opUnidades } };
  if (sustituir === "unidades") return { elegido: "unidades", evaluacion: opUnidades, alternativas: { decenas: opDecenas, unidades: opUnidades } };

  const pD = PESO_RESULTADO[opDecenas.resultado] * 1000 + (opDecenas.ceroIzquierda ? -50 : 0) + opDecenas.porcentaje;
  const pU = PESO_RESULTADO[opUnidades.resultado] * 1000 + (opUnidades.ceroIzquierda ? -50 : 0) + opUnidades.porcentaje;

  if (sustituir === "peor") {
    return pD <= pU
      ? { elegido: "decenas", evaluacion: opDecenas, alternativas: { decenas: opDecenas, unidades: opUnidades } }
      : { elegido: "unidades", evaluacion: opUnidades, alternativas: { decenas: opDecenas, unidades: opUnidades } };
  }
  return pD >= pU
    ? { elegido: "decenas", evaluacion: opDecenas, alternativas: { decenas: opDecenas, unidades: opUnidades } }
    : { elegido: "unidades", evaluacion: opUnidades, alternativas: { decenas: opDecenas, unidades: opUnidades } };
}

/**
 * Calcula el estado completo de Salud de un Pejota (tramos Leve, Grave y Crítico).
 */
export function estadoSaludPejota(salud = {}) {
  const leveMax = acota(salud.leve?.max ?? 5, 1, 6);
  const graveMax = acota(salud.grave?.max ?? 4, 1, 6);
  const criticoMax = acota(salud.critico?.max ?? 3, 1, 6);

  const leveActual = acota(salud.leve?.actual ?? 0, 0, leveMax);
  const graveActual = acota(salud.grave?.actual ?? 0, 0, graveMax);
  const criticoActual = acota(salud.critico?.actual ?? 0, 0, criticoMax);

  const totalMax = leveMax + graveMax + criticoMax;
  const totalActual = leveActual + graveActual + criticoActual;
  const tieneCritico = criticoActual > 0;
  const kaput = leveActual >= leveMax && graveActual >= graveMax && criticoActual >= criticoMax;

  return {
    leve: { actual: leveActual, max: leveMax },
    grave: { actual: graveActual, max: graveMax },
    critico: { actual: criticoActual, max: criticoMax },
    totalActual,
    totalMax,
    restante: totalMax - totalActual,
    tieneCritico,
    estabilizado: Boolean(salud.estabilizado),
    kaput
  };
}

/**
 * Aplica puntos de daño a la Salud de un Pejota descontando la Protección y rellenando
 * de izquierda a derecha y de arriba abajo: Leve → Grave → Crítico.
 */
export function aplicarDanoPejota(salud, danoBruto, proteccion = 0) {
  const est = estadoSaludPejota(salud);
  const prot = Math.max(0, Math.floor(Number(proteccion) || 0));
  const bruto = Math.max(0, Math.floor(Number(danoBruto) || 0));
  const danoNeto = Math.max(0, bruto - prot);

  let porRepartir = danoNeto;
  let leve = est.leve.actual;
  let grave = est.grave.actual;
  let critico = est.critico.actual;

  const cabeLeve = est.leve.max - leve;
  const aLeve = Math.min(porRepartir, cabeLeve);
  leve += aLeve;
  porRepartir -= aLeve;

  const cabeGrave = est.grave.max - grave;
  const aGrave = Math.min(porRepartir, cabeGrave);
  grave += aGrave;
  porRepartir -= aGrave;

  const cabeCritico = est.critico.max - critico;
  const aCritico = Math.min(porRepartir, cabeCritico);
  critico += aCritico;
  porRepartir -= aCritico;

  const nuevo = estadoSaludPejota({
    leve: { actual: leve, max: est.leve.max },
    grave: { actual: grave, max: est.grave.max },
    critico: { actual: critico, max: est.critico.max },
    estabilizado: aCritico > 0 ? false : est.estabilizado
  });

  return {
    danoBruto: bruto,
    proteccionAplicada: Math.min(bruto, prot),
    danoNeto,
    excesoDano: porRepartir,
    salud: nuevo
  };
}

/**
 * Convalida cualquier cantidad de daño sufrido en un ataque a cambio de apuntarse 1 Tara Temporal.
 * - Máximo 3 taras temporales.
 * - Si ya tiene 3 taras temporales y menos de 4 taras permanentes, puede convertir 1 temporal en permanente
 *   para dejar hueco a la nueva tara temporal.
 */
export function convalidarDanoPorTara({
  tarasTemporales = [],
  tarasPermanentes = [],
  nuevaTaraNombre = "Magullado",
  indiceConvertirAPermanente = 0
} = {}) {
  const temp = [...tarasTemporales];
  const perm = [...tarasPermanentes];
  const nombre = String(nuevaTaraNombre || "Magullado").trim();

  if (temp.length < 3) {
    temp.push(nombre);
    return {
      ok: true,
      convertidaAPermanente: null,
      tarasTemporales: temp,
      tarasPermanentes: perm,
      mensaje: `Daño convalidado por la tara temporal «${nombre}».`
    };
  }

  if (perm.length < 4 && temp.length > 0) {
    const idx = acota(indiceConvertirAPermanente, 0, temp.length - 1);
    const [convertida] = temp.splice(idx, 1);
    perm.push(convertida);
    // El libro: no se apunta la nueva; convertir la temporal en permanente ya convalida el golpe y deja el hueco libre.
    return {
      ok: true,
      convertidaAPermanente: convertida,
      tarasTemporales: temp,
      tarasPermanentes: perm,
      mensaje: `La tara temporal «${convertida}» pasa a ser permanente: con eso queda convalidado el golpe.`
    };
  }

  return {
    ok: false,
    convertidaAPermanente: null,
    tarasTemporales: temp,
    tarasPermanentes: perm,
    mensaje: "No puedes convalidar más daño: ya tienes el máximo de 3 taras temporales y 4 permanentes."
  };
}

/**
 * Calcula y aplica el descanso o reposo de un Pejota:
 * - `"breve"` (unos minutos): borra todas las casillas de daño Leve.
 * - `"horas"`: cada hora cura 1 casilla Grave o 1 Tara temporal (con atención médica, el tiempo total se reduce a la mitad redondeando hacia arriba).
 * - Al curar la última casilla de daño Grave, se borra automáticamente todo el daño Leve.
 */
export function aplicarReposo({
  salud,
  tarasTemporales = [],
  tipo = "breve",
  horas = 1,
  conAtencionMedica = false
} = {}) {
  const est = estadoSaludPejota(salud);
  const temp = [...tarasTemporales];

  if (tipo === "breve") {
    return {
      salud: estadoSaludPejota({
        ...est,
        leve: { actual: 0, max: est.leve.max }
      }),
      tarasTemporales: temp,
      horasNecesariasTotal: 0,
      resumen: "Breve descanso completado: todo el daño Leve ha sido eliminado."
    };
  }

  const puntosCurablesTotales = est.grave.actual + est.critico.actual + temp.length;
  const horasNecesariasTotal = conAtencionMedica ? Math.ceil(puntosCurablesTotales / 2) : puntosCurablesTotales;

  let capacidadCura = Math.max(0, Math.floor(Number(horas) || 0)) * (conAtencionMedica ? 2 : 1);
  let critico = est.critico.actual;
  let grave = est.grave.actual;
  let leve = est.leve.actual;

  // Primero se curan las casillas Críticas (si está estabilizado o tiene atención médica)
  if (est.estabilizado || conAtencionMedica) {
    const cCrit = Math.min(capacidadCura, critico);
    critico -= cCrit;
    capacidadCura -= cCrit;
  }

  // Después las casillas Graves
  const graveAntes = grave;
  const cGrave = Math.min(capacidadCura, grave);
  grave -= cGrave;
  capacidadCura -= cGrave;

  // Regla pág. 69: al recuperar la última casilla de daño Grave, se borran automáticamente todas las Leves
  if (graveAntes > 0 && grave === 0 && critico === 0) {
    leve = 0;
  }

  // Por último las taras temporales
  const cTaras = Math.min(capacidadCura, temp.length);
  temp.splice(0, cTaras);
  capacidadCura -= cTaras;

  // Si aún sobran puntos, limpia Leves
  if (capacidadCura > 0 && grave === 0 && critico === 0) {
    leve = 0;
  }

  return {
    salud: estadoSaludPejota({
      leve: { actual: leve, max: est.leve.max },
      grave: { actual: grave, max: est.grave.max },
      critico: { actual: critico, max: est.critico.max },
      estabilizado: critico === 0 ? true : (est.estabilizado || conAtencionMedica)
    }),
    tarasTemporales: temp,
    horasNecesariasTotal,
    resumen: `Reposo de ${horas} h${conAtencionMedica ? " (con atención médica)" : ""}: Salud actualizada.`
  };
}

/**
 * Calcula la ocupación de inventario (Encima [8], Minúsculos [ilimitados], Macuto [15]) y la penalización a Torpeza.
 */
export function calcularInventario(items = []) {
  let huecosEncima = 0;
  let huecosMacuto = 0;
  const minusculos = [];

  for (const it of items) {
    const sys = it.system ?? it;
    if (sys.ubicacion === "base") continue;
    const esp = Math.max(0, Math.floor(Number(sys.inventario ?? sys.espacios) || 0));
    const totalEsp = esp;

    if (esp === 0) {
      minusculos.push(it);
      continue;
    }
    if (sys.ubicacion === "macuto") {
      huecosMacuto += totalEsp;
    } else {
      huecosEncima += totalEsp;
    }
  }

  // Si se superan los 8 huecos «Encima», el exceso pasa automáticamente al Macuto
  const desbordeEncima = Math.max(0, huecosEncima - 8);
  const encimaEfectivo = Math.min(8, huecosEncima);
  const macutoEfectivo = huecosMacuto + desbordeEncima;
  const sobrecargaHuecos = Math.max(0, macutoEfectivo - 15);
  const tieneMacuto = macutoEfectivo > 0;
  const penalizacionTorpeza = (tieneMacuto ? -1 : 0) - Math.floor(sobrecargaHuecos / 3);

  return {
    encimaUsados: encimaEfectivo,
    encimaMax: 8,
    macutoUsados: Math.min(15, macutoEfectivo),
    macutoMax: 15,
    sobrecargaHuecos,
    tieneMacuto,
    penalizacionTorpeza,
    minusculosCount: minusculos.length
  };
}

/**
 * Calcula el precio de un objeto según su Calidad:
 * - Calidad 1 (Baja / Viejo / Barato): mitad de precio (×0.5).
 * - Calidad 2 (Estándar): precio de tabla (×1).
 * - Calidad 3 (Superior): doble de precio (×2).
 */
export function calcularPrecioPorCalidad(precioBase, calidad = 2) {
  const base = Math.max(0, Number(precioBase) || 0);
  const cal = acota(Math.round(Number(calidad) || 2), 1, 3);
  if (cal === 1) return Math.round(base * 0.5);
  if (cal === 3) return Math.round(base * 2);
  return Math.round(base);
}

/**
 * Calcula la caducidad de Puntos de Puteo al final de una sesión:
 * - Si la suma de puntos de puteo que conservan todos los Pejotas supera `(numPejotas + 1)`,
 *   el exceso pasa a engrosar la reserva inicial del Dejota en la siguiente sesión.
 * - Cada Pejota vuelve a su puntuación permanente inicial (1 base + extras).
 */
export function calcularCaducidadPuteo({ puteosActualesPejotas = [], numPejotas = puteosActualesPejotas.length } = {}) {
  const nPj = Math.max(1, Math.floor(Number(numPejotas) || 1));
  const totalPuteoPejotas = puteosActualesPejotas.reduce((acc, v) => acc + Math.max(0, Math.floor(Number(v) || 0)), 0);
  const limite = nPj + 1;
  const excesoParaDejota = Math.max(0, totalPuteoPejotas - limite);
  const puteoDejotaProximaSesion = nPj + excesoParaDejota;

  return {
    numPejotas: nPj,
    totalPuteoPejotas,
    limite,
    excesoParaDejota,
    puteoDejotaProximaSesion
  };
}

/**
 * Ordena combatientes según las reglas de Iniciativa de Acción Mutante:
 * - Quien inicia las hostilidades por sorpresa tiene valor 0 (va primero).
 * - El valor MÁS BAJO actúa antes (1 va antes que 10).
 * - En caso de empate: un Penejota va antes que un Pejota; entre Pejotas, va antes quien tenga MENOR % de Torpeza.
 */
export function ordenarColaIniciativa(combatientes = []) {
  return [...combatientes].sort((a, b) => {
    const va = Number.isFinite(Number(a.iniciativa)) ? Number(a.iniciativa) : 99;
    const vb = Number.isFinite(Number(b.iniciativa)) ? Number(b.iniciativa) : 99;
    if (va !== vb) return va - vb;
    const aEsPnj = a.tipo === "penejota";
    const bEsPnj = b.tipo === "penejota";
    if (aEsPnj !== bEsPnj) return aEsPnj ? -1 : 1;
    const torA = Number(a.torpeza) || 50;
    const torB = Number(b.torpeza) || 50;
    return torA - torB;
  });
}

/**
 * Aplica la Involución de un Pejota al final de la sesión cuando tiene las 4 ineptitudes marcadas:
 * - Suma +5 % a una ineptitud elegida que esté por debajo del 90 %.
 * - Borra las 4 marcas de involución.
 */
export function aplicarInvolucion({ ineptitudes = {}, marcasInvolucion = {}, ineptitudElegida = "torpeza" } = {}) {
  const todasMarcadas = ORDEN_INEPTITUDES.every(k => Boolean(marcasInvolucion[k]));
  if (!todasMarcadas) {
    return { ok: false, error: "Debes tener marcadas las 4 casillas de involución («Cero a la izquierda») para involucionar." };
  }
  const actual = Number(ineptitudes[ineptitudElegida]) || 50;
  if (actual >= 90) {
    return { ok: false, error: "No puedes aumentar una ineptitud que ya esté al 90 % o más." };
  }
  const nuevasIneptitudes = { ...ineptitudes, [ineptitudElegida]: Math.min(95, actual + 5) };
  const nuevasMarcas = { torpeza: false, debilidad: false, estupidez: false, asocialidad: false };
  return {
    ok: true,
    ineptitudSubida: ineptitudElegida,
    valorAnterior: actual,
    valorNuevo: nuevasIneptitudes[ineptitudElegida],
    ineptitudes: nuevasIneptitudes,
    marcasInvolucion: nuevasMarcas
  };
}
