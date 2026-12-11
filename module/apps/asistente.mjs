/**
 * Creador de pejotas, siguiendo el capítulo 2 del manual: concepto, trasfondo, 200 puntos de ineptitudes,
 * una tara permanente, una flipada por ineptitud y lo que da el concepto (pasta, extras, puteo).
 */
import { ApplicationV2, esc } from "../compat.mjs";
import { ConMemoria } from "../memoria.mjs";
import { crearActor } from "../mesa.mjs";
import { CONCEPTOS, TARAS, FLIPADAS, INEPTITUDES, ORDEN_INEPTITUDES } from "../datos.mjs";

const PASOS = ["Concepto", "Trasfondo", "Ineptitudes", "Tara", "Flipadas", "Listo"];

export class AsistentePejota extends ConMemoria(ApplicationV2) {
  static MEMORIA = "asistente";
  static DEFAULT_OPTIONS = {
    classes: ["mr-accion-mutante", "am-asistente"],
    position: { width: 820, height: 760 },
    window: { title: "Creador de pejotas", resizable: true, icon: "fa-solid fa-wand-magic-sparkles" },
    actions: { paso: AsistentePejota.#paso, concepto: AsistentePejota.#concepto, idea: AsistentePejota.#idea, crear: AsistentePejota.#crear }
  };

  static abrir(actor) { return new AsistentePejota({ actor }).render({ force: true }); }

  constructor(opciones = {}) {
    super(opciones);
    this.actor = opciones.actor ?? null;
    const s = this.actor?.system;
    this.datos = {
      paso: 0, concepto: s?.concepto ?? "", nombre: this.actor?.name ?? "", mote: s?.mote ?? "", cita: s?.cita ?? "",
      lugarNacimiento: s?.lugarNacimiento ?? "", residencia: s?.residencia ?? "", quieresCargarte: s?.quieresCargarte ?? "", jugariasPellejo: s?.jugariasPellejo ?? "",
      ineptitudes: s ? { ...s.ineptitudes } : { torpeza: 50, debilidad: 50, estupidez: 50, asocialidad: 50 },
      tara: "", taraInep: "", flipadas: { torpeza: "", debilidad: "", estupidez: "", asocialidad: "" }
    };
  }

  get concepto() { return CONCEPTOS.find(c => c.nombre === this.datos.concepto) ?? null; }

  async _renderHTML() {
    const d = this.datos, c = this.concepto, paso = d.paso;
    const nav = `<nav class="am-pestanas">${PASOS.map((p, i) => `<a data-action="paso" data-ir="${i}" class="${i === paso ? "active" : ""}"><b class="am-titular">${i + 1}</b> ${p}</a>`).join("")}</nav>`;
    let cuerpo = "";
    if (paso === 0) {
      cuerpo = `<p class="am-ayuda-movida">El concepto resume en una frase a qué se dedica tu pejota. Puedes inventarte otro: escríbelo en el paso siguiente.</p>
      <div class="am-rejilla" style="grid-template-columns:repeat(auto-fill,minmax(11rem,1fr))">${CONCEPTOS.map(x => `<button type="button" class="am-opcion" data-action="concepto" data-nombre="${esc(x.nombre)}" style="${x.nombre === d.concepto ? "background:var(--am-negro);color:#fff" : ""}">
        <b>${esc(x.nombre)}</b><small>${x.pasta} ecus · ${x.destacada.map(k => INEPTITUDES[k].nombre).join(" o ") || "a elegir"}</small></button>`).join("")}</div>
      ${c ? `<div class="am-seccion" style="margin-top:.8rem"><h2 class="am-banda">${esc(c.nombre)}</h2><p class="am-mano">«${esc(c.cita)}»</p><p>${esc(c.descripcion)}</p>
        <p><b>Motes:</b> ${esc(c.motes.join(", "))} · <b>Lugar de nacimiento:</b> ${esc(c.lugares)}</p><p><b>Extras:</b> ${esc(c.extras)}</p></div>` : ""}`;
    } else if (paso === 1) {
      const campo = (k, etq, ayuda) => `<label><span class="am-etiqueta">${etq}</span><input class="am-linea" type="text" name="${k}" value="${esc(d[k])}" placeholder="${esc(ayuda)}"></label>`;
      cuerpo = `<div class="am-campos">${campo("nombre", "Nombre", "Como le conoce su madre")}${campo("mote", "Mote", c?.motes.join(", ") ?? "")}${campo("concepto", "Concepto", "Uno de los del manual o uno propio")}</div>
        ${campo("cita", "Cita", c?.cita ?? "Una frase que lo defina")}
        <div class="am-campos">${campo("lugarNacimiento", "Lugar de nacimiento", c?.lugares ?? "")}${campo("residencia", "Residencia habitual", "")}</div>
        <div class="am-campos">${campo("quieresCargarte", "¿A quién quieres cargarte?", "Un opresor, una corporación…")}${campo("jugariasPellejo", "¿Por quién te jugarías el pellejo?", "")}</div>
        <p class="am-ayuda-movida">Estos rasgos de trasfondo valen como flipada una vez por aventura si la ficción lo justifica.</p>`;
    } else if (paso === 2) {
      const total = ORDEN_INEPTITUDES.reduce((n, k) => n + Number(d.ineptitudes[k]), 0);
      cuerpo = `<p class="am-ayuda-movida">Reparte <b>200 puntos</b> entre las cuatro ineptitudes. Lo normal es entre 30 y 70 %: cuanto más alto, más inepto. La ineptitud destacada del concepto es la más baja.${c?.destacada.length ? ` Para ${esc(c.nombre)}: <b>${c.destacada.map(k => INEPTITUDES[k].nombre).join(" o ")}</b>.` : ""}</p>
        <div class="am-ineptitudes">${ORDEN_INEPTITUDES.map(k => `<div class="am-inep" style="grid-template-columns:9rem 5rem minmax(0,1fr)">
          <div><b class="am-titular" style="font-size:1.1rem">${INEPTITUDES[k].nombre}</b><br><small>${INEPTITUDES[k].descripcion}</small></div>
          <div class="am-inep-valor"><input type="number" name="inep.${k}" value="${d.ineptitudes[k]}" min="1" max="100"><small>%</small></div>
          <input type="range" name="rango.${k}" value="${d.ineptitudes[k]}" min="1" max="100" style="align-self:center;accent-color:#b3191f"></div>`).join("")}</div>
        <div class="am-resumen-p" style="margin-top:.6rem"><span class="am-gordo">${total}</span><span class="am-desglose">${total === 200 ? "Reparto perfecto." : total > 200 ? `Te sobran ${total - 200} puntos.` : `Te faltan ${200 - total} puntos.`}</span></div>`;
    } else if (paso === 3) {
      const peor = ORDEN_INEPTITUDES.reduce((a, k) => (d.ineptitudes[k] > d.ineptitudes[a] ? k : a), "torpeza");
      const sug = c ? c.taras.map(t => `<button type="button" class="am-chip" data-action="idea" data-tipo="tara" data-texto="${esc(t.nombre)}" data-inep="${t.ineptitud}">${esc(t.nombre)} <small>(${INEPTITUDES[t.ineptitud].corto})</small></button>`).join("") : "";
      cuerpo = `<p class="am-ayuda-movida">Una tara permanente: lo habitual es que vaya con tu ineptitud más alta (${INEPTITUDES[peor].nombre}), pero vale cualquiera que encaje. Los demás pueden marcártela pagando puteo para joderte una tirada.</p>
        <div class="am-campos"><label><span class="am-etiqueta">Tu tara</span><input class="am-linea" type="text" name="tara" value="${esc(d.tara)}" placeholder="Escríbela o elige abajo"></label>
          <label><span class="am-etiqueta">Junto a</span><select class="am-select" name="taraInep">${ORDEN_INEPTITUDES.map(k => `<option value="${k}" ${(d.taraInep || peor) === k ? "selected" : ""}>${INEPTITUDES[k].nombre}</option>`).join("")}</select></label></div>
        ${sug ? `<h2 class="am-subtitulo">Las de ${esc(c.nombre)}</h2><div class="am-chips">${sug}</div>` : ""}
        <h2 class="am-subtitulo">Ideas del manual</h2>${ORDEN_INEPTITUDES.map(k => `<p><b>${INEPTITUDES[k].nombre}:</b> ${TARAS.filter(t => t.ineptitud === k).map(t => `<span data-tooltip="${esc(t.descripcion)}">${esc(t.categoria)}</span> (${t.ejemplos.map(e => `<a data-action="idea" data-tipo="tara" data-texto="${esc(e)}" data-inep="${k}">${esc(e)}</a>`).join(", ")})`).join(" · ")}</p>`).join("")}`;
    } else if (paso === 4) {
      cuerpo = `<p class="am-ayuda-movida">Una flipada por ineptitud: algo que se le da especialmente bien. Ni tan genérica que valga para todo ni tan concreta que no salga nunca. Si no se te ocurre, déjala en blanco y la decides en la primera sesión.</p>
        <div class="am-ineptitudes">${ORDEN_INEPTITUDES.map(k => {
          const del = c?.flipadas.filter(f => f.ineptitud === k).map(f => `<button type="button" class="am-chip" data-action="idea" data-tipo="flipada" data-inep="${k}" data-texto="${esc(f.nombre)}">${esc(f.nombre)}</button>`).join("") ?? "";
          const ideas = FLIPADAS.filter(f => f.ineptitud === k).map(f => f.ejemplos.slice(0, 3).map(e => `<a data-action="idea" data-tipo="flipada" data-inep="${k}" data-texto="${esc(e)}">${esc(e)}</a>`).join(", ")).join(" · ");
          return `<div class="am-inep" style="grid-template-columns:9rem minmax(0,1fr)"><b class="am-titular" style="font-size:1.05rem">${INEPTITUDES[k].nombre}</b>
            <div><input class="am-linea" type="text" name="flip.${k}" value="${esc(d.flipadas[k])}" placeholder="Su flipada de ${INEPTITUDES[k].nombre.toLowerCase()}">
            <div class="am-chips" style="margin-top:.3rem">${del}</div><small>${ideas}</small></div></div>`;
        }).join("")}</div>`;
    } else {
      const puteoExtra = Number(c?.extras.match(/(\d+) puntos? de puteo/)?.[1] ?? (c?.extras.includes("1 punto de puteo") ? 1 : 0)) || 0;
      cuerpo = `<div class="am-seccion"><h2 class="am-banda">${esc(d.nombre || "Pejota sin nombre")}${d.mote ? ` «${esc(d.mote)}»` : ""}</h2>
        <p><b>Concepto:</b> ${esc(d.concepto || "—")} · <b>Pasta:</b> ${c?.pasta ?? 0} ecus · <b>Puteo:</b> ${1 + puteoExtra} · <b>Salud:</b> 5 leves, 4 graves, 3 críticas</p>
        <p>${ORDEN_INEPTITUDES.map(k => `<b>${INEPTITUDES[k].nombre}</b> ${d.ineptitudes[k]} % (${esc(d.flipadas[k] || "sin flipada")})`).join(" · ")}</p>
        <p><b>Tara permanente:</b> ${esc(d.tara || "—")}</p>
        ${c ? `<p><b>Extras del concepto (gratis):</b> ${esc(c.extras)}</p><p class="am-ayuda-movida">Los extras que añaden Salud o puteo hay que aplicarlos a mano en la ficha si no salen aquí. Antes de la primera sesión puedes comprar equipo con tu pasta: arrástralo desde el compendio «Equipo y arsenal».</p>` : ""}
      </div>`;
    }
    const pie = `<div class="am-pie"><span class="am-pie-info">Paso ${paso + 1} de ${PASOS.length}</span>
      ${paso > 0 ? `<button type="button" class="am-boton am-claro" data-action="paso" data-ir="${paso - 1}"><i class="fa-solid fa-arrow-left" inert></i><span>Atrás</span></button>` : ""}
      ${paso < PASOS.length - 1 ? `<button type="button" class="am-boton am-rojo" data-action="paso" data-ir="${paso + 1}"><span>Siguiente</span><i class="fa-solid fa-arrow-right" inert></i></button>`
        : `<button type="button" class="am-boton am-rojo" data-action="crear"><i class="fa-solid fa-check" inert></i><span>${this.actor ? "Volcar en la ficha" : "Crear el pejota"}</span></button>`}</div>`;
    return `<div style="display:flex;flex-direction:column;min-height:100%">${nav}<div class="am-dialogo-cuerpo" style="flex:1">${cuerpo}</div>${pie}</div>`;
  }

  _replaceHTML(html, contenido) {
    contenido.innerHTML = html;
    contenido.addEventListener("input", ev => this.#leer(ev.target));
  }

  #leer(el) {
    const d = this.datos, n = el.name;
    if (!n) return;
    if (n.startsWith("inep.") || n.startsWith("rango.")) {
      const k = n.split(".")[1];
      d.ineptitudes[k] = Math.max(1, Math.min(100, Number(el.value) || 1));
      const par = this.element.querySelector(`[name="${n.startsWith("inep.") ? "rango" : "inep"}.${k}"]`);
      if (par) par.value = d.ineptitudes[k];
      const total = ORDEN_INEPTITUDES.reduce((s, x) => s + Number(d.ineptitudes[x]), 0);
      const g = this.element.querySelector(".am-gordo"), t = this.element.querySelector(".am-resumen-p .am-desglose");
      if (g) g.textContent = total;
      if (t) t.textContent = total === 200 ? "Reparto perfecto." : total > 200 ? `Te sobran ${total - 200} puntos.` : `Te faltan ${200 - total} puntos.`;
    } else if (n.startsWith("flip.")) d.flipadas[n.split(".")[1]] = el.value;
    else d[n] = el.value;
  }

  static #paso(event, b) { this.datos.paso = Number(b.dataset.ir); this.render(); }

  static #concepto(event, b) {
    const c = CONCEPTOS.find(x => x.nombre === b.dataset.nombre);
    this.datos.concepto = c.nombre;
    if (!this.datos.cita) this.datos.cita = c.cita;
    this.render();
  }

