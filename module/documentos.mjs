/**
 * Documentos de MR- Acción Mutante.
 * ActorAM: daño (con Protección y la opción del libro de convalidarlo con una tara temporal), taras, puteo, descanso,
 *          involución y drogas. ItemAM: Calidad. CombatAM: la cola de iniciativa del libro.
 */
import { DialogV2, aplicarModo, esc } from "./compat.mjs";
import { aplicarDanoPejota, convalidarDanoPorTara, aplicarReposo, aplicarInvolucion } from "./reglas.mjs";
import { TARAS_TEMPORALES } from "./datos.mjs";

const INEPS = ["torpeza", "debilidad", "estupidez", "asocialidad"];

/** Mensaje corto en el chat con la piel del sistema. */
export function avisoChat(actor, titulo, texto, icono = "fa-solid fa-star") {
  return ChatMessage.create(aplicarModo({
    speaker: ChatMessage.getSpeaker({ actor }),
    content: `<div class="am-tarjeta am-tarjeta-simple"><div class="am-t-cab"><img src="${actor?.img ?? ""}" alt=""><div><div class="am-t-movida"><i class="${icono}" inert></i> ${esc(titulo)}</div></div></div><p class="am-t-texto">${texto}</p></div>`
  }));
}

export class ActorAM extends Actor {
  get esPejota() { return this.type === "pejota"; }

  /** Todas las taras (permanentes por ineptitud y temporales) para marcarlas. */
  get todasLasTaras() {
    const s = this.system;
    if (this.type === "pejota") return [...INEPS.flatMap(k => s.taras[k].map(t => ({ nombre: t, tipo: "permanente", ineptitud: k }))),
      ...s.tarasTemporales.map(t => ({ nombre: t, tipo: "temporal" }))];
    if (this.type === "penejota") return [...s.taras.map(t => ({ nombre: t, tipo: "permanente" })), ...s.tarasTemporales.map(t => ({ nombre: t, tipo: "temporal" }))];
    if (this.type === "vehiculo") return s.taras.map(t => ({ nombre: t, tipo: "permanente" }));
    return [];
  }

  async ajustarPuteo(delta) {
    if (this.type !== "pejota") return;
    await this.update({ "system.puteo.value": Math.max(0, this.system.puteo.value + delta) });
  }

  /** Aplica daño sin preguntar. Devuelve el detalle. */
  async recibirDano(danoBruto, { ignorarProteccion = false } = {}) {
    const bruto = Math.max(0, Math.floor(Number(danoBruto) || 0));
    const s = this.system;
    if (this.type === "pejota") {
      const res = aplicarDanoPejota(s.salud, bruto, ignorarProteccion ? 0 : s.proteccion);
      await this.update({
        "system.salud.leve.actual": res.salud.leve.actual, "system.salud.grave.actual": res.salud.grave.actual,
        "system.salud.critico.actual": res.salud.critico.actual, "system.salud.estabilizado": res.salud.estabilizado
      });
      return res;
    }
    const campo = this.type === "vehiculo" ? "estructura" : "salud";
    const prot = this.type === "penejota" && !ignorarProteccion ? s.proteccion : 0;
    const neto = Math.max(0, bruto - prot);
    const max = s[campo].max;
    const marcadas = Math.min(max, s[campo].marcadas + neto);
    await this.update({ [`system.${campo}.marcadas`]: marcadas });
    return { danoBruto: bruto, proteccionAplicada: Math.min(bruto, prot), danoNeto: neto, marcadas, max, golpeBrutal: this.type === "penejota" && neto >= max };
  }

  /** Daño a un pejota con la opción del libro: tacharse casillas o convalidarlo entero con una tara temporal. */
  async recibirDanoConEleccion(dano, opciones = {}) {
    if (this.type !== "pejota" || dano <= 0) return this.recibirDano(dano, opciones);
    const s = this.system;
    const neto = Math.max(0, dano - (opciones.ignorarProteccion ? 0 : s.proteccion));
    if (!neto) { ui.notifications.info(`La Protección de ${this.name} absorbe todo el daño.`); return this.recibirDano(dano, opciones); }
    const lleno = s.tarasTemporales.length >= 3 && s.numTarasPermanentes >= 4;
    const ideas = TARAS_TEMPORALES.map(t => `<option>${esc(t)}</option>`).join("");
    const r = await DialogV2.wait({
      window: { title: `${this.name} recibe ${neto} de daño`, icon: "fa-solid fa-heart-crack" },
      content: `<div class="mr-accion-mutante am-dialogo-cuerpo">
        <p>Puedes tacharte las casillas de Salud o <b>convalidar todo el golpe con una tara temporal</b> (máximo tres; con la cuarta, una pasa a permanente).</p>
        ${lleno ? `<p class="am-estado-aviso">Sin hueco para más taras: solo queda tacharse Salud.</p>` : `
        <label class="am-campos"><span class="am-etiqueta">Tara temporal</span>
          <select name="idea" class="am-select">${ideas}</select>
          <input type="text" name="propia" class="am-linea" placeholder="…o descríbela tú (Costillas molidas, Pedo mayúsculo…)"></label>`}
      </div>`,
      buttons: [
        { action: "salud", label: `Tachar ${neto} de Salud`, icon: "fa-solid fa-heart-crack", default: true },
        ...(lleno ? [] : [{ action: "tara", label: "Convalidar con tara", icon: "fa-solid fa-bandage", callback: (_e, b) => b.form.propia.value.trim() || b.form.idea.value }])
      ],
      rejectClose: false
    });
    if (!r) return null;
    if (r === "salud") return this.recibirDano(dano, opciones);
    return this.convalidarDano(r);
  }

