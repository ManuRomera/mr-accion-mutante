/**
 * Hoja de pejota, calcada de la hoja de personaje del manual: trasfondo con casillas de uso, cuatro filas de ineptitud
 * (con su flipada y sus taras), Salud en tres franjas, taras temporales, puteo, inventario y trasfondo narrativo.
 */
import { DialogV2, enriquecer } from "../compat.mjs";
import { RUTA } from "../mesa.mjs";
import { HojaAM, casillas } from "./base.mjs";
import { INEPTITUDES, ORDEN_INEPTITUDES } from "../datos.mjs";
import { dialogoChequeo } from "../chat.mjs";

const UBICACIONES = { encima: "Encima", macuto: "Macuto", base: "En la base" };
const SIGUIENTE = { encima: "macuto", macuto: "base", base: "encima" };
const GRUPOS = [
  { tipos: ["arma"], nombre: "Arsenal", icono: "fa-solid fa-gun" },
  { tipos: ["explosivo", "municion"], nombre: "Explosivos y munición", icono: "fa-solid fa-bomb" },
  { tipos: ["armadura"], nombre: "Protecciones", icono: "fa-solid fa-shield-halved" },
  { tipos: ["equipo", "droga"], nombre: "Útiles, herramientas y drogas", icono: "fa-solid fa-toolbox" }
];
const TRASFONDO = [
  ["concepto", "Concepto", "Guerrillero de la Causa, chapuzas…"], ["lugarNacimiento", "Lugar de nacimiento", "¿De qué agujero viene?"],
  ["residencia", "Residencia", "¿Dónde vive ahora?"], ["quieresCargarte", "Quieres cargarte a…", "Un opresor, una empresa…"],
  ["jugariasPellejo", "Te jugarías el pellejo por…", "Alguien o algo"]
];

export class HojaPejota extends HojaAM {
  static DEFAULT_OPTIONS = {
    classes: ["am-hoja-pejota"],
    position: { width: 900, height: 860 },
    window: { icon: "fa-solid fa-star" },
    actions: {
      tirar: HojaPejota.#tirar, puteo: HojaPejota.#puteo, salud: HojaPejota.#salud, danar: HojaPejota.#danar,
      descansar: HojaPejota.#descansar, temporalAPermanente: HojaPejota.#temporalAPermanente, involucionar: HojaPejota.#involucionar,
      calidad: HojaPejota.#calidad, ubicacion: HojaPejota.#ubicacion, atacar: HojaPejota.#atacar, recargar: HojaPejota.#recargar,
      usarItem: HojaPejota.#usarItem
    }
  };

  static PARTS = { hoja: { template: `${RUTA}/templates/hojas/pejota.hbs`, scrollable: [".am-cuerpo"] } };
  tabGroups = { principal: "ficha" };

