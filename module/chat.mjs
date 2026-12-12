/**
 * Chequeos de Acción Mutante: diálogo para plantear la movida, tarjeta de chat y todo lo que el libro deja hacer
 * después de tirar (flipadas, marcar taras pagando puteo, casi éxito, ¡a cien!, consecuencias).
 */
import { DialogV2, aplicarModo, alRenderizarMensaje, esc } from "./compat.mjs";
import { ID, obtenerPuteoDejota, ajustarPuteoDejota, emitirSocket } from "./mesa.mjs";
import { INEPTITUDES, ORDEN_INEPTITUDES, MOVIDAS, TABLA_AMENAZAS, TARAS_TEMPORALES } from "./datos.mjs";
import { calcularPrecariedad, evaluarChequeo, vueltaALaTortilla, infoAmenaza } from "./reglas.mjs";
import { tiradaD10, colorear } from "./dados.mjs";

/* ───────────── Textos ───────────── */
const BASICA = {
  clave: "basica", nombre: "Chequeo", ineptitudes: [], reglaP: "",
  descripcion: "Ineptitud contra la P de la amenaza.",
  resultados: {
    exito: "Consigue lo que se proponía, sin efectos nocivos colaterales.",
    casi: "Puede echarse atrás (como si no se hubiese planteado la movida) o tener éxito a cambio de asumir las consecuencias parciales de la amenaza.",
    ups: "No le salen las cosas como había planeado, pero aparece una oportunidad para hacerlas de otro modo: un giro de guion que obliga a resolver la movida con otro enfoque.",
    desastre: "No logra lo que pretendía y sufre las consecuencias totales de la amenaza. Además, el dejota elige entre una tara temporal o quitar un nivel de Calidad a un objeto que estuviera usando."
  }
};
const RES = {
  aCien: { palabra: "¡A cien!", sentido: "¡Sí, y la hostia!" }, exito: { palabra: "Éxito", sentido: "¡Sí!" },
  casi: { palabra: "Casi éxito", sentido: "Sí, pero…" }, ups: { palabra: "Ups", sentido: "No, pero…" }, desastre: { palabra: "Desastre", sentido: "No, y además…" }
};
const ACIEN = "Se sobrepone tanto a su ineptitud que ignora cualquier amenaza: éxito y, además, elige uno de tres premios.";
const EFECTOS = {
  tortilla: "Darle la vuelta a la tortilla (cambiar decenas por unidades)",
  tercero: "Tirar un tercer dado y sustituir uno de los dos",
  repetir: "Repetir la tirada por completo"
};
export const movida = clave => MOVIDAS.find(m => m.clave === clave) ?? BASICA;
const nombreInep = k => INEPTITUDES[k]?.nombre ?? k;

/* ───────────── Diálogo de chequeo ───────────── */
function opcionesMovidas(sel) {
  const grupos = [
    ["Movidas generales", ["basica", "oposicion-o-competicion", "colaborar", "luchar-contra-el-tiempo", "saber-o-recordar", "curar"]],
    ["Mamporros", ["atacar", "defenderse", "cubrirse", "moverse"]],
    ["Equipo", ["regatear", "endeudarse", "robar", "reparar-objetos", "esconar-objetos-o-jaquear-sistemas", "manipular-explosivos"]],
    ["Vehículos", ["viajar", "conduccion-de-riesgo-con-vehiculos-terre", "conduccion-de-riesgo-con-naves-espaciale"]]
  ];
  const usadas = new Set(grupos.flatMap(g => g[1]));
  grupos.push(["Movidas de las aventuras", MOVIDAS.filter(m => !usadas.has(m.clave)).map(m => m.clave)]);
  return grupos.map(([g, claves]) => `<optgroup label="${g}">${claves.map(k => {
    const m = movida(k);
    return `<option value="${m.clave}" ${m.clave === sel ? "selected" : ""}>${esc(m.nombre)}</option>`;
  }).join("")}</optgroup>`).join("");
}

