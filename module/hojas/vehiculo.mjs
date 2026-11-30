/** Hoja de vehículo o nave: Precariedad (la P al volante), leñazo, Estructura, flipadas y taras. */
import { RUTA } from "../mesa.mjs";
import { HojaAM, casillas } from "./base.mjs";
import { dialogoChequeo } from "../chat.mjs";
import { infoAmenaza } from "../reglas.mjs";

export class HojaVehiculo extends HojaAM {
  static DEFAULT_OPTIONS = {
    classes: ["am-hoja-vehiculo"],
    position: { width: 720, height: 680 },
    window: { icon: "fa-solid fa-car-side" },
    actions: { estructura: HojaVehiculo.#estructura, conducir: HojaVehiculo.#conducir }
  };
  static PARTS = { hoja: { template: `${RUTA}/templates/hojas/vehiculo.hbs`, scrollable: [".am-cuerpo"] } };

  async _prepareContext(options) {
    const ctx = await super._prepareContext(options);
    const s = this.document.system;
    return Object.assign(ctx, {
      grado: `Amenaza ${infoAmenaza(s.precariedad).grado.toLowerCase()}`,
      muchas: s.estructura.max > 40,
      estructura: casillas(s.estructura.max, s.estructura.marcadas)
    });
  }

  static #estructura(event, boton) {
    const n = Number(boton.dataset.n), m = this.document.system.estructura.marcadas;
    this.document.update({ "system.estructura.marcadas": m === n ? n - 1 : n });
  }

  static #conducir() {
    const pj = game.user.character ?? game.actors.find(a => a.type === "pejota" && a.isOwner);
    dialogoChequeo(pj, { movida: this.document.system.espacial ? "conduccion-de-riesgo-con-naves-espaciale" : "conduccion-de-riesgo-con-vehiculos-terre",
      ineptitud: "torpeza", p: this.document.system.precariedad });
  }
}
