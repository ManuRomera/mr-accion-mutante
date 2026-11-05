/**
 * Hoja de Vehículo Terrestre y Nave Espacial para MR- Acción Mutante (págs. 83–87 y 120–122).
 */
import { ActorSheetV2, DialogV2, esc } from "../compat.mjs";
import { ConMemoria } from "../memoria.mjs";
import { dialogoChequeo } from "../chat.mjs";

export class HojaVehiculo extends ConMemoria(ActorSheetV2) {
  static SCROLL_MEMORIA = [".am-cuerpo"];

  static DEFAULT_OPTIONS = {
    classes: ["mr-accion-mutante", "am-hoja", "am-hoja-vehiculo"],
    position: { width: 640, height: 640 },
    window: { resizable: true, icon: "fa-solid fa-shuttle-space" }
  };

  async _renderHTML() {
    const actor = this.document;
    const sys = actor.system;

    let casillasEstructura = "";
    for (let i = 1; i <= sys.salud.max; i++) {
      const marcada = i <= sys.salud.marcadas;
      casillasEstructura += `<button type="button" class="am-casilla-salud ${marcada ? "marcada" : ""}" data-accion="casilla-estructura" data-valor="${i}" title="Estructura ${i}/${sys.salud.max}">
        <i class="fa-solid ${marcada ? "fa-burst" : "fa-gear"}" inert></i>
      </button>`;
    }

    const flipadasHtml = (sys.flipadas ?? []).map((f, idx) => `
      <div class="am-chip-item am-chip-flipada">
        <span><i class="fa-solid fa-bolt" inert></i> ${esc(f)}</span>
        <button type="button" class="am-chip-borrar" data-accion="borrar-flipada" data-idx="${idx}"><i class="fa-solid fa-xmark" inert></i></button>
      </div>`).join("");

    const tarasHtml = (sys.taras ?? []).map((t, idx) => `
      <div class="am-chip-item am-chip-tara-perm">
        <span><i class="fa-solid fa-wrench" inert></i> ${esc(t)}</span>
        <button type="button" class="am-chip-borrar" data-accion="borrar-tara" data-idx="${idx}"><i class="fa-solid fa-xmark" inert></i></button>
      </div>`).join("");

    return `<div class="am-ficha-contenedor">
      <div class="am-barra-herramientas">
        <div class="am-barra-izq">
          <span class="am-sello-sistema">${sys.subtipo === "espacial" ? "NAVE ESPACIAL" : "VEHÍCULO TERRESTRE"}</span>
          <span class="am-pildora">Precariedad P${sys.precariedad} · Leñazo ${sys.lenazoParcial}/${sys.lenazoTotal}</span>
          ${sys.esconado ? `<span class="am-pildora am-pildora-kaput">¡ESCOÑADO!</span>` : ""}
        </div>
        <div class="am-barra-der">
          <button type="button" class="am-btn-herramienta" data-accion="movida-viajar"><i class="fa-solid fa-route" inert></i> Viajar</button>
          <button type="button" class="am-btn-herramienta" data-accion="movida-riesgo"><i class="fa-solid fa-gauge-high" inert></i> Conducción de riesgo / Mamporros</button>
        </div>
      </div>

      <header class="am-cabecera-pejota">
        <div class="am-retrato-marco">
          <img src="${esc(actor.img)}" alt="${esc(actor.name)}" data-accion="cambiar-imagen">
        </div>
        <div class="am-datos-cabecera">
          <div class="am-grid-2">
            <label class="am-campo">
              <span>Nombre del Vehículo o Nave</span>
              <input type="text" name="name" value="${esc(actor.name)}">
            </label>
            <label class="am-campo">
              <span>Categoría</span>
              <select name="system.subtipo">
                <option value="terrestre" ${sys.subtipo === "terrestre" ? "selected" : ""}>Vehículo terrestre / aerodeslizador</option>
                <option value="espacial" ${sys.subtipo === "espacial" ? "selected" : ""}>Nave espacial</option>
              </select>
            </label>
          </div>
          <div class="am-grid-3">
            <label class="am-campo"><span>Precariedad (P)</span><input type="number" name="system.precariedad" value="${sys.precariedad}" min="1" max="10"></label>
            <label class="am-campo"><span>Leñazo Parcial</span><input type="number" name="system.lenazoParcial" value="${sys.lenazoParcial}" min="0" max="15"></label>
            <label class="am-campo"><span>Leñazo Total</span><input type="number" name="system.lenazoTotal" value="${sys.lenazoTotal}" min="0" max="20"></label>
          </div>
          <div class="am-grid-3">
            <label class="am-campo"><span>Ocupantes</span><input type="text" name="system.ocupantes" value="${esc(sys.ocupantes)}"></label>
            <label class="am-campo"><span>Calidad (1–3)</span><input type="number" name="system.calidad" value="${sys.calidad}" min="1" max="3"></label>
            <label class="am-campo"><span>Valor (Ecus)</span><input type="number" name="system.precio" value="${sys.precio}" min="0" step="500"></label>
          </div>
        </div>
      </header>

      <section class="am-salud-pnj-barra">
        <div class="am-salud-pnj-top">
          <span><b>ESTRUCTURA</b> (${sys.salud.value} intactos / ${sys.salud.max} máx.)</span>
          <label>Estructura máx.: <input type="number" name="system.salud.max" value="${sys.salud.max}" min="1" max="30" style="width:56px"></label>
        </div>
        <div class="am-casillas-fila">${casillasEstructura}</div>
      </section>

      <div class="am-cuerpo">
        <div class="am-dos-columnas">
          <div class="am-subbloque">
            <div class="am-titulo-bloque-flex">
              <h3><i class="fa-solid fa-bolt" inert></i> Flipadas y Armas de a bordo</h3>
              <button type="button" class="am-btn-mini" data-accion="anadir-flipada"><i class="fa-solid fa-plus" inert></i></button>
            </div>
            <div class="am-chips-wrap">${flipadasHtml || `<span class="am-vacio">Sin flipadas</span>`}</div>
          </div>

          <div class="am-subbloque">
            <div class="am-titulo-bloque-flex">
              <h3><i class="fa-solid fa-wrench" inert></i> Taras y Achaques</h3>
              <button type="button" class="am-btn-mini" data-accion="anadir-tara"><i class="fa-solid fa-plus" inert></i></button>
            </div>
            <div class="am-chips-wrap">${tarasHtml || `<span class="am-vacio">Sin taras</span>`}</div>
          </div>
        </div>

        <label class="am-campo" style="margin-top:8px">
          <span>Descripción, bodega de carga y notas</span>
          <textarea name="system.notas" rows="4">${esc(sys.notas)}</textarea>
        </label>
      </div>
    </div>`;
  }