export async function dialogoChequeo(actor, opciones = {}) {
  if (!actor) return ui.notifications.warn("Elige un pejota (asígnale uno a tu usuario o abre su ficha).");
  const s = actor.system;
  const objetivo = game.user.targets?.first()?.actor ?? null;
  const conPrec = objetivo && ["penejota", "vehiculo"].includes(objetivo.type);
  const oportunidad = actor.getFlag(ID, "oportunidad");
  const tresDados = s.aCienTresDados;
  const armas = actor.items.filter(i => i.type === "arma");
  let movSel = opciones.movida ?? "basica";
  let inepSel = opciones.ineptitud ?? movida(movSel).ineptitudes[0] ?? "torpeza";
  const pInicial = opciones.p ?? (objetivo?.type === "penejota" ? objetivo.system[inepSel === "estupidez" || inepSel === "asocialidad" ? "pm" : "pf"].valor
    : objetivo?.type === "vehiculo" ? objetivo.system.precariedad : movida(movSel).p ?? 6);

  const ineps = ORDEN_INEPTITUDES.map(k => `<label class="am-opcion" data-tooltip="${esc(INEPTITUDES[k].descripcion)}"><input type="radio" name="ineptitud" value="${k}" ${k === inepSel ? "checked" : ""}>
    <b>${INEPTITUDES[k].nombre}</b><strong>${s.ineptitudes[k]}%</strong><small>${k === "torpeza" && s.inventario.penalizacionTorpeza ? `carga ${s.inventario.penalizacionTorpeza}` : "&nbsp;"}</small></label>`).join("");
  const amenazas = Array.from({ length: 10 }, (_, i) => i + 1).map(p => `<label class="am-opcion"><input type="radio" name="p" value="${p}" ${p === pInicial ? "checked" : ""}><strong>${p}</strong></label>`).join("");
  const grados = [...TABLA_AMENAZAS].reverse().map(a => `<span>${a.grado}<small>${a.parcial || "—"} / ${a.total} de daño</small></span>`).join("");
  const objetivoHtml = conPrec ? `<div class="am-objetivo"><img src="${objetivo.img}" alt=""><div><b>${esc(objetivo.name)}</b><br><small>${objetivo.type === "penejota" ? "Penejota" : "Vehículo"} fijado como objetivo</small></div>
    ${objetivo.type === "penejota" ? `<span class="am-pf-pm"><label class="am-opcion"><input type="radio" name="prec" value="pf" ${!["estupidez", "asocialidad"].includes(inepSel) ? "checked" : ""}><b>PF</b><strong>${objetivo.system.pf.valor}</strong><small>${objetivo.system.pf.parcial}/${objetivo.system.pf.total}</small></label>
    <label class="am-opcion"><input type="radio" name="prec" value="pm" ${["estupidez", "asocialidad"].includes(inepSel) ? "checked" : ""}><b>PM</b><strong>${objetivo.system.pm.valor}</strong><small>${objetivo.system.pm.parcial}/${objetivo.system.pm.total}</small></label></span>` : ""}</div>` : "";
  const armasHtml = `<option value="">A pelo (cuerpo a cuerpo: 1 de daño)</option>` + armas.map(a => `<option value="${a.id}" ${a.id === opciones.armaId ? "selected" : ""}>${esc(a.name)} · ${a.system.cuerpo ? `+${a.system.danoParcial}/+${a.system.danoTotal}` : `${a.system.danoParcial}/${a.system.danoTotal}`}${a.system.recarga ? ` · recarga ${a.system.recargaActual}/${a.system.recarga}` : ""}</option>`).join("");
  const tarasPnj = objetivo?.type === "penejota" ? objetivo.system.taras.length + objetivo.system.tarasTemporales.length : 0;

  const contenido = `<div class="am-chequeo">
    ${objetivoHtml}
    <div><span class="am-etiqueta">Movida</span>
      <select name="movida" class="am-select">${opcionesMovidas(movSel)}</select>
      <p class="am-ayuda-movida" data-ayuda></p></div>
    <div><span class="am-etiqueta">Ineptitud</span><div class="am-chequeo-ineps">${ineps}</div></div>
    <div><span class="am-etiqueta">Precariedad de la amenaza (P)</span><div class="am-amenazas">${amenazas}</div><div class="am-amenazas-grados">${grados}</div></div>
    <div class="am-campos" data-solo="atacar"><label><span class="am-etiqueta">Arma</span><select name="arma" class="am-select">${armasHtml}</select></label></div>
    <div class="am-campos" data-solo="defenderse"><label><span class="am-etiqueta">Atacantes además del más peligroso</span><input type="number" name="extra" class="am-numero" value="0" min="0" max="10"></label></div>
    <details class="am-desplegable" ${oportunidad || tarasPnj ? "open" : ""}><summary>Lo que mueve la P</summary><div class="am-modificadores">
      <label><input type="checkbox" class="am-casilla" name="currarselo"> Se lo ha currado <b>+1</b></label>
      <label><input type="checkbox" class="am-casilla" name="escenario"> Uso creativo del escenario <b>+1</b></label>
      <label><input type="checkbox" class="am-casilla" name="oportunidad" ${oportunidad ? "checked" : ""}> Otro enfoque tras un ups <b>+2</b></label>
      <label><input type="checkbox" class="am-casilla" name="reintento"> Reintenta el mismo chequeo <b>–2</b></label>
      <label class="am-num">Aliados que colaboran <input type="number" name="aliados" class="am-numero" value="0" min="0" max="6"><b>+1 c/u</b></label>
      <label class="am-num">Acciones extra este turno <input type="number" name="acciones" class="am-numero" value="0" min="0" max="4"><b>–2 c/u</b></label>
      ${objetivo?.type === "penejota" ? `<label class="am-num">Taras marcadas al penejota <input type="number" name="tarasPnj" class="am-numero" value="${objetivo.system.tarasMarcadas}" min="0" max="6"><b>+2, +1…</b></label>
      <label class="am-num">Acciones extra del penejota este turno <input type="number" name="accionesPnj" class="am-numero" value="0" min="0" max="4"><b>+2 c/u</b></label>
      <label><input type="checkbox" class="am-casilla" name="defensaTotal" ${objetivo.system.defensaTotal ? "checked" : ""}> El penejota solo se defiende <b>–2</b></label>` : ""}
      <label class="am-num">Otro modificador <input type="number" name="otro" class="am-numero" value="0" min="-6" max="6"></label>
    </div></details>
    <div class="am-resumen-p"><span class="am-gordo" data-p>P6</span><span class="am-desglose" data-desglose></span></div>
  </div>`;

  const leer = form => {
    const fd = new foundry.applications.ux.FormDataExtended(form).object;
    const mov = movida(fd.movida);
    const inep = fd.ineptitud;
    let pBase = Number(fd.p) || 6;
    let danoFijo = null;
    if (objetivo?.type === "penejota" && fd.prec) { const pr = objetivo.system[fd.prec]; danoFijo = { parcial: pr.parcial, total: pr.total }; }
    const calc = calcularPrecariedad({
      precariedadBase: pBase, ineptitud: inep, tieneMacuto: s.inventario.tieneMacuto, sobrecargaHuecos: s.inventario.sobrecargaHuecos,
      tieneCritico: s.tieneCritico, accionesExtra: Number(fd.acciones) || 0, tarasMarcadasPnj: Number(fd.tarasPnj) || 0, accionesExtraPnj: Number(fd.accionesPnj) || 0,
      defensaTotalPnj: Boolean(fd.defensaTotal), reintento: Boolean(fd.reintento), currarselo: Boolean(fd.currarselo),
      aliados: Number(fd.aliados) || 0, oportunidadUps: Boolean(fd.oportunidad),
      bonificadorExtra: (Number(fd.otro) || 0) + (fd.escenario ? 1 : 0)
    });
    if (fd.escenario) calc.desglose = calc.desglose.map(d => d.etiqueta === "Modificador / Calidad" ? { ...d, etiqueta: "Escenario y otros" } : d);
    const arma = fd.arma ? actor.items.get(fd.arma) : null;
    return { fd, mov, inep, calc, danoFijo, arma, extra: Number(fd.extra) || 0 };
  };

  const pintar = form => {
    const { mov, calc, danoFijo } = leer(form);
    const am = infoAmenaza(calc.precariedadBase);
    form.querySelector("[data-p]").textContent = `P${calc.precariedadEfectiva}`;
    const dano = danoFijo ? `${danoFijo.parcial}/${danoFijo.total}` : `${am.parcial || "narrativas"}/${am.total}`;
    form.querySelector("[data-desglose]").innerHTML = `Amenaza <b>${am.grado.toLowerCase()}</b> (P${calc.precariedadBase}): consecuencias parciales/totales <b>${dano}</b>.`
      + (calc.desglose.length ? `<br>${calc.desglose.map(d => `${esc(d.etiqueta)} ${d.valor > 0 ? "+" : ""}${d.valor}`).join(" · ")}` : "")
      + (tresDados ? "<br><b>¡A cien!</b> pendiente: tiras 3 dados y te quedas con los dos mejores." : "");
    form.querySelector("[data-ayuda]").innerHTML = `${esc(mov.descripcion.slice(0, 260))}${mov.descripcion.length > 260 ? "…" : ""}${mov.reglaP ? `<br><b>P:</b> ${esc(mov.reglaP)}` : ""}`;
    for (const el of form.querySelectorAll("[data-solo]")) el.hidden = el.dataset.solo !== mov.clave;
  };

  return DialogV2.wait({
    window: { title: `Chequeo · ${actor.name}`, icon: "fa-solid fa-dice-d10" },
    classes: ["mr-accion-mutante", "am-dialogo-chequeo"],
    position: { width: 640 },
    content: contenido,
    render: (_ev, dialog) => {
      const form = dialog.element.querySelector("form");
      form.addEventListener("change", ev => {
        if (ev.target.name === "movida") {
          const m = movida(ev.target.value);
          if (m.ineptitudes.length === 1) form.querySelector(`input[name=ineptitud][value=${m.ineptitudes[0]}]`).checked = true;
          if (m.p && !conPrec) form.querySelector(`input[name=p][value="${m.p}"]`).checked = true;
        }
        // Contra un penejota, la ineptitud decide su Precariedad: Estupidez y Asocialidad van contra la PM; el resto, contra la PF.
        if (objetivo?.type === "penejota" && ["movida", "ineptitud"].includes(ev.target.name)) {
          const inep = form.querySelector("input[name=ineptitud]:checked")?.value;
          form.querySelector(`input[name=prec][value=${["estupidez", "asocialidad"].includes(inep) ? "pm" : "pf"}]`).checked = true;
        }
        if (objetivo?.type === "penejota" && ["movida", "ineptitud", "prec"].includes(ev.target.name)) {
          const prec = form.querySelector("input[name=prec]:checked").value;
          form.querySelector(`input[name=p][value="${objetivo.system[prec].valor}"]`).checked = true;
        }
        pintar(form);
      });
      pintar(form);
    },
    buttons: [
      { action: "tirar", label: tresDados ? "¡Tirar 3d10!" : "¡Tirar 2d10!", icon: "fa-solid fa-dice-d10", default: true,
        callback: (_e, boton) => {
          const { mov, inep, calc, danoFijo, arma, extra, fd } = leer(boton.form);
          return ejecutarChequeo({ actor, ineptitud: inep, movidaClave: mov.clave, calc, danoFijo, arma, atacantesExtra: extra,
            objetivo: conPrec ? objetivo : null, precObjetivo: fd.prec ?? "pf", tresDados, oportunidad: Boolean(fd.oportunidad) });
        } },
      { action: "cancelar", label: "Cancelar", icon: "fa-solid fa-xmark" }
    ],
    rejectClose: false
  });
}