  async _prepareContext(options) {
    const ctx = await super._prepareContext(options);
    const s = this.document.system;
    const tab = this.tabGroups.principal ?? "ficha";
    const inv = s.inventario;
    const ineps = ORDEN_INEPTITUDES.map(k => ({
      clave: k, ...INEPTITUDES[k], valor: s.ineptitudes[k], marca: s.marcasInvolucion[k], flipadas: s.flipadas[k], taras: s.taras[k],
      aviso: k === "torpeza" && inv.penalizacionTorpeza ? `Carga: ${inv.penalizacionTorpeza} a la P` : ""
    }));
    const total = ORDEN_INEPTITUDES.reduce((n, k) => n + s.ineptitudes[k], 0);
    const est = s.saludTotal;
    const tramos = [
      { clave: "leve", nombre: "Leve", ...est.leve, nota: "" },
      { clave: "grave", nombre: "Grave", ...est.grave, nota: "" },
      { clave: "critico", nombre: "Crítico", ...est.critico, nota: "–2 a la P" }
    ].map(t => ({ ...t, casillas: casillas(t.max, t.actual) }));
    const temporales = [0, 1, 2].map(i => ({ n: i + 1, indice: i, texto: s.tarasTemporales[i] ?? "" }));
    const barras = (usados, max) => Array.from({ length: Math.max(max, usados) }, (_, i) => ({ clase: i >= max ? "am-exceso" : i < usados ? "am-lleno" : "" }));
    const medidores = [
      { nombre: "Encima", usados: inv.encimaUsados, max: 8, barras: barras(inv.encimaUsados, 8) },
      { nombre: "Macuto", usados: inv.macutoUsados + inv.sobrecargaHuecos, max: 15, barras: barras(inv.macutoUsados + inv.sobrecargaHuecos, 15),
        nota: inv.tieneMacuto ? `${inv.penalizacionTorpeza} a la P en Torpeza` : "" }
    ];
    const items = this.document.items.contents.sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0));
    const grupos = GRUPOS.map(g => ({ ...g, items: items.filter(i => g.tipos.includes(i.type)).map(i => this.#datosItem(i)) }));
    const textos = [];
    for (const [clave, nombre, icono] of [["aspecto", "Aspecto", "fa-solid fa-eye"], ["personalidad", "Personalidad", "fa-solid fa-face-grin-tongue-wink"],
      ["biografia", "Trasfondo", "fa-solid fa-book-skull"], ["notas", "Notas", "fa-solid fa-pen"]]) {
      textos.push({ clave, nombre, icono, valor: s[clave], enriquecido: await enriquecer(s[clave], this.document) });
    }
    return Object.assign(ctx, {
      tab, ineps, totalInep: total, repartoOk: total === 200, tramos, salud: est, temporales, medidores, grupos, textos,
      trasfondo: TRASFONDO.map(([clave, etiqueta, ayuda]) => ({ clave, etiqueta, ayuda, valor: s[clave], usado: s.trasfondoUsado[clave] })),
      pestanas: [["ficha", "Ficha", "fa-solid fa-star"], ["equipo", "Inventario", "fa-solid fa-suitcase"], ["historia", "Trasfondo", "fa-solid fa-book-skull"]]
        .map(([id, nombre, icono]) => ({ id, nombre, icono, activa: id === tab }))
    });
  }

  #datosItem(i) {
    const s = i.system;
    const datos = [];
    if (i.type === "arma") {
      datos.push({ etq: "Daño", valor: s.cuerpo ? `+${s.danoParcial}/+${s.danoTotal}` : `${s.danoParcial}/${s.danoTotal}` });
      if (s.recarga) datos.push({ etq: "Recarga", valor: `${s.recargaActual}/${s.recarga}` });
    }
    if (i.type === "explosivo" && s.estabilidad) datos.push({ etq: "Estabilidad", valor: s.estabilidad }, { etq: "Daño", valor: `${s.danoParcial}/${s.danoTotal}` });
    if (i.type === "armadura") datos.push({ etq: "Protección", valor: `${s.proteccion}/${s.proteccionMax}` });
    if (i.type === "municion") datos.push({ etq: "Cargas", valor: `${s.usos}/${s.usosMax}` });
    if (i.type === "droga") datos.push({ etq: "", valor: s.efecto });
    if (i.type === "equipo" && s.bonusP) datos.push({ etq: "Ayuda", valor: `+${s.bonusP} a la P` });
    if (s.inventario) datos.push({ etq: "Espacios", valor: s.inventario });
    return {
      id: i.id, name: i.name, img: i.img, datos, tara: s.tara || (s.calidad?.max && s.calidad.valor === 1 ? "Maltrecho" : s.calidad?.max && !s.calidad.valor ? "Roto" : ""),
      calidad: s.calidad?.max ? Array.from({ length: s.calidad.max }, (_, n) => ({ n: n + 1, lleno: n < s.calidad.valor })) : null,
      ubicacion: s.inventario ? UBICACIONES[s.ubicacion] ?? "Encima" : "",
      atacar: i.type === "arma", recargar: i.type === "arma" && s.recarga > 0 && s.recargaActual < s.recarga, usar: i.type === "droga"
    };
  }

  /** Soltar un concepto rellena el concepto y, si la ficha está vacía, la pasta inicial y la cita. */
  async _soltarConcepto(item) {
    const cambios = { "system.concepto": item.name };
    if (!this.document.system.pasta) cambios["system.pasta"] = item.system.pasta;
    if (!this.document.system.cita && item.system.cita) cambios["system.cita"] = item.system.cita;
    return this.document.update(cambios);
  }

  static #tirar(event, boton) { dialogoChequeo(this.document, { ineptitud: boton.dataset.ineptitud }); }

  static #puteo(event, boton) { this.document.ajustarPuteo(Number(boton.dataset.delta)); }

  /** Clic en una casilla: si es la última marcada del tramo se desmarca; si no, se marca hasta ella. */
  static #salud(event, boton) {
    const tramo = boton.dataset.tramo, n = Number(boton.dataset.n);
    const actual = this.document.system.salud[tramo].actual;
    this.document.update({ [`system.salud.${tramo}.actual`]: actual === n ? n - 1 : n });
  }

  static async #danar() {
    const r = await DialogV2.prompt({
      window: { title: "Recibir daño", icon: "fa-solid fa-burst" },
      content: `<div class="mr-accion-mutante am-dialogo-cuerpo"><label class="am-campos"><span class="am-etiqueta">Puntos de daño (antes de la Protección ${this.document.system.proteccion})</span>
        <input type="number" name="dano" class="am-numero" value="2" min="0" max="30" autofocus></label>
        <label class="am-inep-marca"><input type="checkbox" class="am-casilla" name="ignorar"> Ignorar la Protección</label></div>`,
      ok: { label: "Aplicar", icon: "fa-solid fa-check", callback: (_e, b) => ({ dano: Number(b.form.dano.value) || 0, ignorar: b.form.ignorar.checked }) },
      rejectClose: false
    });
    if (r?.dano) await this.document.recibirDanoConEleccion(r.dano, { ignorarProteccion: r.ignorar });
  }

  static async #descansar() {
    const s = this.document.system;
    const r = await DialogV2.wait({
      window: { title: "Descansar", icon: "fa-solid fa-bed" },
      content: `<div class="mr-accion-mutante am-dialogo-cuerpo">
        <p class="am-ayuda-movida">El daño leve se quita con un rato de calma. Cada hora de reposo quita una casilla grave o una tara temporal (con atención médica, el doble de rápido). El daño crítico solo se cura con atención médica.</p>
        <label class="am-campos"><span class="am-etiqueta">Horas de reposo</span><input type="number" name="horas" class="am-numero" value="${Math.max(1, s.salud.grave.actual + s.tarasTemporales.length)}" min="1" max="48"></label>
        <label class="am-inep-marca"><input type="checkbox" class="am-casilla" name="medico"> Con atención médica o terapéutica</label></div>`,
      buttons: [
        { action: "breve", label: "Respiro (unos minutos)", icon: "fa-solid fa-mug-hot", callback: () => ({ tipo: "breve" }) },
        { action: "horas", label: "Reposo por horas", icon: "fa-solid fa-bed", default: true,
          callback: (_e, b) => ({ tipo: "horas", horas: Number(b.form.horas.value) || 1, conAtencionMedica: b.form.medico.checked }) }
      ],
      rejectClose: false
    });
    if (!r) return;
    const res = await this.document.descansar(r);
    ui.notifications.info(res?.resumen ?? "Descanso aplicado.");
  }

  static async #temporalAPermanente(event, boton) { await this.document.temporalAPermanente(Number(boton.dataset.indice)); }

  static async #involucionar() {
    const s = this.document.system;
    const opciones = ORDEN_INEPTITUDES.filter(k => s.ineptitudes[k] < 90)
      .map(k => `<option value="${k}">${INEPTITUDES[k].nombre} (${s.ineptitudes[k]} % → ${s.ineptitudes[k] + 5} %)</option>`).join("");
    const r = await DialogV2.prompt({
      window: { title: "Involución del pejota", icon: "fa-solid fa-radiation" },
      content: `<div class="mr-accion-mutante am-dialogo-cuerpo">
        <p><b>La mala:</b> una ineptitud sube 5 puntos (no puede ser una que ya esté en el 90 % o más).</p>
        <label class="am-campos"><select name="inep" class="am-select">${opciones}</select></label>
        <p><b>La buena:</b> elige una y anótala en la ficha: una flipada nueva, cambiar una flipada por otra equivalente o quitar una tara permanente (si tienes dos o más).</p></div>`,
      ok: { label: "Involucionar", icon: "fa-solid fa-radiation", callback: (_e, b) => b.form.inep.value },
      rejectClose: false
    });
    if (r) await this.document.involucionar(r);
  }

  static #calidad(event, boton) {
    const item = this.document.items.get(boton.closest("[data-item-id]").dataset.itemId);
    const n = Number(boton.dataset.n);
    item?.update({ "system.calidad.valor": item.system.calidad.valor === n ? n - 1 : n });
  }

  static #ubicacion(event, boton) {
    const item = this.document.items.get(boton.closest("[data-item-id]").dataset.itemId);
    item?.update({ "system.ubicacion": SIGUIENTE[item.system.ubicacion] ?? "encima" });
  }

  static #atacar(event, boton) {
    const item = this.document.items.get(boton.closest("[data-item-id]").dataset.itemId);
    dialogoChequeo(this.document, { movida: "atacar", ineptitud: item?.system.cuerpo ? "debilidad" : "torpeza", armaId: item?.id });
  }

  static async #recargar(event, boton) {
    const item = this.document.items.get(boton.closest("[data-item-id]").dataset.itemId);
    if (!item) return;
    const caja = this.document.items.find(i => i.type === "municion" && i.system.usos > 0);
    if (caja) await caja.update({ "system.usos": caja.system.usos - 1 });
    await item.update({ "system.recargaActual": item.system.recarga });
    ui.notifications.info(caja ? `${item.name} recargada.` : `${item.name} recargada. No llevas munición apuntada: el dejota decide si tienes de dónde sacarla.`);
  }

  static async #usarItem(event, boton) {
    const item = this.document.items.get(boton.closest("[data-item-id]").dataset.itemId);
    if (item?.type === "droga") await this.document.usarDroga(item);
  }
}