  _replaceHTML(html, contenido) {
    contenido.innerHTML = html;
    const actor = this.document;

    contenido.querySelectorAll("input[name], textarea[name], select[name]").forEach(el => {
      el.addEventListener("change", () => {
        const val = el.type === "number" ? Number(el.value) : el.value;
        actor.update({ [el.name]: val });
      });
    });

    contenido.querySelectorAll("[data-accion]").forEach(el => {
      el.addEventListener("click", ev => {
        ev.preventDefault();
        this.#accion(el.dataset.accion, el);
      });
    });
  }

  async #accion(accion, el) {
    const actor = this.document;
    const sys = actor.system;

    if (accion === "cambiar-imagen") {
      return new (foundry.applications?.apps?.FilePicker?.implementation ?? FilePicker)({
        type: "image", current: actor.img, callback: path => actor.update({ img: path })
      }).browse();
    }
    if (accion === "casilla-estructura") {
      const v = Number(el.dataset.valor);
      const nuevo = v === sys.salud.marcadas ? v - 1 : v;
      await actor.update({ "system.salud.marcadas": Math.max(0, nuevo) });
    }
    if (accion === "movida-viajar" || accion === "movida-riesgo") {
      const piloto = game.user.character ?? game.actors.find(a => a.type === "pejota" && a.isOwner);
      return dialogoChequeo(piloto, {
        movidaClave: accion === "movida-viajar" ? "viajar" : "conduccion-riesgo",
        ineptitud: "torpeza",
        precariedadBase: sys.precariedad,
        danoParcialFijo: sys.lenazoParcial,
        danoTotalFijo: sys.lenazoTotal
      });
    }
    if (accion === "anadir-flipada" || accion === "anadir-tara") {
      const esTara = accion === "anadir-tara";
      const txt = await DialogV2.prompt({
        window: { title: esTara ? "Añadir Tara al Vehículo" : "Añadir Flipada al Vehículo" },
        content: `<div class="mr-accion-mutante"><input type="text" name="txt" autofocus></div>`,
        ok: { label: "Añadir", callback: (_e, b) => b.form.txt.value.trim() },
        rejectClose: false
      });
      if (!txt) return;
      const campo = esTara ? "taras" : "flipadas";
      await actor.update({ [`system.${campo}`]: [...(sys[campo] ?? []), txt] });
    }
    if (accion === "borrar-flipada" || accion === "borrar-tara") {
      const campo = accion === "borrar-tara" ? "taras" : "flipadas";
      const lista = [...(sys[campo] ?? [])];
      lista.splice(Number(el.dataset.idx), 1);
      await actor.update({ [`system.${campo}`]: lista });
    }
  }
}