/* ───────────── Tirada y evaluación ───────────── */
function evaluar(estado, d, u) {
  return evaluarChequeo({
    decenas: d, unidades: u, ineptitudValor: estado.ineptitudValor, precariedadEfectiva: estado.pEfectiva, precariedadBase: estado.pBase,
    movidaClave: estado.movida, esCuerpoACuerpo: estado.arma ? estado.arma.cuerpo : estado.movida === "atacar",
    danoArma: estado.arma ? estado.arma.total : 0, atacantesExtra: estado.atacantesExtra,
    danoParcialFijo: estado.danoFijo?.parcial ?? null, danoTotalFijo: estado.danoFijo?.total ?? null
  });
}

const PESO = { aCien: 5, exito: 4, casi: 3, ups: 2, desastre: 1 };
const mejorDe = (estado, pares) => pares.map(([d, u]) => ({ d, u, ev: evaluar(estado, d, u) }))
  .sort((a, b) => (PESO[b.ev.resultado] - PESO[a.ev.resultado]) || (a.ev.ceroIzquierda - b.ev.ceroIzquierda) || (b.ev.porcentaje - a.ev.porcentaje))[0];

/** Tira d10 (cada uno con su color en Dice So Nice) y devuelve sus valores 0-9. */
const tirarD10 = async (n, papeles) => {
  const r = colorear(await tiradaD10(n, papeles).evaluate());
  if (game.dice3d) await game.dice3d.showForRoll(r, game.user, true);
  return r.dice.map(d => d.results[0].result % 10);
};