  /** Convalida un golpe entero con una tara temporal; con tres, convierte la más antigua en permanente. */
  async convalidarDano(nombreTara) {
    if (this.type !== "pejota") return null;
    const s = this.system;
    const permanentes = INEPS.flatMap(k => s.taras[k]);
    const res = convalidarDanoPorTara({ tarasTemporales: s.tarasTemporales, tarasPermanentes: permanentes, nuevaTaraNombre: nombreTara });
    if (!res.ok) { ui.notifications.warn(res.mensaje); return res; }
    const cambios = { "system.tarasTemporales": res.tarasTemporales };
    if (res.convertidaAPermanente) {
      const k = await this.#elegirIneptitud(res.convertidaAPermanente);
      cambios[`system.taras.${k}`] = [...s.taras[k], res.convertidaAPermanente];
    }
    await this.update(cambios);
    await avisoChat(this, "Daño convalidado", esc(res.mensaje), "fa-solid fa-bandage");
    return res;
  }

  async #elegirIneptitud(tara) {
    const r = await DialogV2.prompt({
      window: { title: "Nueva tara permanente", icon: "fa-solid fa-biohazard" },
      content: `<div class="mr-accion-mutante am-dialogo-cuerpo"><p>«${esc(tara)}» pasa a ser permanente. ¿Junto a qué ineptitud se apunta? (Las físicas, con Torpeza o Debilidad; las mentales, con Estupidez o Asocialidad.)</p>
        <select name="k" class="am-select">${INEPS.map(k => `<option value="${k}">${k[0].toUpperCase() + k.slice(1)}</option>`).join("")}</select></div>`,
      ok: { label: "Apuntar", callback: (_e, b) => b.form.k.value }, rejectClose: false
    });
    return r ?? "debilidad";
  }

  async temporalAPermanente(indice) {
    const s = this.system;
    const tara = s.tarasTemporales[indice];
    if (!tara) return;
    if (s.numTarasPermanentes >= 4) return ui.notifications.warn("Un pejota no puede tener más de cuatro taras permanentes.");
    const k = await this.#elegirIneptitud(tara);
    const temp = [...s.tarasTemporales]; temp.splice(indice, 1);
    await this.update({ "system.tarasTemporales": temp, [`system.taras.${k}`]: [...s.taras[k], tara] });
  }

  async descansar({ tipo = "breve", horas = 1, conAtencionMedica = false } = {}) {
    if (this.type !== "pejota") return null;
    const res = aplicarReposo({ salud: this.system.salud, tarasTemporales: this.system.tarasTemporales, tipo, horas, conAtencionMedica });
    await this.update({
      "system.salud.leve.actual": res.salud.leve.actual, "system.salud.grave.actual": res.salud.grave.actual,
      "system.salud.critico.actual": res.salud.critico.actual, "system.salud.estabilizado": res.salud.estabilizado,
      "system.tarasTemporales": res.tarasTemporales
    });
    return res;
  }

  /** Desastre al defenderse (o sin defenderse): la protección equipada pierde un punto para siempre. */
  async degradarProteccion() {
    const arm = this.items.find(i => i.type === "armadura" && i.system.equipada && i.system.proteccion > 0);
    if (!arm) return null;
    const nueva = arm.system.proteccion - 1;
    await arm.update({ "system.proteccion": nueva });
    return { nombre: arm.name, proteccionRestante: nueva };
  }

  async involucionar(ineptitud) {
    const s = this.system;
    const res = aplicarInvolucion({ ineptitudes: s.ineptitudes, marcasInvolucion: s.marcasInvolucion, ineptitudElegida: ineptitud });
    if (!res.ok) return ui.notifications.warn(res.error);
    await this.update({ [`system.ineptitudes.${ineptitud}`]: res.valorNuevo, "system.marcasInvolucion": res.marcasInvolucion });
    await avisoChat(this, "Involución", `${esc(this.name)} involuciona: su ${ineptitud} pasa de ${res.valorAnterior} % a ${res.valorNuevo} %. Ahora elige lo bueno: una flipada nueva, cambiar una flipada o quitar una tara permanente.`, "fa-solid fa-radiation");
    return res;
  }

  /** Drogas del libro: las que curan quitan daño leve primero; todas dejan la tara temporal «Drogado». */
  async usarDroga(item) {
    const s = item.system;
    if (s.cura > 0) {
      const sal = foundry.utils.deepClone(this.system.salud);
      let resto = s.cura;
      for (const k of ["critico", "grave", "leve"]) { const q = Math.min(resto, sal[k].actual); sal[k].actual -= q; resto -= q; }
      await this.update({ "system.salud": sal });
    }
    if (this.system.tarasTemporales.length < 3) await this.update({ "system.tarasTemporales": [...this.system.tarasTemporales, "Drogado"] });
    await avisoChat(this, item.name, `<b>Efecto:</b> ${esc(s.efecto)}<br><b>Efectos secundarios:</b> ${esc(s.secundarios)}`, "fa-solid fa-syringe");
    if (item.parent === this) await item.delete();
  }
}

