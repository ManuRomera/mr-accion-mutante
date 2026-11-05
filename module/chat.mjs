/**
 * Tarjetas de chat interactivas, diálogo de chequeos y automatización de Movidas,
 * Flipadas, Puteo, Consecuencias y Convalidación de daño por Tara para MR- Acción Mutante.
 */
import { DialogV2, aplicarModo, alRenderizarMensaje, esc } from "./compat.mjs";
import { ID, obtenerPuteoDejota, ajustarPuteoDejota, emitirSocket } from "./mesa.mjs";
import { INEPTITUDES, ORDEN_INEPTITUDES, MOVIDAS, CATALOGO_TARAS } from "./datos.mjs";
import { calcularPrecariedad, evaluarChequeo, vueltaALaTortilla, aplicarTercerDado, infoAmenaza } from "./reglas.mjs";

/** Construye el HTML de la tarjeta de chat a partir del estado guardado en `flags["mr-accion-mutante"]`. */
export function renderizarTarjetaChequeo(estado) {
  const ev = estado.evaluacion;
  const mov = MOVIDAS.find(m => m.clave === estado.movidaClave) ?? MOVIDAS[0];
  const inepInfo = INEPTITUDES[estado.ineptitud] ?? INEPTITUDES.torpeza;
  const textoMovida = mov.resultados?.[ev.resultado === "aCien" ? "exito" : ev.resultado] ?? "";

  const claseResultado = {
    aCien: "am-res-acien",
    exito: "am-res-exito",
    casi: "am-res-casi",
    ups: "am-res-ups",
    desastre: "am-res-desastre"
  }[ev.resultado] ?? "am-res-desastre";

  const desgloseHtml = (estado.precariedadInfo?.desglose ?? [])
    .map(d => `<span class="am-chip">${esc(d.etiqueta)} <b>${d.valor > 0 ? `+${d.valor}` : d.valor}</b></span>`)
    .join("");

  const historialHtml = (estado.historial ?? [])
    .map(h => `<div class="am-chat-historial-item"><i class="fa-solid fa-dice" inert></i> ${esc(h)}</div>`)
    .join("");

  const botonesManipulacion = `
    <div class="am-chat-bloque am-chat-manipulacion">
      <div class="am-chat-subtitulo"><i class="fa-solid fa-bolt" inert></i> Flipadas y Puteo (Manipular dados)</div>
      <div class="am-chat-botones">
        <button type="button" class="am-btn-chat" data-am-accion="tortilla" data-modo="flipada" data-tooltip="Darle la vuelta a la tortilla: intercambia decenas (${ev.decenas}) y unidades (${ev.unidades})">
          <i class="fa-solid fa-repeat" inert></i> Vuelta a la tortilla (${ev.unidades}${ev.decenas})
        </button>
        <button type="button" class="am-btn-chat" data-am-accion="tercer-dado" data-modo="flipada" data-tooltip="Tirar un tercer d10 y sustituir el dado que más te convenga">
          <i class="fa-solid fa-dice-d10" inert></i> 3.er dado (Flipada)
        </button>
        <button type="button" class="am-btn-chat" data-am-accion="repetir" data-modo="flipada" data-tooltip="Volver a tirar los dos d10 desde cero">
          <i class="fa-solid fa-rotate" inert></i> Repetir 2d10
        </button>
        <button type="button" class="am-btn-chat am-btn-puteo" data-am-accion="putear-tirada" data-tooltip="El Dejota gasta 1 Puteo (que gana el Pejota) para activar una Tara y empeorar la tirada">
          <i class="fa-solid fa-skull" inert></i> Putear tirada (+1 Puteo al PJ)
        </button>
      </div>
    </div>`;

  let botonesResolucion = "";

  if (ev.resultado === "aCien" && !estado.bonoACienAplicado) {
    botonesResolucion += `
      <div class="am-chat-bloque am-chat-acien">
        <div class="am-chat-subtitulo">¡A CIEN! (100 %) · Elige tu ventaja gratuita:</div>
        <div class="am-chat-botones">
          <button type="button" class="am-btn-chat am-btn-exito" data-am-accion="acien-dano">
            <i class="fa-solid fa-explosion" inert></i> +2 al daño en este ataque
          </button>
          <button type="button" class="am-btn-chat am-btn-exito" data-am-accion="acien-3d10">
            <i class="fa-solid fa-dice" inert></i> Tirar 3d10 en el próximo chequeo
          </button>
          ${estado.objetivoUuid ? `<button type="button" class="am-btn-chat am-btn-exito" data-am-accion="acien-tara">
            <i class="fa-solid fa-bullseye" inert></i> Marcar tara gratis en ${esc(estado.objetivoNombre || "objetivo")}
          </button>` : ""}
        </div>
      </div>`;
  }

  if (ev.exigeEleccionCasi && !estado.decisionCasi) {
    botonesResolucion += `
      <div class="am-chat-bloque am-chat-casi">
        <div class="am-chat-subtitulo">Casi éxito · ¿Asumes las consecuencias parciales o te echas atrás?</div>
        <div class="am-chat-botones">
          <button type="button" class="am-btn-chat am-btn-aviso" data-am-accion="casi-asumir">
            <i class="fa-solid fa-fire" inert></i> Asumir (${ev.danoRecibido > 0 ? `Sufrir ${ev.danoRecibido} daño` : "+1 Puteo al Dejota"}) y lograrlo
          </button>
          <button type="button" class="am-btn-chat" data-am-accion="casi-retirarse">
            <i class="fa-solid fa-person-walking-arrow-loop-left" inert></i> Echarse atrás (Sin daño)
          </button>
        </div>
      </div>`;
  } else if (estado.decisionCasi) {
    botonesResolucion += `<div class="am-chat-nota-estado">${estado.decisionCasi === "asumir" ? "✔ Consecuencias parciales asumidas: ¡objetivo logrado!" : "↩ El pejota se echó atrás sin sufrir daño."}</div>`;
  }

  if (ev.otorgaOportunidad && !estado.oportunidadAnotada) {
    botonesResolucion += `
      <div class="am-chat-bloque">
        <div class="am-chat-botones">
          <button type="button" class="am-btn-chat am-btn-exito" data-am-accion="anotar-oportunidad">
            <i class="fa-solid fa-lightbulb" inert></i> Anotar Oportunidad (+2 a P en siguiente acción)
          </button>
          ${estado.movidaClave === "tiempo" ? `<button type="button" class="am-btn-chat am-btn-aviso" data-am-accion="bajar-reloj">
            <i class="fa-solid fa-hourglass-half" inert></i> Bajar reloj de tiempo (−2 P)
          </button>` : ""}
        </div>
      </div>`;
  }

  const mostrarDanoInfligido = ev.danoInfligido > 0 && (ev.resultado !== "casi" || estado.decisionCasi === "asumir") && !estado.danoInfligidoAplicado;
  const mostrarDanoRecibido = ev.danoRecibido > 0 && (ev.resultado !== "casi" || estado.decisionCasi === "asumir") && !estado.danoRecibidoAplicado;

  if (mostrarDanoInfligido || mostrarDanoRecibido || (ev.exigeTaraOCalidad && !estado.desastreResuelto)) {
    botonesResolucion += `<div class="am-chat-bloque am-chat-consecuencias">
      <div class="am-chat-subtitulo"><i class="fa-solid fa-heart-crack" inert></i> Aplicar consecuencias en mesa</div>
      <div class="am-chat-botones">
        ${mostrarDanoInfligido ? `<button type="button" class="am-btn-chat am-btn-exito" data-am-accion="infligir-dano">
          <i class="fa-solid fa-crosshairs" inert></i> Infligir ${ev.danoInfligido} daño${estado.objetivoNombre ? ` a ${esc(estado.objetivoNombre)}` : ""}
        </button>` : ""}
        ${mostrarDanoRecibido ? `<button type="button" class="am-btn-chat am-btn-peligro" data-am-accion="sufrir-dano">
          <i class="fa-solid fa-heart-crack" inert></i> Aplicar ${ev.danoRecibido} daño a Salud
        </button>
        <button type="button" class="am-btn-chat am-btn-aviso" data-am-accion="convalidar-tara" data-tooltip="Convalida todo el daño de este ataque a cambio de apuntarte 1 Tara Temporal (pág. 68)">
          <i class="fa-solid fa-bandage" inert></i> Convalidar ${ev.danoRecibido} daño por Tara temporal
        </button>` : ""}
        ${ev.exigeTaraOCalidad && !estado.desastreResuelto ? `
        <button type="button" class="am-btn-chat am-btn-peligro" data-am-accion="desastre-tara">
          <i class="fa-solid fa-face-dizzy" inert></i> Añadir Tara temporal (Desastre)
        </button>
        <button type="button" class="am-btn-chat am-btn-peligro" data-am-accion="desastre-calidad">
          <i class="fa-solid fa-screwdriver-wrench" inert></i> Bajar Calidad / Protección (−1)
        </button>` : ""}
      </div>
    </div>`;
  }

  return `<div class="mr-accion-mutante am-tarjeta-chat ${claseResultado}">
    <header class="am-chat-cabecera">
      <div class="am-chat-movida">${esc(mov.nombre)}</div>
      <div class="am-chat-sub">${esc(inepInfo.nombre)} (${ev.ineptitudValor} %) · Precariedad efectiva <b>P${ev.precariedadEfectiva}</b> <small>(Base P${ev.precariedadBase}: daño ${ev.danoParcialBase}/${ev.danoTotalBase})</small></div>
    </header>

    <div class="am-chat-dados-grid">
      <div class="am-chat-dado-caja ${ev.bienIneptitud ? "am-ok" : "am-mal"}">
        <span class="am-dado-etiq">DECENAS + UNIDADES</span>
        <div class="am-dados-par">
          <span class="am-d10 am-d10-dec" title="Dado de decenas">${ev.decenas}</span>
          <span class="am-d10 am-d10-uni" title="Dado de unidades">${ev.unidades}</span>
          <span class="am-igual">=</span>
          <strong class="am-porcentaje">${ev.porcentaje} %</strong>
        </div>
        <small>${ev.bienIneptitud ? `Supera ${inepInfo.nombre} (> ${ev.ineptitudValor} %)` : `Falla ${inepInfo.nombre} (≤ ${ev.ineptitudValor} %)`}</small>
      </div>

      <div class="am-chat-dado-caja ${ev.bienAmenaza ? "am-ok" : "am-mal"}">
        <span class="am-dado-etiq">UNIDADES VS AMENAZA</span>
        <div class="am-dados-par">
          <strong class="am-porcentaje">${ev.valorUnidades}</strong>
          <span class="am-igual">vs</span>
          <strong class="am-porcentaje">P${ev.precariedadEfectiva}</strong>
        </div>
        <small>${ev.bienAmenaza ? `Supera amenaza (≤ P${ev.precariedadEfectiva})` : `Sufre amenaza (> P${ev.precariedadEfectiva})`}</small>
      </div>
    </div>

    ${desgloseHtml ? `<div class="am-chat-chips">${desgloseHtml}</div>` : ""}

    <div class="am-chat-resultado-banner ${claseResultado}">
      <span>${esc(ev.etiquetaResultado)}</span>
    </div>

    ${ev.ceroIzquierda ? `<div class="am-chat-alerta-involucion">
      <i class="fa-solid fa-radiation" inert></i> <b>¡CERO A LA IZQUIERDA (${ev.textoPorcentaje})!</b> Se ha marcado la casilla de involución de <b>${esc(inepInfo.nombre)}</b>.
    </div>` : ""}

    <p class="am-chat-texto-movida">${esc(textoMovida)}</p>

    ${historialHtml ? `<div class="am-chat-historial">${historialHtml}</div>` : ""}

    ${botonesResolucion}
    ${botonesManipulacion}
  </div>`;
}