export async function ejecutarChequeo({ actor, ineptitud, movidaClave = "basica", calc, danoFijo = null, arma = null, atacantesExtra = 0,
  objetivo = null, precObjetivo = "pf", tresDados = false, oportunidad = false }) {
  const s = actor.system;
  const estado = {
    actorUuid: actor.uuid, actorId: actor.id, actorNombre: actor.name, actorImg: actor.img, ineptitud, ineptitudValor: s.ineptitudes[ineptitud],
    movida: movidaClave, pBase: calc.precariedadBase, pEfectiva: calc.precariedadEfectiva, desglose: calc.desglose,
    danoFijo, atacantesExtra, arma: arma ? { id: arma.id, nombre: arma.name, parcial: arma.system.danoParcial, total: arma.system.danoTotal + (arma.system.cuerpo ? 0 : 0), cuerpo: arma.system.cuerpo } : null,
    objetivo: objetivo ? { uuid: objetivo.uuid, nombre: objetivo.name, img: objetivo.img, tipo: objetivo.type, prec: precObjetivo } : null,
    flipadasUsadas: [], tarasMarcadas: [], historial: []
  };
  const dados = await tirarD10(tresDados ? 3 : 2);
  let [d, u] = dados;
  if (tresDados) {
    const [a, b, c] = dados;
    ({ d, u } = mejorDe(estado, [[a, b], [b, a], [a, c], [c, a], [b, c], [c, b]]));
    estado.historial.push(`¡A cien! anterior: tres dados (${a}, ${b}, ${c}); se queda con ${d} y ${u}.`);
  }
  estado.dados = { d, u };
  estado.ev = evaluar(estado, d, u);
  const cambios = {};
  if (estado.ev.ceroIzquierda) cambios[`system.marcasInvolucion.${ineptitud}`] = true;
  if (tresDados) cambios["system.aCienTresDados"] = false;
  if (Object.keys(cambios).length) await actor.update(cambios);
  if (oportunidad) await actor.unsetFlag(ID, "oportunidad");
  if (arma?.system.recarga > 0 && movidaClave === "atacar") await arma.update({ "system.recargaActual": Math.max(0, arma.system.recargaActual - 1) });
  return ChatMessage.create(aplicarModo({ speaker: ChatMessage.getSpeaker({ actor }), content: tarjeta(estado), flags: { [ID]: { chequeo: estado } } }));
}

