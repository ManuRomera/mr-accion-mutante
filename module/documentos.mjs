/**
 * Clases de documento para MR- Acción Mutante:
 * - ActorAM: métodos de ayuda para aplicar daño, convalidar por tara, descansar, gastar/ganar puteo, recargar e involucionar.
 * - ItemAM: cálculo de precio por Calidad y degradación/reparación.
 * - CombatAM: Iniciativa 1d10 donde EL VALOR MÁS BAJO ACTÚA PRIMERO (pág. 65), desempates por Penejota y menor % de Torpeza,
 *   soporte automático para «Canario chivato» / «Premonición» / «Implante Acelerón» y acción «Putear la cola».
 */
import { aplicarDanoPejota, convalidarDanoPorTara, aplicarReposo, aplicarInvolucion, calcularPrecioPorCalidad } from "./reglas.mjs";

export class ActorAM extends Actor {
  /** ¿Tiene este pejota una flipada de anticipación («Canario chivato», «Premonición», «Implante Acelerón»)? */
  get tieneAnticipacionIniciativa() {
    if (this.type !== "pejota") return false;
    const todas = Object.values(this.system.flipadas ?? {}).flat().map(s => String(s).toLowerCase());
    return todas.some(f => f.includes("canario chivato") || f.includes("premonición") || f.includes("premonicion") || f.includes("acelerón") || f.includes("aceleron"));
  }

  /** Aplica daño a un Pejota, Penejota o Vehículo y devuelve el resultado detallado. */
  async recibirDano(danoBruto, { ignorarProteccion = false } = {}) {
    const bruto = Math.max(0, Math.floor(Number(danoBruto) || 0));
    if (this.type === "pejota") {
      const prot = ignorarProteccion ? 0 : (this.system.proteccionEfectiva ?? this.system.proteccion?.actual ?? 0);
      const res = aplicarDanoPejota(this.system.salud, bruto, prot);
      await this.update({
        "system.salud.leve.actual": res.salud.leve.actual,
        "system.salud.grave.actual": res.salud.grave.actual,
        "system.salud.critico.actual": res.salud.critico.actual,
        "system.salud.estabilizado": res.salud.estabilizado
      });
      return res;
    }
    if (this.type === "penejota") {
      const prot = ignorarProteccion ? 0 : (this.system.proteccion ?? 0);
      const neto = Math.max(0, bruto - prot);
      const nuevasMarcadas = Math.min(this.system.salud.max, (this.system.salud.marcadas ?? 0) + neto);
      await this.update({ "system.salud.marcadas": nuevasMarcadas });
      return { danoBruto: bruto, proteccionAplicada: Math.min(bruto, prot), danoNeto: neto, marcadas: nuevasMarcadas, max: this.system.salud.max };
    }
    if (this.type === "vehiculo") {
      const nuevasMarcadas = Math.min(this.system.salud.max, (this.system.salud.marcadas ?? 0) + bruto);
      await this.update({ "system.salud.marcadas": nuevasMarcadas });
      return { danoBruto: bruto, proteccionAplicada: 0, danoNeto: bruto, marcadas: nuevasMarcadas, max: this.system.salud.max };
    }
    return null;
  }

  /** Convalida el daño de un ataque apuntando una tara temporal (o convirtiendo 1 en permanente si ya tiene 3). */
  async convalidarDano(nombreTara = "Magullado", indiceConvertir = 0) {
    if (this.type !== "pejota") return null;
    const res = convalidarDanoPorTara({
      tarasTemporales: this.system.tarasTemporales,
      tarasPermanentes: this.system.tarasPermanentes,
      nuevaTaraNombre: nombreTara,
      indiceConvertirAPermanente: indiceConvertir
    });
    if (res.ok) {
      await this.update({
        "system.tarasTemporales": res.tarasTemporales,
        "system.tarasPermanentes": res.tarasPermanentes
      });
    }
    return res;
  }

  /** Ejecuta un descanso breve o reposo por horas. */
  async descansar({ tipo = "breve", horas = 1, conAtencionMedica = false } = {}) {
    if (this.type !== "pejota") return null;
    const res = aplicarReposo({
      salud: this.system.salud,
      tarasTemporales: this.system.tarasTemporales,
      tipo,
      horas,
      conAtencionMedica
    });
    await this.update({
      "system.salud.leve.actual": res.salud.leve.actual,
      "system.salud.grave.actual": res.salud.grave.actual,
      "system.salud.critico.actual": res.salud.critico.actual,
      "system.salud.estabilizado": res.salud.estabilizado,
      "system.tarasTemporales": res.tarasTemporales
    });
    return res;
  }