/** Publica un chequeo de Acción Mutante evaluando los 2d10 (o 3d10 si tenía el bono de ¡A cien!). */
export async function ejecutarChequeo({
  actor,
  ineptitud = "torpeza",
  movidaClave = "basica",
  precariedadBase = 6,
  tieneMacuto = false,
  sobrecargaHuecos = 0,
  tieneCritico = false,
  accionesExtra = 0,
  tarasMarcadasPnj = 0,
  defensaTotalPnj = false,
  reintento = false,
  currarselo = false,
  aliados = 0,
  oportunidadUps = false,
  bonificadorExtra = 0,
  esCuerpoACuerpo = false,
  danoArma = 0,
  armaId = "",
  atacantesExtra = 0,
  objetivoUuid = "",
  objetivoNombre = "",
  danoParcialFijo = null,
  danoTotalFijo = null,
  usar3d10 = false
} = {}) {
  const ineptitudValor = Number(actor?.system?.ineptitudes?.[ineptitud]) || 50;
  const precariedadInfo = calcularPrecariedad({
    precariedadBase,
    ineptitud,
    tieneMacuto,
    sobrecargaHuecos,
    tieneCritico,
    accionesExtra,
    tarasMarcadasPnj,
    defensaTotalPnj,
    reintento,
    currarselo,
    aliados,
    oportunidadUps,
    bonificadorExtra
  });

  const roll = await new Roll(usar3d10 ? "3d10" : "2d10").evaluate();
  const resultadosDados = roll.terms[0].results.map(r => r.result % 10);
  let decenas = resultadosDados[0];
  let unidades = resultadosDados[1];
  const historial = [];

  if (usar3d10 && resultadosDados.length === 3) {
    // Prueba las 6 permutaciones posibles de 2 dados entre los 3 lanzados y elige la más favorable
    const [a, b, c] = resultadosDados;
    const pares = [[a, b], [b, a], [a, c], [c, a], [b, c], [c, b]];
    const peso = { aCien: 5, exito: 4, casi: 3, ups: 2, desastre: 1 };
    let mejor = null;
    for (const [d, u] of pares) {
      const cand = evaluarChequeo({
        decenas: d,
        unidades: u,
        ineptitudValor,
        precariedadEfectiva: precariedadInfo.precariedadEfectiva,
        precariedadBase: precariedadInfo.precariedadBase,
        movidaClave,
        esCuerpoACuerpo,
        danoArma,
        atacantesExtra,
        danoParcialFijo,
        danoTotalFijo
      });
      const score = peso[cand.resultado] * 1000 + (cand.ceroIzquierda ? -50 : 0) + cand.porcentaje;
      if (!mejor || score > mejor.score) mejor = { d, u, score };
    }
    decenas = mejor.d;
    unidades = mejor.u;
    historial.push(`Bono ¡A cien! (3d10: ${a}, ${b}, ${c}) → elegidos ${decenas} y ${unidades}`);
  }

  const evaluacion = evaluarChequeo({
    decenas,
    unidades,
    ineptitudValor,
    precariedadEfectiva: precariedadInfo.precariedadEfectiva,
    precariedadBase: precariedadInfo.precariedadBase,
    movidaClave,
    esCuerpoACuerpo,
    danoArma,
    atacantesExtra,
    danoParcialFijo,
    danoTotalFijo
  });

  // Actualizaciones automáticas en el Pejota tras tirar (consumo de Oportunidad Ups, bono 3d10, recarga de arma y marca de Cero a la izquierda)
  if (actor?.type === "pejota" && actor.isOwner) {
    const cambiosActor = {};
    if (oportunidadUps && actor.system.oportunidadUps) cambiosActor["system.oportunidadUps"] = false;
    if (usar3d10 && actor.system.bonoACien3d10) cambiosActor["system.bonoACien3d10"] = false;
    if (evaluacion.ceroIzquierda) cambiosActor[`system.marcasInvolucion.${ineptitud}`] = true;
    if (Object.keys(cambiosActor).length) await actor.update(cambiosActor);

    if (armaId) {
      const arma = actor.items.get(armaId);
      if (arma && arma.system.recarga > 0 && arma.system.recargaActual > 0) {
        await arma.update({ "system.recargaActual": Math.max(0, arma.system.recargaActual - 1) });
      }
    }
  }

  const estado = {
    actorUuid: actor?.uuid ?? "",
    actorNombre: actor?.name ?? "Pejota",
    ineptitud,
    movidaClave,
    precariedadInfo,
    evaluacion,
    esCuerpoACuerpo,
    danoArma,
    armaId,
    atacantesExtra,
    objetivoUuid,
    objetivoNombre,
    danoParcialFijo,
    danoTotalFijo,
    historial
  };

  const datosMensaje = aplicarModo({
    speaker: ChatMessage.getSpeaker({ actor }),
    content: renderizarTarjetaChequeo(estado),
    flags: { [ID]: estado }
  });

  return ChatMessage.create(datosMensaje);
}