/* ───────────── Tarjeta ───────────── */
function tarjeta(e) {
  const ev = e.ev, mov = movida(e.movida), res = RES[ev.resultado];
  const clave = ev.resultado === "aCien" ? "exito" : ev.resultado;
  const texto = ev.resultado === "aCien" ? ACIEN : (mov.resultados?.[clave] ?? BASICA.resultados[clave]);
  const am = infoAmenaza(e.pBase);
  const pnj = e.danoFijo ? ` · ${esc(e.objetivo?.nombre ?? "penejota")} ${e.objetivo?.prec?.toUpperCase() ?? ""}` : "";
  const bloques = [];

  if (ev.ceroIzquierda) bloques.push(`<div class="am-t-aviso"><i class="fa-solid fa-radiation" inert></i> Cero a la izquierda: se marca la casilla de ${nombreInep(e.ineptitud)}.</div>`);
  if (e.flipadasUsadas.length || e.tarasMarcadas.length) {
    bloques.push(`<div class="am-t-aviso"><i class="fa-solid fa-bolt" inert></i> ${[...e.flipadasUsadas.map(f => `Flipada «${esc(f)}»`), ...e.tarasMarcadas.map(t => `Tara «${esc(t)}» marcada`)].join(" · ")}</div>`);
  }

  // Resolver lo que pide el resultado
  if (ev.resultado === "aCien" && !e.premio) {
    bloques.push(`<div class="am-t-bloque"><p>¡A cien! Elige un premio</p><div class="am-t-botones">
      ${e.movida === "atacar" ? `<button type="button" class="am-boton am-rojo" data-am="acien-dano"><i class="fa-solid fa-burst" inert></i><span>+2 al daño</span></button>` : ""}
      <button type="button" class="am-boton" data-am="acien-dados"><i class="fa-solid fa-dice" inert></i><span>3 dados en el próximo chequeo</span></button>
      <button type="button" class="am-boton" data-am="acien-tara"><i class="fa-solid fa-biohazard" inert></i><span>Marcar gratis una tara de un penejota</span></button></div></div>`);
  }
  if (ev.exigeEleccionCasi && !e.decisionCasi) {
    const parcial = ev.danoRecibido > 0 ? `asumir ${ev.danoRecibido} de daño` : "asumir consecuencias narrativas";
    bloques.push(`<div class="am-t-bloque"><p>Casi éxito: ¿lo consigue?</p><div class="am-t-botones">
      <button type="button" class="am-boton am-rojo" data-am="casi-asumir"><i class="fa-solid fa-fire" inert></i><span>Sí, ${parcial}</span></button>
      <button type="button" class="am-boton am-claro" data-am="casi-atras"><i class="fa-solid fa-person-walking-arrow-loop-left" inert></i><span>Echarse atrás</span></button></div></div>`);
  }
  const casiResuelto = !ev.exigeEleccionCasi || e.decisionCasi === "asumir";
  if (ev.otorgaOportunidad && !e.oportunidadAnotada) {
    bloques.push(`<div class="am-t-bloque"><p>Ups: aparece una oportunidad</p><div class="am-t-botones">
      <button type="button" class="am-boton am-claro" data-am="oportunidad"><i class="fa-solid fa-lightbulb" inert></i><span>Apuntar +2 a la P en su próxima acción con otro enfoque</span></button></div></div>`);
  }
  const conseq = [];
  if (casiResuelto && ev.danoInfligido > 0 && !e.infligido) {
    const total = ev.danoInfligido + (e.premio === "dano" ? 2 : 0);
    conseq.push(`<button type="button" class="am-boton am-rojo" data-am="infligir"><i class="fa-solid fa-crosshairs" inert></i><span>Hacer ${total} de daño${e.objetivo ? ` a ${esc(e.objetivo.nombre)}` : " al objetivo"}</span></button>`);
  }
  if (casiResuelto && ev.danoRecibido > 0 && !e.recibido) {
    conseq.push(`<button type="button" class="am-boton" data-am="recibir"><i class="fa-solid fa-heart-crack" inert></i><span>${esc(e.actorNombre)} recibe ${ev.danoRecibido}</span></button>`);
    conseq.push(`<button type="button" class="am-boton am-claro" data-am="sin-dano" data-tooltip="Si no procede el daño, el dejota se queda 1 punto de puteo"><i class="fa-solid fa-hand" inert></i><span>Sin daño: +1 puteo al dejota</span></button>`);
  }
  if (casiResuelto && !ev.danoRecibido && ev.resultado === "casi" && e.decisionCasi === "asumir" && !e.recibido) {
    conseq.push(`<button type="button" class="am-boton am-claro" data-am="sin-dano"><i class="fa-solid fa-hand" inert></i><span>Consecuencia narrativa: +1 puteo al dejota</span></button>`);
  }
  if (ev.exigeTaraOCalidad && !e.desastreResuelto) {
    conseq.push(`<button type="button" class="am-boton am-rojo" data-am="desastre-tara"><i class="fa-solid fa-bandage" inert></i><span>Tara temporal</span></button>`);
    conseq.push(`<button type="button" class="am-boton am-claro" data-am="desastre-calidad"><i class="fa-solid fa-screwdriver-wrench" inert></i><span>${e.movida === "defenderse" ? "–1 a la Protección" : "–1 a la Calidad del objeto"}</span></button>`);
  }
  if (ev.taraFija && !e.desastreResuelto) conseq.push(`<button type="button" class="am-boton am-rojo" data-am="tara-fija"><i class="fa-solid fa-bandage" inert></i><span>Tara «${esc(ev.taraFija)}»</span></button>`);
  if (ev.proteccionCobertura && casiResuelto && !e.cobertura) conseq.push(`<button type="button" class="am-boton" data-am="cobertura"><i class="fa-solid fa-shield-halved" inert></i><span>Protección 3 mientras no se mueva</span></button>`);
  if (conseq.length) bloques.push(`<div class="am-t-bloque"><p>Consecuencias${ev.resultado === "desastre" ? " · el dejota elige" : ""}</p><div class="am-t-botones">${conseq.join("")}</div></div>`);

  // Cambiar el resultado: flipadas del pejota (si no ha salido bien) y taras marcadas por otros (si no ha salido fatal)
  const cambiar = [];
  if (!["exito", "aCien"].includes(ev.resultado)) cambiar.push(`<button type="button" class="am-boton" data-am="flipada"><i class="fa-solid fa-bolt" inert></i><span>Usar una flipada</span></button>`);
  if (ev.resultado !== "desastre") cambiar.push(`<button type="button" class="am-boton am-claro" data-am="putear"><i class="fa-solid fa-biohazard" inert></i><span>Marcarle una tara (1 de puteo)</span></button>`);
  if (cambiar.length) bloques.push(`<div class="am-t-bloque"><p>¿Cambiar el resultado?</p><div class="am-t-botones">${cambiar.join("")}</div></div>`);

  const chips = e.desglose.map(dd => `<span class="am-chip-mod">${esc(dd.etiqueta)} ${dd.valor > 0 ? "+" : ""}${dd.valor}</span>`).join("");
  return `<div class="am-tarjeta" data-resultado="${ev.resultado}">
    <div class="am-t-cab"><img src="${e.actorImg}" alt="">
      <div><div class="am-t-movida">${esc(mov.nombre)}${e.arma ? ` · ${esc(e.arma.nombre)}` : ""}</div>
      <div class="am-t-sub"><b>${nombreInep(e.ineptitud)} ${e.ineptitudValor}%</b> contra <b>P${e.pEfectiva}</b> · amenaza ${am.grado.toLowerCase()}${pnj}</div></div></div>
    ${chips ? `<div style="padding:.35rem .6rem 0">${chips}</div>` : ""}
    <div class="am-t-dados">
      <div class="am-t-lectura ${ev.bienIneptitud ? "am-bien" : "am-mal"}"><span>Decenas y unidades</span>
        <strong><i class="am-d10 am-dec">${ev.decenas}</i><i class="am-d10">${ev.unidades}</i> ${ev.textoPorcentaje}</strong>
        <small>${ev.aCien ? "¡100!" : ev.ceroIzquierda ? "Cero a la izquierda" : ev.bienIneptitud ? `Supera su ${ev.ineptitudValor}%` : `No pasa de su ${ev.ineptitudValor}%`}</small></div>
      <div class="am-t-lectura ${ev.bienAmenaza ? "am-bien" : "am-mal"}"><span>Unidades contra la amenaza</span>
        <strong>${ev.valorUnidades} <small style="font-size:1rem">vs</small> P${e.pEfectiva}</strong>
        <small>${ev.bienAmenaza ? "La amenaza no le afecta" : "La amenaza le afecta"}</small></div>
    </div>
    <div class="am-t-resultado am-${ev.resultado}"><span class="am-t-icono"></span><div><div class="am-t-palabra">${res.palabra}</div><div class="am-t-sentido">${res.sentido}</div></div></div>
    <p class="am-t-texto">${esc(texto)}</p>
    ${bloques.join("")}
    ${e.historial.length ? `<div class="am-t-historial">${e.historial.map(h => `<div>${esc(h)}</div>`).join("")}</div>` : ""}
  </div>`;
}

