/**
 * Esquemas TypeDataModel de MR- Acción Mutante 2.0, calcados de la hoja de personaje y la hoja de comando del manual.
 */
import { infoAmenaza, estadoSaludPejota, calcularInventario, bonificadorTarasPnj } from "./reglas.mjs";

const { TypeDataModel } = globalThis.foundry?.abstract ?? { TypeDataModel: class {} };
const f = globalThis.foundry?.data?.fields ?? {};

const str = (initial = "") => new f.StringField({ initial, blank: true });
const html = (initial = "") => new f.HTMLField({ initial, blank: true });
const num = (initial = 0, { min = null, max = null, integer = true } = {}) =>
  new f.NumberField({ initial, min, max, integer, nullable: false });
const bool = (initial = false) => new f.BooleanField({ initial });
const lista = () => new f.ArrayField(new f.StringField({ blank: true }), { initial: [] });
const porIneptitud = crear => new f.SchemaField({ torpeza: crear(), debilidad: crear(), estupidez: crear(), asocialidad: crear() });
const tramo = (max, tope = 8) => new f.SchemaField({ actual: num(0, { min: 0, max: tope }), max: num(max, { min: 1, max: tope }) });
const rasgoMarcable = () => new f.ArrayField(new f.SchemaField({ texto: str(""), usado: bool(false) }), { initial: [] });
const precariedad = () => new f.SchemaField({ valor: num(6, { min: 1, max: 10 }), parcial: num(2, { min: 0, max: 60 }), total: num(4, { min: 0, max: 60 }) });

const INEPS = ["torpeza", "debilidad", "estupidez", "asocialidad"];

export class ModeloPejota extends TypeDataModel {
  static defineSchema() {
    return {
      mote: str(), nombreReal: str(), concepto: str(), cita: str(),
      lugarNacimiento: str(), residencia: str(), quieresCargarte: str(), jugariasPellejo: str(),
      /** Casillas de registro de los rasgos de trasfondo: se usan como flipada una vez por aventura. */
      trasfondoUsado: new f.SchemaField({ concepto: bool(), lugarNacimiento: bool(), residencia: bool(), quieresCargarte: bool(), jugariasPellejo: bool(), cita: bool() }),
      ineptitudes: porIneptitud(() => num(50, { min: 1, max: 100 })),
      marcasInvolucion: porIneptitud(() => bool(false)),
      flipadas: porIneptitud(lista),
      taras: porIneptitud(lista),
      tarasTemporales: lista(),
      salud: new f.SchemaField({ leve: tramo(5), grave: tramo(4), critico: tramo(3), estabilizado: bool(true) }),
      puteo: new f.SchemaField({ value: num(1, { min: 0, max: 99 }), max: num(1, { min: 0, max: 10 }) }),
      cobertura: num(0, { min: 0, max: 3 }),
      pasta: num(0, { min: 0 }),
      aCienTresDados: bool(false),
      extras: str(),
      aspecto: html(), personalidad: html(), biografia: html(), notas: html()
    };
  }

  prepareDerivedData() {
    const est = estadoSaludPejota(this.salud);
    this.saludTotal = est;
    this.tieneCritico = est.tieneCritico;
    this.kaput = est.kaput;
    this.barraSalud = { value: est.restante, max: est.totalMax };
    this.puedeInvolucionar = INEPS.every(k => this.marcasInvolucion[k]);
    this.numTarasPermanentes = INEPS.reduce((n, k) => n + this.taras[k].filter(t => t.trim()).length, 0);
    const items = this.parent?.items?.contents ?? [];
    this.inventario = calcularInventario(items);
    const prot = items.filter(i => i.type === "armadura" && i.system.equipada).reduce((m, i) => Math.max(m, i.system.proteccion), 0);
    this.proteccion = prot + this.cobertura;
  }
}

export class ModeloPenejota extends TypeDataModel {
  static defineSchema() {
    return {
      cita: str(), pf: precariedad(), pm: precariedad(),
      taras: lista(), tarasTemporales: lista(), flipadas: lista(),
      salud: new f.SchemaField({ max: num(6, { min: 1, max: 60 }), marcadas: num(0, { min: 0, max: 60 }) }),
      proteccion: num(0, { min: 0, max: 10 }), puteo: num(0, { min: 0, max: 10 }),
      grupo: bool(false), tarasMarcadas: num(0, { min: 0, max: 10 }), defensaTotal: bool(false),
      pagina: num(0, { min: 0 }), notas: html()
    };
  }

  prepareDerivedData() {
    this.infoPF = infoAmenaza(this.pf.valor);
    this.infoPM = infoAmenaza(this.pm.valor);
    this.bonoTaras = bonificadorTarasPnj(this.tarasMarcadas);
    this.saludRestante = Math.max(0, this.salud.max - this.salud.marcadas);
    this.barraSalud = { value: this.saludRestante, max: this.salud.max };
    this.kaput = this.salud.marcadas >= this.salud.max;
  }
}