/** Abre el diálogo interactivo para configurar y lanzar cualquier Chequeo o Movida. */
export async function dialogoChequeo(actor, opciones = {}) {
  const inepInicial = opciones.ineptitud || "torpeza";
  const movidaInicial = opciones.movidaClave || "basica";

  // Detectar objetivo seleccionado en el lienzo
  const targetToken = game.user?.targets?.first();
  const targetActor = targetToken?.actor ?? null;
  const pBaseInicial = opciones.precariedadBase
    ?? (targetActor?.type === "penejota"
      ? (inepInicial === "asocialidad" || inepInicial === "estupidez" ? targetActor.system.pm : targetActor.system.pf)
      : 6);

  const armas = actor?.items?.filter(i => i.type === "arma") ?? [];
  const armaElegida = opciones.armaId ? actor.items.get(opciones.armaId) : armas[0];

  const tieneMacuto = Boolean(actor?.system?.inventario?.tieneMacuto);
  const sobrecarga = Number(actor?.system?.inventario?.sobrecargaHuecos) || 0;
  const tieneCritico = Boolean(actor?.system?.tieneCritico);
  const tieneOportunidad = Boolean(actor?.system?.oportunidadUps);
  const tiene3d10 = Boolean(actor?.system?.bonoACien3d10);
  const tarasPnj = Number(targetActor?.system?.tarasMarcadasTurno) || 0;
  const defTotalPnj = Boolean(targetActor?.system?.defensaTotal);

  const opcionesMovida = MOVIDAS.map(m =>
    `<option value="${m.clave}" data-ineptitud="${m.ineptitud}" data-p="${m.precariedadBase}" ${m.clave === movidaInicial ? "selected" : ""}>${esc(m.nombre)}</option>`
  ).join("");

  const opcionesIneptitud = ORDEN_INEPTITUDES.map(k => {
    const val = actor?.system?.ineptitudes?.[k] ?? 50;
    return `<option value="${k}" ${k === inepInicial ? "selected" : ""}>${INEPTITUDES[k].nombre} (${val} %)</option>`;
  }).join("");

  const opcionesArma = `<option value="" data-dano="0" data-subtipo="distancia">— Sin arma / A pelo —</option>` +
    armas.map(a => `<option value="${a.id}" data-dano="${a.system.dano}" data-subtipo="${a.system.subtipo}" ${armaElegida?.id === a.id ? "selected" : ""}>${esc(a.name)} (Daño ${a.system.dano}${a.system.recarga ? ` · Recarga ${a.system.recargaActual}/${a.system.recarga}` : ""})</option>`).join("");

  const contenido = `<form class="mr-accion-mutante am-form-chequeo">
    ${targetActor ? `<div class="am-objetivo-banner"><i class="fa-solid fa-crosshairs" inert></i> Objetivo fijado: <b>${esc(targetActor.name)}</b> (PF ${targetActor.system.pf ?? "—"} · PM ${targetActor.system.pm ?? "—"})</div>` : ""}
    <div class="am-grid-2">
      <label class="am-campo">
        <span>Movida</span>
        <select name="movidaClave">${opcionesMovida}</select>
      </label>
      <label class="am-campo">
        <span>Ineptitud a chequear</span>
        <select name="ineptitud">${opcionesIneptitud}</select>
      </label>
    </div>

    <div class="am-grid-3">
      <label class="am-campo">
        <span>Precariedad inicial (P 1–10)</span>
        <input type="number" name="precariedadBase" value="${pBaseInicial}" min="1" max="10">
      </label>
      <label class="am-campo">
        <span>Acciones extra este turno (−2 P c/u)</span>
        <input type="number" name="accionesExtra" value="0" min="0" max="4">
      </label>
      <label class="am-campo">
        <span>Taras marcadas en PNJ (+2/+1 P)</span>
        <input type="number" name="tarasMarcadasPnj" value="${tarasPnj}" min="0" max="6">
      </label>
    </div>

    <div class="am-grid-3">
      <label class="am-campo">
        <span>Arma empleada (si atacas)</span>
        <select name="armaId">${opcionesArma}</select>
      </label>
      <label class="am-campo">
        <span>Aliados colaborando (+1 P c/u)</span>
        <input type="number" name="aliados" value="0" min="0" max="5">
      </label>
      <label class="am-campo">
        <span>Modificador extra a la P</span>
        <input type="number" name="bonificadorExtra" value="${opciones.bonificadorExtra ?? 0}" min="-6" max="6">
      </label>
    </div>

    <fieldset class="am-caja-modificadores">
      <legend>Circunstancias y fluctuación de Precariedad</legend>
      <div class="am-checks-grid">
        <label><input type="checkbox" name="tieneMacuto" ${tieneMacuto ? "checked" : ""}> Macuto cargado (−1 P en Torpeza)</label>
        <label><input type="checkbox" name="tieneCritico" ${tieneCritico ? "checked" : ""}> Herida Crítica (−2 P)</label>
        <label><input type="checkbox" name="reintento"> Reintento de chequeo (−2 P)</label>
        <label><input type="checkbox" name="defensaTotalPnj" ${defTotalPnj ? "checked" : ""}> Oponente en defensa total (−2 P)</label>
        <label><input type="checkbox" name="currarselo"> Currárselo (+1 P)</label>
        <label><input type="checkbox" name="oportunidadUps" ${tieneOportunidad ? "checked" : ""}> Oportunidad de «Ups» (+2 P)</label>
        <label><input type="checkbox" name="esCuerpoACuerpo" ${opciones.esCuerpoACuerpo ? "checked" : ""}> Ataque cuerpo a cuerpo (+1 daño)</label>
        <label><input type="checkbox" name="usar3d10" ${tiene3d10 ? "checked" : ""}> Bono ¡A cien! (Tirar 3d10)</label>
      </div>
    </fieldset>
  </form>`;

  return DialogV2.wait({
    window: { title: `Chequeo Ranciapocalíptico · ${actor?.name ?? "Mesa"}`, icon: "fa-solid fa-dice" },
    position: { width: 540 },
    content: contenido,
    buttons: [
      {
        action: "tirar",
        label: "¡Tirar 2d10!",
        icon: "fa-solid fa-dice-d10",
        default: true,
        callback: (_event, button) => {
          const form = button.form;
          const armaSel = form.armaId.selectedOptions[0];
          const danoArma = Number(armaSel?.dataset?.dano ?? 0);
          const esCaC = form.esCuerpoACuerpo.checked || armaSel?.dataset?.subtipo === "cuerpo";
          return ejecutarChequeo({
            actor,
            movidaClave: form.movidaClave.value,
            ineptitud: form.ineptitud.value,
            precariedadBase: Number(form.precariedadBase.value) || 6,
            accionesExtra: Number(form.accionesExtra.value) || 0,
            tarasMarcadasPnj: Number(form.tarasMarcadasPnj.value) || 0,
            aliados: Number(form.aliados.value) || 0,
            bonificadorExtra: Number(form.bonificadorExtra.value) || 0,
            tieneMacuto: form.tieneMacuto.checked,
            sobrecargaHuecos: sobrecarga,
            tieneCritico: form.tieneCritico.checked,
            reintento: form.reintento.checked,
            defensaTotalPnj: form.defensaTotalPnj.checked,
            currarselo: form.currarselo.checked,
            oportunidadUps: form.oportunidadUps.checked,
            esCuerpoACuerpo: esCaC,
            danoArma,
            armaId: form.armaId.value,
            usar3d10: form.usar3d10.checked,
            objetivoUuid: targetActor?.uuid ?? "",
            objetivoNombre: targetActor?.name ?? "",
            danoParcialFijo: opciones.danoParcialFijo ?? null,
            danoTotalFijo: opciones.danoTotalFijo ?? null
          });
        }
      },
      { action: "cancelar", label: "Cancelar", icon: "fa-solid fa-xmark" }
    ],
    rejectClose: false
  });
}