async function guardar(mensaje, estado) {
  const cambios = { content: tarjeta(estado), [`flags.${ID}.chequeo`]: estado };
  if (mensaje.isOwner) return mensaje.update(cambios);
  emitirSocket({ accion: "actualizarMensaje", messageId: mensaje.id, cambios });
}

/* ───────────── Acciones de la tarjeta ───────────── */
async function elegirEfecto(titulo, icono, nombres, ayuda) {
  const opciones = nombres.map(n => `<option>${esc(n)}</option>`).join("");
  return DialogV2.prompt({
    window: { title: titulo, icon: icono },
    content: `<div class="mr-accion-mutante am-dialogo-cuerpo"><p class="am-ayuda-movida">${ayuda}</p>
      ${nombres.length ? `<label class="am-campos"><span class="am-etiqueta">¿Cuál?</span><select name="nombre" class="am-select">${opciones}</select></label>` : ""}
      <label class="am-campos"><span class="am-etiqueta">Efecto</span><select name="efecto" class="am-select">${Object.entries(EFECTOS).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></label></div>`,
    ok: { label: "Hacerlo", icon: "fa-solid fa-check", callback: (_e, b) => ({ nombre: b.form.nombre?.value ?? "", efecto: b.form.efecto.value }) },
    rejectClose: false
  });
}

/** Aplica tortilla, tercer dado o repetir. `mejorar` = flipada (elige lo mejor) o tara (elige lo peor). */
async function aplicarEfecto(estado, efecto, mejorar, quien) {
  const { decenas: d, unidades: u } = estado.ev;
  let nd = d, nu = u, nota;
  if (efecto === "tortilla") { ({ decenas: nd, unidades: nu } = vueltaALaTortilla(d, u)); nota = `vuelta a la tortilla: ${estado.ev.textoPorcentaje} → ${vueltaALaTortilla(d, u).textoPorcentaje}`; }
  else if (efecto === "repetir") { [nd, nu] = await tirarD10(2); nota = `repite la tirada: ${estado.ev.textoPorcentaje} → ${evaluar(estado, nd, nu).textoPorcentaje}`; }
  else {
    const [t] = await tirarD10(1, ["tercero"]);
    const a = evaluar(estado, t, u), b = evaluar(estado, d, t);
    const r = await DialogV2.wait({
      window: { title: `Tercer dado: ha salido un ${t}`, icon: "fa-solid fa-dice-d10" },
      content: `<div class="mr-accion-mutante am-dialogo-cuerpo"><p>${quien} decide qué dado cambia por el ${t}${mejorar ? "" : " (para empeorar la tirada)"}:</p></div>`,
      buttons: [
        { action: "dec", label: `Decenas: ${a.textoPorcentaje} (${RES[a.resultado].palabra})`, icon: "fa-solid fa-arrow-left" },
        { action: "uni", label: `Unidades: ${b.textoPorcentaje} (${RES[b.resultado].palabra})`, icon: "fa-solid fa-arrow-right" }
      ],
      rejectClose: false
    });
    if (!r) return false;
    if (r === "dec") nd = t; else nu = t;
    nota = `tercer dado (${t}) en las ${r === "dec" ? "decenas" : "unidades"}: ${estado.ev.textoPorcentaje} → ${evaluar(estado, nd, nu).textoPorcentaje}`;
  }
  estado.dados = { d: nd, u: nu };
  estado.ev = evaluar(estado, nd, nu);
  return nota;
}