  /** Degrada en 1 punto la Protección de la armadura tras un Desastre al defenderse. */
  async degradarProteccion() {
    if (this.type === "pejota") {
      const armaduraEq = this.items.find(i => i.type === "armadura" && i.system.equipada && i.system.proteccion > 0);
      if (armaduraEq) {
        const nueva = Math.max(0, armaduraEq.system.proteccion - 1);
        await armaduraEq.update({ "system.proteccion": nueva });
        return { nombre: armaduraEq.name, proteccionRestante: nueva };
      }
      if (this.system.proteccion.actual > 0) {
        const nueva = Math.max(0, this.system.proteccion.actual - 1);
        await this.update({ "system.proteccion.actual": nueva });
        return { nombre: "Protección personal", proteccionRestante: nueva };
      }
    }
    return null;
  }

  /** Aplica la involución cuando las 4 casillas de «Cero a la izquierda» están marcadas. */
  async involucionar(ineptitudElegida = "torpeza") {
    if (this.type !== "pejota") return { ok: false };
    const res = aplicarInvolucion({
      ineptitudes: this.system.ineptitudes,
      marcasInvolucion: this.system.marcasInvolucion,
      ineptitudElegida
    });
    if (res.ok) {
      await this.update({
        [`system.ineptitudes.${ineptitudElegida}`]: res.valorNuevo,
        "system.marcasInvolucion": res.marcasInvolucion
      });
    }
    return res;
  }
}

export class ItemAM extends Item {
  get precioEfectivo() {
    return calcularPrecioPorCalidad(this.system.precio ?? 0, this.system.calidad ?? 2);
  }

  async degradarCalidad() {
    const actual = Number(this.system.calidad) || 2;
    const nueva = Math.max(0, actual - 1);
    await this.update({ "system.calidad": Math.max(1, nueva) });
    return { calidadAnterior: actual, calidadNueva: nueva, roto: nueva === 0 };
  }
}

export class CombatAM extends Combat {
  /**
   * En Acción Mutante (pág. 65):
   * - Quien inicia las hostilidades actúa el primero (valor 0).
   * - Los Pejotas tiran 1d10 (si tienen «Canario chivato», restan 2 para ir antes, mínimo 1).
   * - Los Penejotas no tiran: entran con su valor de PF (o PM en conflicto social).
   * - ¡EL VALOR MÁS BAJO ACTÚA PRIMERO!
   * - En caso de empate: Penejota actúa antes que Pejota; entre Pejotas, actúa antes el de MENOR % de Torpeza.
   */
  _sortCombatants(a, b) {
    const ia = Number.isFinite(a.initiative) ? a.initiative : 99;
    const ib = Number.isFinite(b.initiative) ? b.initiative : 99;
    if (ia !== ib) return ia - ib;
    const aPnj = a.actor?.type === "penejota";
    const bPnj = b.actor?.type === "penejota";
    if (aPnj !== bPnj) return aPnj ? -1 : 1;
    const torA = a.actor?.system?.ineptitudes?.torpeza ?? 50;
    const torB = b.actor?.system?.ineptitudes?.torpeza ?? 50;
    if (torA !== torB) return torA - torB;
    return a.id.localeCompare(b.id);
  }

  async rollInitiative(ids, options = {}) {
    ids = typeof ids === "string" ? [ids] : ids;
    const updates = [];
    const messages = [];

    for (const id of ids) {
      const combatant = this.combatants.get(id);
      if (!combatant?.isOwner) continue;
      const actor = combatant.actor;

      if (actor?.type === "penejota") {
        // Los Penejotas usan directamente su Precariedad Física (PF) sin tirar
        const pf = Number(actor.system?.pf) || 6;
        updates.push({ _id: id, initiative: pf });
      } else {
        const bono = actor?.tieneAnticipacionIniciativa ? -2 : 0;
        const formula = bono ? `max(1, 1d10 ${bono})` : "1d10";
        const roll = await new Roll(formula).evaluate();
        updates.push({ _id: id, initiative: roll.total });
        const chatData = await roll.toMessage({
          speaker: ChatMessage.getSpeaker({ actor, token: combatant.token }),
          flavor: `<b>Iniciativa Ranciapocalíptica</b> · El valor más bajo va primero${bono ? " <i>(Anticipación −2)</i>" : ""}`
        }, { create: false });
        messages.push(chatData);
      }
    }

    if (updates.length) await this.updateEmbeddedDocuments("Combatant", updates);
    if (messages.length) await ChatMessage.implementation.create(messages);
    return this;
  }

  /**
   * «Putear la cola» (pág. 65): Gasta 1 punto de Puteo para intercambiar puesto en la cola de iniciativa
   * con otro combatiente.
   */
  async putearLaCola(combatantIdA, combatantIdB) {
    const a = this.combatants.get(combatantIdA);
    const b = this.combatants.get(combatantIdB);
    if (!a || !b) return false;
    const initA = a.initiative ?? 5;
    const initB = b.initiative ?? 5;
    await this.updateEmbeddedDocuments("Combatant", [
      { _id: a.id, initiative: initB },
      { _id: b.id, initiative: initA }
    ]);
    return true;
  }
}