export class ModeloComando extends TypeDataModel {
  static defineSchema() {
    return {
      funciones: new f.ArrayField(new f.SchemaField({ nombre: str(), funcion: str(), actorUuid: str() }), { initial: [] }),
      saludo: str(),
      bases: rasgoMarcable(), gentuza: rasgoMarcable(), objetivos: rasgoMarcable(),
      inventario: lista(), pasta: num(0, { min: 0 }), notas: html()
    };
  }
}

export class ModeloVehiculo extends TypeDataModel {
  static defineSchema() {
    return {
      precariedad: num(6, { min: 1, max: 10 }),
      lenazo: new f.SchemaField({ parcial: num(2, { min: 0, max: 60 }), total: num(4, { min: 0, max: 60 }) }),
      estructura: new f.SchemaField({ max: num(8, { min: 1, max: 999 }), marcadas: num(0, { min: 0, max: 999 }) }),
      flipadas: lista(), taras: lista(), pasta: num(0, { min: 0 }), espacial: bool(false),
      pagina: num(0, { min: 0 }), notas: html()
    };
  }

  prepareDerivedData() {
    this.estructuraRestante = Math.max(0, this.estructura.max - this.estructura.marcadas);
    this.barraSalud = { value: this.estructuraRestante, max: this.estructura.max };
    this.escoñado = this.estructura.marcadas >= this.estructura.max;
  }
}

const comunes = () => ({
  pasta: num(0, { min: 0 }), inventario: num(1, { min: 0, max: 30 }),
  calidad: new f.SchemaField({ valor: num(2, { min: 0, max: 3 }), max: num(2, { min: 0, max: 3 }) }),
  ubicacion: str("encima"), // encima | macuto | base
  tara: str(), nota: str(), descripcion: html()
});

export class ModeloArma extends TypeDataModel {
  static defineSchema() {
    return { ...comunes(), danoParcial: num(1, { min: 0, max: 20 }), danoTotal: num(2, { min: 0, max: 20 }), cuerpo: bool(false),
      recarga: num(0, { min: 0, max: 20 }), recargaActual: num(0, { min: 0, max: 20 }) };
  }
}
export class ModeloExplosivo extends TypeDataModel {
  static defineSchema() {
    return { ...comunes(), estabilidad: num(6, { min: 0, max: 10 }), danoParcial: num(2, { min: 0, max: 20 }), danoTotal: num(4, { min: 0, max: 20 }), casero: bool(false) };
  }
}
export class ModeloArmadura extends TypeDataModel {
  static defineSchema() {
    return { ...comunes(), proteccion: num(1, { min: 0, max: 10 }), proteccionMax: num(1, { min: 0, max: 10 }), equipada: bool(true) };
  }
}
export class ModeloEquipo extends TypeDataModel {
  static defineSchema() { return { ...comunes(), bonusP: num(0, { min: 0, max: 3 }) }; }
}
export class ModeloMunicion extends TypeDataModel {
  static defineSchema() { return { ...comunes(), usos: num(1, { min: 0, max: 10 }), usosMax: num(1, { min: 0, max: 10 }) }; }
}
export class ModeloDroga extends TypeDataModel {
  static defineSchema() { return { ...comunes(), efecto: str(), secundarios: str(), modP: num(0, { min: -3, max: 3 }), cura: num(0, { min: 0, max: 5 }) }; }
}
export class ModeloFlipada extends TypeDataModel {
  static defineSchema() { return { ineptitud: str("torpeza"), ejemplos: lista(), descripcion: html() }; }
}
export class ModeloTara extends TypeDataModel {
  static defineSchema() { return { tipo: str("permanente"), ineptitud: str(""), ejemplos: lista(), descripcion: html() }; }
}
export class ModeloConcepto extends TypeDataModel {
  static defineSchema() {
    const par = () => new f.ArrayField(new f.SchemaField({ nombre: str(), ineptitud: str() }), { initial: [] });
    return { cita: str(), destacada: lista(), pasta: num(0, { min: 0 }), motes: lista(), lugares: str(), taras: par(), flipadas: par(), extras: str(), descripcion: html() };
  }
}

export const MODELOS_ACTOR = { pejota: ModeloPejota, penejota: ModeloPenejota, comando: ModeloComando, vehiculo: ModeloVehiculo };
export const MODELOS_ITEM = {
  arma: ModeloArma, explosivo: ModeloExplosivo, armadura: ModeloArmadura, equipo: ModeloEquipo, municion: ModeloMunicion,
  droga: ModeloDroga, flipada: ModeloFlipada, tara: ModeloTara, concepto: ModeloConcepto
};