  static #idea(event, b) {
    if (b.dataset.tipo === "tara") { this.datos.tara = b.dataset.texto; this.datos.taraInep = b.dataset.inep; }
    else this.datos.flipadas[b.dataset.inep] = b.dataset.texto;
    this.render();
  }

  static async #crear() {
    const d = this.datos, c = this.concepto;
    const total = ORDEN_INEPTITUDES.reduce((s, k) => s + Number(d.ineptitudes[k]), 0);
    if (total !== 200 && !(await foundry.applications.api.DialogV2.confirm({ window: { title: "Reparto" }, content: `<p>Las ineptitudes suman ${total}, no 200. ¿Crear igualmente?</p>`, rejectClose: false }))) return;
    const puteoExtra = Number(c?.extras.match(/(\d+) puntos? de puteo/)?.[1] ?? (c?.extras.includes("1 punto de puteo") ? 1 : 0)) || 0;
    const taraInep = d.taraInep || ORDEN_INEPTITUDES.reduce((a, k) => (d.ineptitudes[k] > d.ineptitudes[a] ? k : a), "torpeza");
    const system = {
      mote: d.mote, concepto: d.concepto, cita: d.cita, lugarNacimiento: d.lugarNacimiento, residencia: d.residencia,
      quieresCargarte: d.quieresCargarte, jugariasPellejo: d.jugariasPellejo, ineptitudes: d.ineptitudes,
      flipadas: Object.fromEntries(ORDEN_INEPTITUDES.map(k => [k, d.flipadas[k] ? [d.flipadas[k]] : []])),
      taras: Object.fromEntries(ORDEN_INEPTITUDES.map(k => [k, k === taraInep && d.tara ? [d.tara] : []])),
      puteo: { value: 1 + puteoExtra, max: 1 + puteoExtra }, pasta: c?.pasta ?? 0, extras: c?.extras ?? ""
    };
    const nombre = d.nombre || d.mote || "Pejota sin nombre";
    if (this.actor) await this.actor.update({ name: nombre, system });
    else (await crearActor({ name: nombre, type: "pejota", system }))?.sheet.render(true);
    this.close();
  }
}