/** Actualiza un mensaje de chat de forma segura tanto si pulsa el GM como un jugador. */
async function guardarEstadoMensaje(mensaje, nuevoEstado) {
  const cambios = {
    content: renderizarTarjetaChequeo(nuevoEstado),
    [`flags.${ID}`]: nuevoEstado
  };
  if (mensaje.isAuthor || game.user.isGM) {
    await mensaje.update(cambios);
  } else {
    emitirSocket({ accion: "actualizarMensaje", messageId: mensaje.id, cambios });
  }
}

/** Registra los manejadores interactivos de todas las tarjetas de chat del sistema. */
export function escucharChat() {
  alRenderizarMensaje((mensaje, html) => {
    const estado = mensaje.flags?.[ID];
    if (!estado?.evaluacion) return;

    html.querySelectorAll("[data-am-accion]").forEach(btn => {
      btn.addEventListener("click", async ev => {
        ev.preventDefault();
        const accion = btn.dataset.amAccion;
        const copia = foundry.utils.deepClone(estado);
        const actor = copia.actorUuid ? await fromUuid(copia.actorUuid) : null;
        const objetivo = copia.objetivoUuid ? await fromUuid(copia.objetivoUuid) : (game.user.targets.first()?.actor ?? null);

        if (accion === "tortilla") {
          const inv = vueltaALaTortilla(copia.evaluacion.decenas, copia.evaluacion.unidades);
          copia.historial.push(`Flipada «Vuelta a la tortilla»: ${copia.evaluacion.textoPorcentaje} → ${inv.textoPorcentaje}`);
          copia.evaluacion = evaluarChequeo({
            decenas: inv.decenas,
            unidades: inv.unidades,
            ineptitudValor: copia.evaluacion.ineptitudValor,
            precariedadEfectiva: copia.evaluacion.precariedadEfectiva,
            precariedadBase: copia.evaluacion.precariedadBase,
            movidaClave: copia.movidaClave,
            esCuerpoACuerpo: copia.esCuerpoACuerpo,
            danoArma: copia.danoArma,
            atacantesExtra: copia.atacantesExtra,
            danoParcialFijo: copia.danoParcialFijo,
            danoTotalFijo: copia.danoTotalFijo
          });
          await guardarEstadoMensaje(mensaje, copia);
        } else if (accion === "tercer-dado") {
          const r3 = await new Roll("1d10").evaluate();
          const d3 = r3.total % 10;
          const res3 = aplicarTercerDado({
            decenas: copia.evaluacion.decenas,
            unidades: copia.evaluacion.unidades,
            tercerDado: d3,
            sustituir: "mejor",
            ineptitudValor: copia.evaluacion.ineptitudValor,
            precariedadEfectiva: copia.evaluacion.precariedadEfectiva,
            precariedadBase: copia.evaluacion.precariedadBase,
            movidaClave: copia.movidaClave
          });
          copia.historial.push(`Flipada «Tercer dado» (salió ${d3}): sustituye ${res3.elegido} → ${res3.evaluacion.textoPorcentaje}`);
          copia.evaluacion = res3.evaluacion;
          await guardarEstadoMensaje(mensaje, copia);
        } else if (accion === "repetir") {
          const rr = await new Roll("2d10").evaluate();
          const [nd, nu] = rr.terms[0].results.map(x => x.result % 10);
          copia.historial.push(`Flipada «Repetir tirada»: ${copia.evaluacion.textoPorcentaje} → ${nd}${nu}`);
          copia.evaluacion = evaluarChequeo({
            decenas: nd,
            unidades: nu,
            ineptitudValor: copia.evaluacion.ineptitudValor,
            precariedadEfectiva: copia.evaluacion.precariedadEfectiva,
            precariedadBase: copia.evaluacion.precariedadBase,
            movidaClave: copia.movidaClave,
            esCuerpoACuerpo: copia.esCuerpoACuerpo,
            danoArma: copia.danoArma,
            atacantesExtra: copia.atacantesExtra,
            danoParcialFijo: copia.danoParcialFijo,
            danoTotalFijo: copia.danoTotalFijo
          });
          await guardarEstadoMensaje(mensaje, copia);
        } else if (accion === "putear-tirada") {
          const puteoActualDJ = obtenerPuteoDejota();
          if (puteoActualDJ <= 0) {
            return ui.notifications.warn("El Dejota no tiene Puntos de Puteo disponibles en su reserva.");
          }
          const r3 = await new Roll("1d10").evaluate();
          const d3 = r3.total % 10;
          const peor3 = aplicarTercerDado({
            decenas: copia.evaluacion.decenas,
            unidades: copia.evaluacion.unidades,
            tercerDado: d3,
            sustituir: "peor",
            ineptitudValor: copia.evaluacion.ineptitudValor,
            precariedadEfectiva: copia.evaluacion.precariedadEfectiva,
            precariedadBase: copia.evaluacion.precariedadBase,
            movidaClave: copia.movidaClave
          });
          await ajustarPuteoDejota(-1);
          if (actor?.type === "pejota") {
            const pPj = (actor.system.puteo?.value ?? 1) + 1;
            if (actor.isOwner) await actor.update({ "system.puteo.value": pPj });
            else emitirSocket({ accion: "actualizarActor", actorUuid: actor.uuid, cambios: { "system.puteo.value": pPj } });
          }
          copia.historial.push(`¡PUTEO DEL DEJOTA! (3.er dado ${d3} sustituye ${peor3.elegido} → ${peor3.evaluacion.textoPorcentaje}). ${copia.actorNombre} gana +1 Punto de Puteo.`);
          copia.evaluacion = peor3.evaluacion;
          await guardarEstadoMensaje(mensaje, copia);
        } else if (accion === "acien-dano") {
          copia.evaluacion.danoInfligido = (copia.evaluacion.danoInfligido || 0) + 2;
          copia.bonoACienAplicado = true;
          copia.historial.push("Ventaja ¡A cien! aplicada: +2 puntos de daño en este ataque.");
          await guardarEstadoMensaje(mensaje, copia);
        } else if (accion === "acien-3d10") {
          if (actor) await actor.update({ "system.bonoACien3d10": true });
          copia.bonoACienAplicado = true;
          copia.historial.push("Ventaja ¡A cien! aplicada: tirará 3d10 en su próximo chequeo.");
          await guardarEstadoMensaje(mensaje, copia);
        } else if (accion === "acien-tara") {
          if (objetivo?.type === "penejota") {
            const nuevas = (objetivo.system.tarasMarcadasTurno ?? 0) + 1;
            await objetivo.update({ "system.tarasMarcadasTurno": nuevas });
          }
          copia.bonoACienAplicado = true;
          copia.historial.push(`Ventaja ¡A cien! aplicada: tara marcada gratis en ${objetivo?.name ?? "el objetivo"}.`);
          await guardarEstadoMensaje(mensaje, copia);
        } else if (accion === "casi-asumir") {
          copia.decisionCasi = "asumir";
          if (copia.evaluacion.danoRecibido === 0) {
            await ajustarPuteoDejota(+1);
            copia.historial.push("Casi éxito asumido (sin daño físico): el Dejota gana +1 Punto de Puteo.");
          } else {
            copia.historial.push(`Casi éxito asumido: consigue el objetivo sufriendo ${copia.evaluacion.danoRecibido} daño parcial.`);
          }
          await guardarEstadoMensaje(mensaje, copia);
        } else if (accion === "casi-retirarse") {
          copia.decisionCasi = "retirarse";
          copia.evaluacion.danoRecibido = 0;
          copia.evaluacion.danoInfligido = 0;
          await guardarEstadoMensaje(mensaje, copia);
        } else if (accion === "anotar-oportunidad") {
          if (actor) await actor.update({ "system.oportunidadUps": true });
          copia.oportunidadAnotada = true;
          copia.historial.push(`Oportunidad anotada en la ficha de ${copia.actorNombre} (+2 a la P en la siguiente acción).`);
          await guardarEstadoMensaje(mensaje, copia);
        } else if (accion === "bajar-reloj") {
          const actual = Number(game.settings.get(ID, "relojTiempo")) || 6;
          const nuevo = Math.max(0, actual - 2);
          if (game.user.isGM) await game.settings.set(ID, "relojTiempo", nuevo);
          copia.historial.push(`Reloj de «Luchar contra el tiempo» reducido de P${actual} a P${nuevo}.`);
          await guardarEstadoMensaje(mensaje, copia);
        } else if (accion === "infligir-dano") {
          if (!objetivo) return ui.notifications.warn("Selecciona un token objetivo en el mapa para aplicarle el daño.");
          if (objetivo.isOwner || game.user.isGM) {
            await objetivo.recibirDano(copia.evaluacion.danoInfligido);
          } else {
            emitirSocket({ accion: "recibirDanoActor", actorUuid: objetivo.uuid, dano: copia.evaluacion.danoInfligido });
          }
          copia.danoInfligidoAplicado = true;
          copia.historial.push(`Infligidos ${copia.evaluacion.danoInfligido} puntos de daño a ${objetivo.name}.`);
          await guardarEstadoMensaje(mensaje, copia);
        } else if (accion === "sufrir-dano") {
          if (!actor) return;
          const res = await actor.recibirDano(copia.evaluacion.danoRecibido);
          copia.danoRecibidoAplicado = true;
          copia.historial.push(`${actor.name} recibe ${res.danoNeto} daño neto (${res.proteccionAplicada} absorbido por Protección).`);
          await guardarEstadoMensaje(mensaje, copia);
        } else if (accion === "convalidar-tara") {
          if (!actor) return;
          const tarasTempSugeridas = CATALOGO_TARAS.filter(t => t.tipo === "temporal").map(t => t.nombre);
          const opcionesTaras = tarasTempSugeridas.map(n => `<option value="${esc(n)}">${esc(n)}</option>`).join("");
          const elegida = await DialogV2.prompt({
            window: { title: "Convalidar daño por Tara temporal", icon: "fa-solid fa-bandage" },
            content: `<div class="mr-accion-mutante"><p>Elige o escribe la <b>Tara temporal</b> que sufres a cambio de ignorar los <b>${copia.evaluacion.danoRecibido} puntos de daño</b>:</p>
              <select id="am-sel-tara" style="width:100%;margin-bottom:6px">${opcionesTaras}</select>
              <input type="text" name="taraPersonalizada" placeholder="O escribe aquí una tara temporal a medida…"></div>`,
            ok: {
              label: "Convalidar daño",
              callback: (_ev, button) => button.form.taraPersonalizada.value.trim() || button.form.querySelector("#am-sel-tara").value
            },
            rejectClose: false
          });
          if (!elegida) return;
          const res = await actor.convalidarDano(elegida);
          if (!res?.ok) return ui.notifications.warn(res?.mensaje || "No se pudo convalidar el daño.");
          copia.danoRecibidoAplicado = true;
          copia.historial.push(res.mensaje);
          await guardarEstadoMensaje(mensaje, copia);
        } else if (accion === "desastre-tara") {
          if (!actor) return;
          const res = await actor.convalidarDano("Secuela de desastre");
          copia.desastreResuelto = true;
          copia.historial.push(res?.mensaje || "Tara temporal añadida por Desastre.");
          await guardarEstadoMensaje(mensaje, copia);
        } else if (accion === "desastre-calidad") {
          if (!actor) return;
          if (copia.movidaClave === "defenderse") {
            const deg = await actor.degradarProteccion();
            copia.historial.push(deg ? `${deg.nombre} pierde 1 punto de Protección (queda en ${deg.proteccionRestante}).` : "Sin armadura que degradar.");
          } else if (copia.armaId) {
            const item = actor.items.get(copia.armaId);
            if (item) {
              const deg = await item.degradarCalidad();
              copia.historial.push(`${item.name} pierde 1 punto de Calidad (pasa a Calidad ${deg.calidadNueva}).`);
            }
          } else {
            copia.historial.push("El objeto empleado pierde 1 punto de Calidad por el Desastre.");
          }
          copia.desastreResuelto = true;
          await guardarEstadoMensaje(mensaje, copia);
        }
      });
    });
  });
}
