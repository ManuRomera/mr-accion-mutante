/**
 * Esquemas TypeDataModel para Actores e Ítems de MR- Acción Mutante.
 */
import { infoAmenaza, estadoSaludPejota, calcularInventario, bonificadorTarasPnj } from "./reglas.mjs";

const { TypeDataModel } = globalThis.foundry?.abstract ?? { TypeDataModel: class {} };
const f = globalThis.foundry?.data?.fields ?? {};

const str = (initial = "") => new f.StringField({ initial, blank: true });
const num = (initial = 0, { min = null, max = null, integer = true } = {}) =>
  new f.NumberField({ initial, min, max, integer, nullable: false });
const bool = (initial = false) => new f.BooleanField({ initial });
const arrStr = (initial = []) => new f.ArrayField(new f.StringField({ blank: true }), { initial });

export class ModeloPejota extends TypeDataModel {
  static defineSchema() {
    return {
      mote: str(""),
      concepto: str(""),
      cita: str(""),
      lugarNacimiento: str(""),
      residencia: str(""),
      quieresCargarte: str(""),
      jugariasPellejo: str(""),
      trasfondoUsado: new f.SchemaField({
        concepto: bool(false),
        lugarNacimiento: bool(false),
        residencia: bool(false),
        quieresCargarte: bool(false),
        jugariasPellejo: bool(false),
        cita: bool(false)
      }),
      ineptitudes: new f.SchemaField({
        torpeza: num(50, { min: 1, max: 100 }),
        debilidad: num(50, { min: 1, max: 100 }),
        estupidez: num(50, { min: 1, max: 100 }),
        asocialidad: num(50, { min: 1, max: 100 })
      }),
      marcasInvolucion: new f.SchemaField({
        torpeza: bool(false),
        debilidad: bool(false),
        estupidez: bool(false),
        asocialidad: bool(false)
      }),
      flipadas: new f.SchemaField({
        torpeza: arrStr([]),
        debilidad: arrStr([]),
        estupidez: arrStr([]),
        asocialidad: arrStr([])
      }),
      tarasPermanentes: arrStr([]),
      tarasTemporales: arrStr([]),
      salud: new f.SchemaField({
        value: num(12, { min: 0, max: 16 }),
        max: num(12, { min: 1, max: 16 }),
        leve: new f.SchemaField({ actual: num(0, { min: 0, max: 6 }), max: num(5, { min: 1, max: 6 }) }),
        grave: new f.SchemaField({ actual: num(0, { min: 0, max: 6 }), max: num(4, { min: 1, max: 6 }) }),
        critico: new f.SchemaField({ actual: num(0, { min: 0, max: 6 }), max: num(3, { min: 1, max: 6 }) }),
        estabilizado: bool(true)
      }),
      puteo: new f.SchemaField({
        value: num(1, { min: 0, max: 20 }),
        max: num(1, { min: 1, max: 10 })
      }),
      proteccion: new f.SchemaField({
        actual: num(0, { min: 0, max: 6 }),
        max: num(0, { min: 0, max: 6 }),
        cobertura: num(0, { min: 0, max: 4 })
      }),
      pasta: num(1000, { min: 0 }),
      oportunidadUps: bool(false),
      bonoACien3d10: bool(false),
      comandoUuid: str(""),
      funcionComando: str(""),
      extras: arrStr([]),
      biografia: str(""),
      notas: str("")
    };
  }

  prepareDerivedData() {
    const estSalud = estadoSaludPejota(this.salud);
    this.salud.max = estSalud.totalMax;
    this.salud.value = estSalud.restante;
    this.tieneCritico = estSalud.tieneCritico;
    this.kaput = estSalud.kaput;
    this.puedeInvolucionar = ["torpeza", "debilidad", "estupidez", "asocialidad"].every(k => Boolean(this.marcasInvolucion[k]));

    const items = this.parent?.items?.contents ?? [];
    this.inventario = calcularInventario(items);

    // Si lleva una armadura equipada en inventario y proteccion.max es 0, sincroniza
    const armaduraEq = items.find(i => i.type === "armadura" && i.system.equipada);
    if (armaduraEq) {
      this.proteccionEfectiva = Math.max(this.proteccion.actual, armaduraEq.system.proteccion) + this.proteccion.cobertura;
    } else {
      this.proteccionEfectiva = this.proteccion.actual + this.proteccion.cobertura;
    }
  }
}