const HANDLERS = {
  async flipada(estado, actor) {
    if (!actor?.isOwner) return ui.notifications.warn("Solo el jugador del pejota puede activar sus flipadas.");
    const s = actor.system;
    const rasgos = ["concepto", "lugarNacimiento", "residencia", "quieresCargarte", "jugariasPellejo"].filter(k => s[k] && !s.trasfondoUsado[k]).map(k => `${s[k]} (rasgo de trasfondo)`);
    const todas = [...ORDEN_INEPTITUDES.flatMap(k => s.flipadas[k]), ...rasgos].filter(f => f && !estado.flipadasUsadas.includes(f));
    const r = await elegirEfecto("Usar una flipada", "fa-solid fa-bolt", todas,
      "Si la ficción la justifica y el dejota está de acuerdo, una flipada cambia una tirada que no ha sido un éxito. Puedes activar varias en el mismo chequeo (cada una, una vez). Los rasgos de trasfondo valen una vez por aventura.");
    if (!r) return false;
    if (r.nombre.endsWith("(rasgo de trasfondo)")) {
      const k = ["concepto", "lugarNacimiento", "residencia", "quieresCargarte", "jugariasPellejo"].find(c => `${s[c]} (rasgo de trasfondo)` === r.nombre);
      if (k) await actor.update({ [`system.trasfondoUsado.${k}`]: true });
    }
    const nota = await aplicarEfecto(estado, r.efecto, true, actor.name);
    if (!nota) return false;
    estado.flipadasUsadas.push(r.nombre.replace(" (rasgo de trasfondo)", ""));
    estado.historial.push(`Flipada «${r.nombre}»: ${nota}.`);
  },

  async putear(estado, actor) {
    if (!actor) return false;
    const taras = actor.todasLasTaras.map(t => t.nombre).filter(t => !estado.tarasMarcadas.includes(t));
    if (!taras.length) return ui.notifications.warn(`${actor.name} no tiene taras que marcar.`);
    const esDejota = game.user.isGM;
    const pagador = esDejota ? null : (game.user.character ?? game.actors.find(a => a.type === "pejota" && a.isOwner && a.id !== actor.id));
    if (!esDejota && (!pagador || pagador.id === actor.id)) return ui.notifications.warn("Para putear a otro pejota tienes que llevar el tuyo (asígnatelo en la configuración de usuario).");
    const reserva = esDejota ? obtenerPuteoDejota() : pagador.system.puteo.value;
    if (reserva < 1) return ui.notifications.warn(esDejota ? "No te quedan puntos de puteo en la reserva del dejota." : `${pagador.name} no tiene puntos de puteo.`);
    const r = await elegirEfecto(`Putear a ${actor.name}`, "fa-solid fa-biohazard", taras,
      `Pagas 1 punto de puteo (${esDejota ? "reserva del dejota" : pagador.name}: ${reserva}), que pasa a ${actor.name}. La tara tiene que tener sentido en lo que está haciendo; su efecto dura hasta el final de su próxima acción.`);
    if (!r) return false;
    const nota = await aplicarEfecto(estado, r.efecto, false, esDejota ? "El dejota" : pagador.name);
    if (!nota) return false;
    if (esDejota) await ajustarPuteoDejota(-1); else await pagador.ajustarPuteo(-1);
    if (actor.isOwner) await actor.ajustarPuteo(1); else emitirSocket({ accion: "actualizarActor", actorUuid: actor.uuid, cambios: { "system.puteo.value": actor.system.puteo.value + 1 } });
    estado.tarasMarcadas.push(r.nombre);
    estado.historial.push(`${esDejota ? "El dejota" : pagador.name} marca «${r.nombre}» (1 de puteo para ${actor.name}): ${nota}.`);
  },

  async "casi-asumir"(estado) { estado.decisionCasi = "asumir"; estado.historial.push("Asume las consecuencias parciales y lo consigue."); },
  async "casi-atras"(estado) { estado.decisionCasi = "atras"; estado.historial.push("Se echa atrás: como si no hubiera hecho la movida."); },

  async "acien-dano"(estado) { estado.premio = "dano"; estado.historial.push("Premio de ¡a cien!: +2 al daño."); },
  async "acien-dados"(estado, actor) { if (actor) await actor.update({ "system.aCienTresDados": true }); estado.premio = "dados"; estado.historial.push("Premio de ¡a cien!: tres dados en su próximo chequeo."); },
  async "acien-tara"(estado) {
    const obj = estado.objetivo ? await fromUuid(estado.objetivo.uuid) : game.user.targets.first()?.actor;
    if (obj?.type === "penejota") await obj.update({ "system.tarasMarcadas": obj.system.tarasMarcadas + 1 });
    estado.premio = "tara"; estado.historial.push(`Premio de ¡a cien!: marca gratis una tara${obj ? ` de ${obj.name}` : " de un penejota o amenaza"}.`);
  },

  async oportunidad(estado, actor) { if (actor) await actor.setFlag(ID, "oportunidad", true); estado.oportunidadAnotada = true; estado.historial.push("Oportunidad apuntada: +2 a la P en su próxima acción si cambia de enfoque."); },

  async infligir(estado) {
    const obj = estado.objetivo ? await fromUuid(estado.objetivo.uuid) : game.user.targets.first()?.actor;
    if (!obj) return ui.notifications.warn("Fija un objetivo (tecla T sobre su token) para aplicarle el daño.");
    const dano = estado.ev.danoInfligido + (estado.premio === "dano" ? 2 : 0);
    let res;
    if (obj.isOwner) res = await obj.recibirDano(dano); else emitirSocket({ accion: "recibirDanoActor", actorUuid: obj.uuid, dano });
    estado.infligido = true;
    estado.historial.push(`${obj.name} recibe ${dano} de daño${res?.proteccionAplicada ? ` (${res.proteccionAplicada} se los come la Protección)` : ""}${obj.system.grupo ? ": caen tantos del grupo como puntos" : ""}.`);
    if (res?.golpeBrutal) estado.historial.push(`Golpe brutal: si ${obj.name} no está rematado, gana una tara permanente.`);
  },

  async recibir(estado, actor) {
    if (!actor?.isOwner && !game.user.isGM) return ui.notifications.warn("Que lo aplique su jugador o el dejota.");
    const res = await actor.recibirDanoConEleccion(estado.ev.danoRecibido);
    if (!res) return false;
    estado.recibido = true;
    estado.historial.push(res.convertidaAPermanente !== undefined ? res.mensaje : `${actor.name} se tacha ${res.danoNeto} de Salud${res.proteccionAplicada ? ` (la Protección para ${res.proteccionAplicada})` : ""}.`);
  },

  async "sin-dano"(estado) {
    if (!game.user.isGM) return ui.notifications.warn("Esto lo decide el dejota.");
    await ajustarPuteoDejota(1);
    estado.recibido = true;
    estado.historial.push("El dejota no aplica daño y se queda 1 punto de puteo de la reserva cósmica.");
  },

  async "desastre-tara"(estado, actor) {
    const r = await DialogV2.prompt({
      window: { title: "Tara temporal por el desastre", icon: "fa-solid fa-bandage" },
      content: `<div class="mr-accion-mutante am-dialogo-cuerpo"><label class="am-campos"><span class="am-etiqueta">Tara temporal</span>
        <select name="idea" class="am-select">${TARAS_TEMPORALES.map(t => `<option>${esc(t)}</option>`).join("")}</select>
        <input type="text" name="propia" class="am-linea" placeholder="…o una a medida (Atontao, Chamuscado…)"></label></div>`,
      ok: { label: "Ponerla", callback: (_e, b) => b.form.propia.value.trim() || b.form.idea.value }, rejectClose: false
    });
    if (!r) return false;
    await HANDLERS._ponerTara(estado, actor, r);
  },

  async "tara-fija"(estado, actor) { await HANDLERS._ponerTara(estado, actor, estado.ev.taraFija); },

  async _ponerTara(estado, actor, tara) {
    if (actor.system.tarasTemporales.length < 3) {
      if (actor.isOwner) await actor.update({ "system.tarasTemporales": [...actor.system.tarasTemporales, tara] });
      else emitirSocket({ accion: "actualizarActor", actorUuid: actor.uuid, cambios: { "system.tarasTemporales": [...actor.system.tarasTemporales, tara] } });
      estado.historial.push(`${actor.name} gana la tara temporal «${tara}».`);
    } else {
      estado.historial.push(`${actor.name} ya tiene tres taras temporales: «${tara}» obliga a pasar una a permanente (desde su ficha).`);
    }
    estado.desastreResuelto = true;
  },

  async "desastre-calidad"(estado, actor) {
    if (estado.movida === "defenderse") {
      const r = await actor.degradarProteccion();
      estado.historial.push(r ? `${r.nombre} pierde un punto de Protección (queda en ${r.proteccionRestante}).` : `${actor.name} no lleva protección que estropear.`);
    } else {
      const item = estado.arma ? actor.items.get(estado.arma.id) : null;
      const r = await item?.degradarCalidad();
      estado.historial.push(r ? `${item.name} pierde un punto de Calidad${r.roto ? ": se rompe" : ""}.` : "El objeto que usaba pierde un punto de Calidad (apúntalo en el inventario).");
    }
    estado.desastreResuelto = true;
  },

  async cobertura(estado, actor) { await actor.update({ "system.cobertura": 3 }); estado.cobertura = true; estado.historial.push(`${actor.name} se cubre: Protección 3 mientras nadie se mueva.`); }
};

export function escucharChat() {
  alRenderizarMensaje((mensaje, html) => {
    const estado = mensaje.flags?.[ID]?.chequeo;
    if (!estado) return;
    html.querySelectorAll("[data-am]").forEach(b => b.addEventListener("click", async ev => {
      ev.preventDefault();
      b.disabled = true;
      try {
        const copia = foundry.utils.deepClone(estado);
        const actor = await fromUuid(copia.actorUuid);
        const r = await HANDLERS[b.dataset.am]?.(copia, actor);
        if (r !== false && r?.constructor?.name !== "Notification") await guardar(mensaje, copia);
      } finally { b.disabled = false; }
    }));
  });
}
