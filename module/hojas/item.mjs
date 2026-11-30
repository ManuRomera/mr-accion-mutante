/** Hoja de objeto: un formulario por tipo con los datos de las tablas del libro. */
import { ItemSheetV2, HandlebarsApplicationMixin, enriquecer } from "../compat.mjs";
import { ConMemoria } from "../memoria.mjs";
import { RUTA } from "../mesa.mjs";
import { INEPTITUDES } from "../datos.mjs";

const TIPOS = { arma: "Arma", explosivo: "Explosivo", armadura: "Armadura y protección", equipo: "Útil o herramienta", municion: "Munición",
  droga: "Droga o estimulante", flipada: "Flipada (idea)", tara: "Tara (idea)", concepto: "Concepto" };
const UBIC = { encima: "Encima", macuto: "Macuto", base: "En la base" };
const INEPS = Object.fromEntries(Object.values(INEPTITUDES).map(i => [i.clave, i.nombre]));

function campos(item) {
  const s = item.system;
  const c = (nombre, etq, extra = {}) => ({ nombre: `system.${nombre}`, etq, valor: foundry.utils.getProperty(s, nombre), min: 0, ...extra });
  const comunes = [c("pasta", "Pasta (ecus)"), c("inventario", "Espacios de inventario"), c("calidad.valor", "Calidad"), c("calidad.max", "Calidad máxima"),
    c("ubicacion", "Dónde va", { opciones: UBIC }), c("tara", "Tara del objeto", { texto: true })];
  switch (item.type) {
    case "arma": return [c("danoParcial", "Daño parcial"), c("danoTotal", "Daño total"), c("cuerpo", "Cuerpo a cuerpo (+1 de base)", { bool: true }),
      c("recarga", "Recarga (turnos)"), c("recargaActual", "Disparos que le quedan"), ...comunes, c("nota", "Nota", { texto: true })];
    case "explosivo": return [c("estabilidad", "Estabilidad (su P)"), c("danoParcial", "Daño parcial"), c("danoTotal", "Daño total"), c("casero", "Casero", { bool: true }),
      c("pasta", "Pasta (ecus)"), c("inventario", "Espacios de inventario"), c("ubicacion", "Dónde va", { opciones: UBIC })];
    case "armadura": return [c("proteccion", "Protección"), c("proteccionMax", "Protección de fábrica"), c("equipada", "Puesta", { bool: true }),
      c("tara", "Tara", { texto: true }), c("pasta", "Pasta (ecus)")];
    case "equipo": return [c("bonusP", "Ayuda a la P al usarlo"), ...comunes];
    case "municion": return [c("usos", "Recargas que quedan"), c("usosMax", "Recargas por caja"), c("pasta", "Pasta (ecus)"), c("inventario", "Espacios"), c("ubicacion", "Dónde va", { opciones: UBIC })];
    case "droga": return [c("efecto", "Efecto", { texto: true }), c("secundarios", "Efectos secundarios", { texto: true }), c("modP", "Cambio a la P"), c("cura", "Daño que quita"), c("pasta", "Pasta (ecus)")];
    case "tara": return [c("tipo", "Tipo", { opciones: { permanente: "Permanente", temporal: "Temporal" } }), c("ineptitud", "Ineptitud", { opciones: { "": "—", ...INEPS } })];
    case "flipada": return [c("ineptitud", "Ineptitud", { opciones: INEPS })];
    default: return [];
  }
}

export class HojaItem extends ConMemoria(HandlebarsApplicationMixin(ItemSheetV2)) {
  static DEFAULT_OPTIONS = {
    classes: ["mr-accion-mutante", "am-hoja-item"],
    form: { submitOnChange: true },
    position: { width: 560, height: 600 },
    window: { resizable: true, icon: "fa-solid fa-toolbox" },
    actions: { imagen: HojaItem.#imagen }
  };
  static PARTS = { hoja: { template: `${RUTA}/templates/hojas/item.hbs`, scrollable: [".am-cuerpo"] } };

  async _prepareContext(options) {
    const ctx = await super._prepareContext(options);
    const item = this.document, s = item.system;
    const concepto = item.type === "concepto" ? {
      destacada: s.destacada.map(k => INEPS[k]).join(" o ") || "A elegir",
      motes: s.motes.join(", "),
      taras: s.taras.map(t => `${t.nombre} (${INEPS[t.ineptitud] ?? t.ineptitud})`).join(". "),
      flipadas: s.flipadas.map(t => `${t.nombre} (${INEPS[t.ineptitud] ?? t.ineptitud})`).join(". ")
    } : null;
    return Object.assign(ctx, {
      item, system: s, editable: this.isEditable, tipo: TIPOS[item.type] ?? item.type, campos: campos(item),
      ejemplos: s.ejemplos?.length ? s.ejemplos : null, concepto,
      descripcion: await enriquecer(s.descripcion, item)
    });
  }

  static #imagen() {
    if (!this.isEditable) return;
    new foundry.applications.apps.FilePicker.implementation({ type: "image", current: this.document.img,
      callback: ruta => this.document.update({ img: ruta }) }).browse();
  }
}