export class ModeloPenejota extends TypeDataModel {
  static defineSchema() {
    return {
      concepto: str(""),
      cita: str(""),
      subtipo: str("individuo"), // "individuo" | "grupo" | "bicho"
      miembrosIniciales: num(1, { min: 1, max: 50 }),
      pf: num(6, { min: 1, max: 10 }),
      danoFisicoParcial: num(2, { min: 0, max: 12 }),
      danoFisicoTotal: num(4, { min: 0, max: 20 }),
      pm: num(6, { min: 1, max: 10 }),
      danoMentalParcial: num(2, { min: 0, max: 12 }),
      danoMentalTotal: num(4, { min: 0, max: 20 }),
      salud: new f.SchemaField({
        value: num(6, { min: 0, max: 50 }),
        max: num(6, { min: 1, max: 50 }),
        marcadas: num(0, { min: 0, max: 50 })
      }),
      proteccion: num(0, { min: 0, max: 6 }),
      bonusPuteo: num(0, { min: 0, max: 10 }),
      taras: arrStr([]),
      tarasMarcadasTurno: num(0, { min: 0, max: 10 }),
      flipadas: arrStr([]),
      defensaTotal: bool(false),
      biografia: str(""),
      notas: str("")
    };
  }

  prepareDerivedData() {
    this.infoPF = infoAmenaza(this.pf);
    this.infoPM = infoAmenaza(this.pm);
    this.bonificadorTarasActual = bonificadorTarasPnj(this.tarasMarcadasTurno);
    this.salud.value = Math.max(0, this.salud.max - this.salud.marcadas);
    this.kaput = this.salud.marcadas >= this.salud.max;
  }
}

export class ModeloComando extends TypeDataModel {
  static defineSchema() {
    return {
      lema: str(""),
      saludoSecreto: str(""),
      baseOperaciones: str(""),
      pastaComun: num(0, { min: 0 }),
      factorIra: num(1, { min: 1, max: 5 }),
      personal: new f.ArrayField(new f.SchemaField({
        rol: str(""),
        nombre: str(""),
        actorUuid: str("")
      }), { initial: [] }),
      basesIdeologicas: arrStr([]),
      gentuzaConocida: arrStr([]),
      accionesObjetivos: arrStr([]),
      rasgosUsados: arrStr([]),
      notas: str("")
    };
  }
}

export class ModeloVehiculo extends TypeDataModel {
  static defineSchema() {
    return {
      subtipo: str("terrestre"), // "terrestre" | "espacial"
      precariedad: num(5, { min: 1, max: 10 }),
      lenazoParcial: num(2, { min: 0, max: 12 }),
      lenazoTotal: num(4, { min: 0, max: 20 }),
      salud: new f.SchemaField({
        value: num(8, { min: 0, max: 30 }),
        max: num(8, { min: 1, max: 30 }),
        marcadas: num(0, { min: 0, max: 30 })
      }),
      ocupantes: str("1–5"),
      calidad: num(2, { min: 1, max: 3 }),
      precio: num(3000, { min: 0 }),
      flipadas: arrStr([]),
      taras: arrStr([]),
      tripulacion: arrStr([]),
      notas: str("")
    };
  }

  prepareDerivedData() {
    this.salud.value = Math.max(0, this.salud.max - this.salud.marcadas);
    this.esconado = this.salud.marcadas >= this.salud.max;
  }
}

