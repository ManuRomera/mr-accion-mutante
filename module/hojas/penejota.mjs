/** Hoja de penejota: PF y PM con su daño, taras que se marcan pagando puteo, flipadas, Salud (o miembros del grupo). */
import { RUTA, ajustarPuteoDejota } from "../mesa.mjs";
import { HojaAM, casillas } from "./base.mjs";
import { dialogoChequeo } from "../chat.mjs";
import { infoAmenaza } from "../reglas.mjs";

export class HojaPenejota extends HojaAM {
  static DEFAULT_OPTIONS = {
    classes: ["am-hoja-penejota"],
    position: { width: 760, height: 720 },
    window: { icon: "fa-solid fa-skull-crossbones" },
    actions: { saludPnj: HojaPenejota.#salud, contra: HojaPenejota.#contra, marcarTara: HojaPenejota.#marcarTara, limpiarTaras: HojaPenejota.#limpiar }
  };
  static PARTS = { hoja: { template: `${RUTA}/templates/hojas/penejota.hbs`, scrollable: [".am-cuerpo"] } };

  async _prepareContext(options) {
    const ctx = await super._prepareContext(options);
    const s = this.document.system;
    const prec = (clave, titulo, corto) => ({ clave, titulo, corto, ...s[clave], grado: `${infoAmenaza(s[clave].valor).penejota.toLowerCase()}` });
    return Object.assign(ctx, {
      precs: [prec("pf", "Precariedad física", "PF"), prec("pm", "Precariedad mental", "PM")],
      salud: casillas(s.salud.max, s.salud.marcadas),
      mitad: s.grupo && s.salud.marcadas > s.salud.max / 2
    });
  }

  static #salud(event, boton) {
    const n = Number(boton.dataset.n), m = this.document.system.salud.marcadas;
    this.document.update({ "system.salud.marcadas": m === n ? n - 1 : n });
  }

  /** Abre el chequeo de un pejota con este penejota como objetivo. */
  static #contra(event, boton) {
    const pj = game.user.character ?? canvas.tokens?.controlled.find(t => t.actor?.type === "pejota")?.actor
      ?? game.actors.find(a => a.type === "pejota" && a.isOwner && !a.isToken);
    const tok = this.document.getActiveTokens()[0];
    if (tok) tok.setTarget(true, { releaseOthers: true });
    const prec = boton.dataset.prec;
    dialogoChequeo(pj, { p: this.document.system[prec].valor, ineptitud: prec === "pm" ? "asocialidad" : "debilidad" });
  }

  /** Un jugador marca una tara del penejota: paga 1 de puteo (pasa al dejota) y la P sube hasta su próxima acción. */
  static async #marcarTara() {
    const s = this.document.system;
    if (!game.user.isGM) {
      const pj = game.user.character;
      if (!pj || pj.system.puteo.value < 1) return ui.notifications.warn("Necesitas un punto de puteo en tu pejota.");
      await pj.ajustarPuteo(-1);
    }
    await ajustarPuteoDejota(1);
    await this.document.update({ "system.tarasMarcadas": s.tarasMarcadas + 1 });
  }

  static #limpiar() { this.document.update({ "system.tarasMarcadas": 0 }); }
}
