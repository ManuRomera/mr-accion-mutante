/**
 * Asistente Ranciapocalíptico de Creación de Pejotas paso a paso (Capítulo 1, págs. 10–20).
 */
import { ApplicationV2, esc } from "../compat.mjs";
import { ConMemoria } from "../memoria.mjs";
import { CONCEPTOS, INEPTITUDES, ORDEN_INEPTITUDES, EXTRAS_INICIALES } from "../datos.mjs";

export class AsistentePejota extends ConMemoria(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    classes: ["mr-accion-mutante", "am-hoja", "am-asistente"],
    position: { width: 680, height: 740 },
    window: { title: "Creador Ranciapocalíptico de Pejotas", resizable: true, icon: "fa-solid fa-wand-magic-sparkles" }
  };

  constructor(actor, options = {}) {
    super({ ...options, memoria: `asistente.${actor?.id ?? "nuevo"}` });
    this.actor = actor;
    const c0 = CONCEPTOS[0];
    this.estado = {
      conceptoClave: c0.clave,
      nombre: actor?.name || c0.motes[0],
      mote: actor?.system?.mote || c0.motes[0],
      lugarNacimiento: c0.lugares[0],
      residencia: "Neobilbao",
      quieresCargarte: "A los pijos de los Orujo y los Gordobil",
      jugariasPellejo: "Por mis colegas del comando y un bocata de panceta",
      cita: c0.cita,
      ineptitudes: { torpeza: 50, debilidad: 50, estupidez: 50, asocialidad: 50 },
      flipadas: {
        torpeza: c0.flipadasSugeridas.torpeza[0],
        debilidad: c0.flipadasSugeridas.debilidad[0],
        estupidez: c0.flipadasSugeridas.estupidez[0],
        asocialidad: c0.flipadasSugeridas.asocialidad[0]
      },
      tara1: c0.tarasSugeridas[0] || "Tuerto",
      tara2: c0.tarasSugeridas[1] || "Bocachancla",
      extra1: "salud-extra",
      extra2: "puteo-extra",
      ineptitudReducir: c0.ineptitudDestacada
    };
  }

  static abrir(actor) {
    return new AsistentePejota(actor).render({ force: true });
  }

  get conceptoActual() {
    return CONCEPTOS.find(c => c.clave === this.estado.conceptoClave) ?? CONCEPTOS[0];
  }

  async _renderHTML() {
    const e = this.estado;
    const c = this.conceptoActual;
    const sumaInep = ORDEN_INEPTITUDES.reduce((acc, k) => acc + (Number(e.ineptitudes[k]) || 0), 0);
    const restantes = 200 - sumaInep;

    const opcionesConcepto = CONCEPTOS.map(x =>
      `<option value="${x.clave}" ${x.clave === e.conceptoClave ? "selected" : ""}>${esc(x.nombre)} (Pasta base: ${x.pastaInicial} ecus · Destaca: ${INEPTITUDES[x.ineptitudDestacada].nombre})</option>`
    ).join("");

    const filasIneptitud = ORDEN_INEPTITUDES.map(k => {
      const info = INEPTITUDES[k];
      const destacada = c.ineptitudDestacada === k;
      return `<div class="am-asist-inep ${destacada ? "destacada" : ""}">
        <label>
          <span><i class="${info.icono}" inert></i> <b>${info.nombre}</b> ${destacada ? `<small class="am-tag-dano">Sugerida por concepto</small>` : ""}</span>
          <input type="number" data-campo-inep="${k}" value="${e.ineptitudes[k]}" min="15" max="85" step="5"> %
        </label>
        <label class="am-campo">
          <span>Flipada inicial de ${info.nombre}</span>
          <input type="text" data-campo-flipada="${k}" value="${esc(e.flipadas[k])}">
        </label>
      </div>`;
    }).join("");

    const opcionesExtras = EXTRAS_INICIALES.map(ex =>
      `<option value="${ex.clave}">${esc(ex.nombre)} — ${esc(ex.descripcion)}</option>`
    ).join("");

    return `<div class="am-ficha-contenedor am-asistente-cuerpo">
      <div class="am-subbloque">
        <h3>1 · Elige tu Concepto de Engendro (18 Conceptos del Manual)</h3>
        <div class="am-grid-2">
          <label class="am-campo">
            <span>Concepto oficial</span>
            <select data-accion="cambiar-concepto">${opcionesConcepto}</select>
          </label>
          <div style="display:flex;align-items:flex-end">
            <button type="button" class="am-btn am-btn-secundario" data-accion="rellenar-sugerencias" style="width:100%">
              <i class="fa-solid fa-dice" inert></i> Cargar sugerencias del concepto
            </button>
          </div>
        </div>
        <div class="am-grid-3" style="margin-top:6px">
          <label class="am-campo"><span>Nombre</span><input type="text" data-campo="nombre" value="${esc(e.nombre)}"></label>
          <label class="am-campo"><span>Mote</span><input type="text" data-campo="mote" value="${esc(e.mote)}"></label>
          <label class="am-campo"><span>Lugar de nacimiento</span><input type="text" data-campo="lugarNacimiento" value="${esc(e.lugarNacimiento)}"></label>
        </div>
        <div class="am-grid-2" style="margin-top:6px">
          <label class="am-campo"><span>¿A quién quieres cargarte?</span><input type="text" data-campo="quieresCargarte" value="${esc(e.quieresCargarte)}"></label>
          <label class="am-campo"><span>¿Por quién te jugarías el pellejo?</span><input type="text" data-campo="jugariasPellejo" value="${esc(e.jugariasPellejo)}"></label>
        </div>
        <label class="am-campo" style="margin-top:6px"><span>Cita célebre</span><input type="text" data-campo="cita" value="${esc(e.cita)}"></label>
      </div>

      <div class="am-subbloque">
        <div class="am-titulo-bloque-flex">
          <h3>2 · Reparte 200 puntos porcentuales en Ineptitudes y elige 4 Flipadas</h3>
          <span class="am-pildora ${restantes === 0 ? "am-pildora-exito" : "am-pildora-peligro"}">
            Suma: ${sumaInep} / 200 % (${restantes === 0 ? "¡Clavao!" : `Faltan ${restantes} %`})
          </span>
        </div>
        <div class="am-grid-2">${filasIneptitud}</div>
      </div>

      <div class="am-subbloque">
        <h3>3 · Taras Permanentes (1 o 2) y 2 Extras Iniciales (pág. 19)</h3>
        <div class="am-grid-2">
          <label class="am-campo"><span>Tara permanente 1</span><input type="text" data-campo="tara1" value="${esc(e.tara1)}"></label>
          <label class="am-campo"><span>Tara permanente 2 (opcional)</span><input type="text" data-campo="tara2" value="${esc(e.tara2)}"></label>
        </div>
        <div class="am-grid-2" style="margin-top:6px">
          <label class="am-campo"><span>Extra inicial 1</span><select data-campo="extra1">${opcionesExtras}</select></label>
          <label class="am-campo"><span>Extra inicial 2</span><select data-campo="extra2">${opcionesExtras}</select></label>
        </div>
      </div>

      <div class="am-acciones-pie">
        <button type="button" class="am-btn am-btn-primario" data-accion="aplicar-creacion">
          <i class="fa-solid fa-skull-crossbones" inert></i> ¡Aplicar al Pejota (${c.pastaInicial} ecus base)!
        </button>
      </div>
    </div>`;
  }

  _replaceHTML(html, contenido) {
    contenido.innerHTML = html;
    const e = this.estado;
    contenido.querySelector('[data-campo="extra1"]').value = e.extra1;
    contenido.querySelector('[data-campo="extra2"]').value = e.extra2;

    contenido.querySelectorAll("[data-campo]").forEach(el => {
      el.addEventListener("change", () => { e[el.dataset.campo] = el.value; });
    });

    contenido.querySelectorAll("[data-campo-inep]").forEach(el => {
      el.addEventListener("change", () => {
        e.ineptitudes[el.dataset.campoInep] = Number(el.value) || 50;
        this.render();
      });
    });

    contenido.querySelectorAll("[data-campo-flipada]").forEach(el => {
      el.addEventListener("change", () => { e.flipadas[el.dataset.campoFlipada] = el.value; });
    });

    contenido.querySelector('[data-accion="cambiar-concepto"]')?.addEventListener("change", ev => {
      e.conceptoClave = ev.target.value;
      this.#cargarSugerenciasConcepto();
      this.render();
    });

    contenido.querySelector('[data-accion="rellenar-sugerencias"]')?.addEventListener("click", () => {
      this.#cargarSugerenciasConcepto();
      this.render();
    });

    contenido.querySelector('[data-accion="aplicar-creacion"]')?.addEventListener("click", () => this.#guardarEnActor());
  }

  #cargarSugerenciasConcepto() {
    const c = this.conceptoActual;
    const e = this.estado;
    e.mote = c.motes[Math.floor(Math.random() * c.motes.length)];
    e.lugarNacimiento = c.lugares[Math.floor(Math.random() * c.lugares.length)];
    e.cita = c.cita;
    e.tara1 = c.tarasSugeridas[0] ?? "Tuerto";
    e.tara2 = c.tarasSugeridas[1] ?? "";
    for (const k of ORDEN_INEPTITUDES) {
      e.flipadas[k] = c.flipadasSugeridas[k]?.[0] ?? "";
      e.ineptitudes[k] = k === c.ineptitudDestacada ? 65 : 45;
    }
  }

  async #guardarEnActor() {
    if (!this.actor) return;
    const e = this.estado;
    const c = this.conceptoActual;
    const inep = { ...e.ineptitudes };
    let pasta = c.pastaInicial;
    let puteoMax = 1;
    let graveMax = 4;
    let criticoMax = 3;
    const extrasElegidos = [e.extra1, e.extra2];

    for (const ex of extrasElegidos) {
      if (ex === "reducir-ineptitud") inep[c.ineptitudDestacada] = Math.max(10, inep[c.ineptitudDestacada] - 5);
      if (ex === "puteo-extra") puteoMax += 1;
      if (ex === "mucha-pasta") pasta += 5000;
      if (ex === "salud-extra") {
        if (graveMax === 4) graveMax = 5;
        else criticoMax = 4;
      }
    }

    const tarasPerm = [e.tara1.trim(), e.tara2.trim()].filter(Boolean);
    const nombresExtras = extrasElegidos.map(cl => EXTRAS_INICIALES.find(x => x.clave === cl)?.nombre ?? cl);

    await this.actor.update({
      name: e.nombre.trim() || this.actor.name,
      "system.mote": e.mote.trim(),
      "system.concepto": c.nombre,
      "system.cita": e.cita.trim(),
      "system.lugarNacimiento": e.lugarNacimiento.trim(),
      "system.residencia": e.residencia.trim(),
      "system.quieresCargarte": e.quieresCargarte.trim(),
      "system.jugariasPellejo": e.jugariasPellejo.trim(),
      "system.ineptitudes": inep,
      "system.flipadas": {
        torpeza: [e.flipadas.torpeza].filter(Boolean),
        debilidad: [e.flipadas.debilidad].filter(Boolean),
        estupidez: [e.flipadas.estupidez].filter(Boolean),
        asocialidad: [e.flipadas.asocialidad].filter(Boolean)
      },
      "system.tarasPermanentes": tarasPerm,
      "system.pasta": pasta,
      "system.puteo.value": puteoMax,
      "system.puteo.max": puteoMax,
      "system.salud.grave.max": graveMax,
      "system.salud.critico.max": criticoMax,
      "system.extras": nombresExtras
    });

    ui.notifications.info(`¡Pejota «${this.actor.name}» (${c.nombre}) creado y listo para sembrar el caos!`);
    await this.close();
  }
}