const camposComunesItem = () => ({
  calidad: num(2, { min: 1, max: 3 }),
  espacios: num(1, { min: 0, max: 20 }),
  precio: num(100, { min: 0 }),
  cantidad: num(1, { min: 1, max: 999 }),
  ubicacion: str("encima"), // "encima" | "macuto" | "base"
  tara: str(""),
  flipada: str(""),
  descripcion: str("")
});

export class ModeloArma extends TypeDataModel {
  static defineSchema() {
    return {
      ...camposComunesItem(),
      subtipo: str("distancia"), // "cuerpo" | "distancia"
      ineptitud: str("torpeza"), // "torpeza" | "debilidad"
      dano: num(2, { min: 0, max: 10 }),
      recarga: num(3, { min: 0, max: 10 }),
      recargaActual: num(3, { min: 0, max: 10 })
    };
  }
}

export class ModeloExplosivo extends TypeDataModel {
  static defineSchema() {
    return {
      ...camposComunesItem(),
      potencia: str("medio"), // "ligero" | "medio" | "pesado" | "muy-pesado"
      estabilidad: num(6, { min: 1, max: 10 }),
      danoParcial: num(3, { min: 0, max: 15 }),
      danoTotal: num(5, { min: 0, max: 20 })
    };
  }
}

export class ModeloArmadura extends TypeDataModel {
  static defineSchema() {
    return {
      ...camposComunesItem(),
      proteccion: num(2, { min: 0, max: 6 }),
      proteccionMax: num(2, { min: 0, max: 6 }),
      equipada: bool(true)
    };
  }
}

export class ModeloEquipo extends TypeDataModel {
  static defineSchema() {
    return {
      ...camposComunesItem(),
      usos: num(0, { min: 0, max: 50 }),
      usosMax: num(0, { min: 0, max: 50 }),
      bonificadorP: num(0, { min: -4, max: 4 })
    };
  }
}

export class ModeloMunicion extends TypeDataModel {
  static defineSchema() {
    return {
      ...camposComunesItem(),
      usos: num(3, { min: 0, max: 50 }),
      usosMax: num(3, { min: 0, max: 50 }),
      calibre: str("ligera")
    };
  }
}

export class ModeloDroga extends TypeDataModel {
  static defineSchema() {
    return {
      ...camposComunesItem(),
      espacios: num(0, { min: 0, max: 5 }),
      efecto: str(""),
      bonificadorP: num(2, { min: -4, max: 4 }),
      ineptitudBonificada: str("debilidad")
    };
  }
}

export class ModeloFlipada extends TypeDataModel {
  static defineSchema() {
    return {
      ineptitud: str("torpeza"),
      usadaEnAventura: bool(false),
      descripcion: str("")
    };
  }
}

export class ModeloTara extends TypeDataModel {
  static defineSchema() {
    return {
      tipo: str("permanente"), // "permanente" | "temporal"
      descripcion: str("")
    };
  }
}

export class ModeloConcepto extends TypeDataModel {
  static defineSchema() {
    return {
      cita: str(""),
      ineptitudDestacada: str("debilidad"),
      pastaInicial: num(1500, { min: 0 }),
      lugares: arrStr([]),
      motes: arrStr([]),
      tarasSugeridas: arrStr([]),
      flipadasSugeridas: new f.SchemaField({
        torpeza: arrStr([]),
        debilidad: arrStr([]),
        estupidez: arrStr([]),
        asocialidad: arrStr([])
      }),
      extras: arrStr([]),
      descripcion: str("")
    };
  }
}

export const MODELOS_ACTOR = {
  pejota: ModeloPejota,
  penejota: ModeloPenejota,
  comando: ModeloComando,
  vehiculo: ModeloVehiculo
};

export const MODELOS_ITEM = {
  arma: ModeloArma,
  explosivo: ModeloExplosivo,
  armadura: ModeloArmadura,
  equipo: ModeloEquipo,
  municion: ModeloMunicion,
  droga: ModeloDroga,
  flipada: ModeloFlipada,
  tara: ModeloTara,
  concepto: ModeloConcepto
};