export class ItemAM extends Item {
  /** Un desastre usándolo le quita un punto de Calidad; a 0 queda roto hasta que se repare. */
  async degradarCalidad() {
    const c = this.system.calidad;
    if (!c?.max) return null;
    const nueva = Math.max(0, c.valor - 1);
    await this.update({ "system.calidad.valor": nueva });
    return { calidadAnterior: c.valor, calidadNueva: nueva, roto: nueva === 0 };
  }
}

/**
 * Cola de iniciativa del libro: el que empieza los mamporros va primero (0); los pejotas tiran 1d10 y se ordenan
 * de menor a mayor; los penejotas no tiran, entran con su P (PF en lo físico, PM en lo mental) y ganan los empates;
 * entre pejotas empatados va antes el de menos Torpeza. Cualquier otra amenaza, al final.
 */
export class CombatAM extends Combat {
  _sortCombatants(a, b) {
    const ia = Number.isFinite(a.initiative) ? a.initiative : 99;
    const ib = Number.isFinite(b.initiative) ? b.initiative : 99;
    if (ia !== ib) return ia - ib;
    const pa = a.actor?.type === "penejota", pb = b.actor?.type === "penejota";
    if (pa !== pb) return pa ? -1 : 1;
    const ta = a.actor?.system?.ineptitudes?.torpeza ?? 50, tb = b.actor?.system?.ineptitudes?.torpeza ?? 50;
    return ta - tb || a.id.localeCompare(b.id);
  }

  async rollInitiative(ids, { mental = false } = {}) {
    ids = typeof ids === "string" ? [ids] : ids;
    const cambios = [], mensajes = [];
    for (const id of ids) {
      const c = this.combatants.get(id);
      if (!c?.isOwner) continue;
      const a = c.actor;
      if (a?.type === "penejota") { cambios.push({ _id: id, initiative: mental ? a.system.pm.valor : a.system.pf.valor }); continue; }
      if (a?.type === "vehiculo" || !a) { cambios.push({ _id: id, initiative: 50 }); continue; }
      const roll = await new Roll("1d10").evaluate();
      cambios.push({ _id: id, initiative: roll.total });
      mensajes.push(await roll.toMessage({ speaker: ChatMessage.getSpeaker({ actor: a, token: c.token }), flavor: "Iniciativa · el más bajo actúa antes" }, { create: false }));
    }
    if (cambios.length) await this.updateEmbeddedDocuments("Combatant", cambios);
    if (mensajes.length) await ChatMessage.implementation.create(mensajes);
    return this;
  }

  /** «¡Has empezado tú, so mierda!»: quien empieza la pelea actúa el primero. */
  async empiezaLaPelea(combatantId) {
    return this.updateEmbeddedDocuments("Combatant", [{ _id: combatantId, initiative: 0 }]);
  }

  /** «Putear la cola»: 1 punto de puteo para cambiar el puesto con cualquiera de la cola. */
  async putearLaCola(idA, idB) {
    const a = this.combatants.get(idA), b = this.combatants.get(idB);
    if (!a || !b) return false;
    await this.updateEmbeddedDocuments("Combatant", [{ _id: a.id, initiative: b.initiative }, { _id: b.id, initiative: a.initiative }]);
    return true;
  }
}
