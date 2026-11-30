/** Hoja de comando, como la del manual: funciones, saludo, bases ideológicas, gentuza, objetivos, inventario y pasta común. */
import { RUTA } from "../mesa.mjs";
import { HojaAM } from "./base.mjs";

const LISTAS = [
  ["bases", "Bases ideológicas", "fa-solid fa-flag", "Del Panfleto Mutante o vuestra propia causa"],
  ["gentuza", "Gentuza conocida", "fa-solid fa-address-book", "Contactos, opresores, gente relevante"],
  ["objetivos", "Acciones y objetivos", "fa-solid fa-bullseye", "Siempre uno o dos apuntados"]
];

export class HojaComando extends HojaAM {
  static DEFAULT_OPTIONS = {
    classes: ["am-hoja-comando"],
    position: { width: 820, height: 760 },
    window: { icon: "fa-solid fa-people-group" },
    actions: { anadirFuncion: HojaComando.#anadirFuncion, quitarFuncion: HojaComando.#quitarFuncion, quitarRasgo: HojaComando.#quitarRasgo }
  };
  static PARTS = { hoja: { template: `${RUTA}/templates/hojas/comando.hbs`, scrollable: [".am-cuerpo"] } };

  async _prepareContext(options) {
    const ctx = await super._prepareContext(options);
    const s = this.document.system;
    const funciones = s.funciones.map(f => {
      const a = f.actorUuid ? fromUuidSync(f.actorUuid) ?? game.actors.getName(f.nombre) : game.actors.getName(f.nombre);
      return { ...f, img: a?.img ?? "", actorUuid: a?.uuid ?? f.actorUuid };
    });
    return Object.assign(ctx, { funciones, listas: LISTAS.map(([clave, nombre, icono, ayuda]) => ({ clave, nombre, icono, ayuda, items: s[clave] })) });
  }

  async _onRender(context, options) {
    await super._onRender(context, options);
    for (const input of this.element.querySelectorAll("input[data-nuevo-rasgo]")) {
      input.addEventListener("change", ev => ev.stopPropagation());
      input.addEventListener("keydown", ev => {
        if (ev.key !== "Enter" || !input.value.trim()) return;
        ev.preventDefault();
        const k = input.dataset.nuevoRasgo;
        this.document.update({ [`system.${k}`]: [...this.document.system[k], { texto: input.value.trim(), usado: false }] });
      });
    }
  }

  async _onDropActor(event, actor) {
    if (actor.type !== "pejota") return null;
    if (this.document.system.funciones.some(f => f.actorUuid === actor.uuid)) return null;
    return this.document.update({ "system.funciones": [...this.document.system.funciones, { nombre: actor.name, funcion: "", actorUuid: actor.uuid }] });
  }

  static #anadirFuncion() { this.document.update({ "system.funciones": [...this.document.system.funciones, { nombre: "", funcion: "", actorUuid: "" }] }); }
  static #quitarFuncion(event, boton) {
    const l = [...this.document.system.funciones]; l.splice(Number(boton.dataset.indice), 1);
    this.document.update({ "system.funciones": l });
  }
  static #quitarRasgo(event, boton) {
    const k = boton.dataset.lista, l = [...this.document.system[k]]; l.splice(Number(boton.dataset.indice), 1);
    this.document.update({ [`system.${k}`]: l });
  }
}
