/**
 * Hoja de Penejota / Grupo de Enemigos / Bicho para MR- Acción Mutante.
 */
import { ActorSheetV2, DialogV2, esc } from "../compat.mjs";
import { ConMemoria } from "../memoria.mjs";
import { ajustarPuteoDejota } from "../mesa.mjs";
import { infoAmenaza } from "../reglas.mjs";

export class HojaPenejota extends ConMemoria(ActorSheetV2) {
  static COMPACTO = { width: 460, height: 520 };
  static SCROLL_MEMORIA = [".am-cuerpo"];

  static DEFAULT_OPTIONS = {
    classes: ["mr-accion-mutante", "am-hoja", "am-hoja-penejota"],
    position: { width: 640, height: 680 },
    window: { resizable: true, icon: "fa-solid fa-user-ninja" }
  };

  async _renderHTML() {
    const actor = this.document;
    const sys = actor.system;
    const esGrupo = sys.subtipo === "grupo";
    const mitadCaida = esGrupo && sys.salud.marcadas > Math.floor(sys.salud.max / 2);

    let casillasSalud = "";
    for (let i = 1; i <= sys.salud.max; i++) {
      const marcada = i <= sys.salud.marcadas;
      casillasSalud += `<button type="button" class="am-casilla-salud ${marcada ? "marcada" : ""}" data-accion="casilla-salud" data-valor="${i}" title="${esGrupo ? `Miembro ${i}/${sys.salud.max}` : `Salud ${i}/${sys.salud.max}`}">
        <i class="fa-solid ${marcada ? "fa-skull" : (esGrupo ? "fa-user" : "fa-heart")}" inert></i>
      </button>`;
    }

    const tarasHtml = (sys.taras ?? []).map((t, idx) => `
      <div class="am-chip-item am-chip-tara-perm">
        <button type="button" class="am-chip-usar" data-accion="marcar-tara-turno" data-nombre="${esc(t)}" title="Explotar esta tara (+2 a la P por la 1.ª, +1 por cada adicional en el turno)">
          <i class="fa-solid fa-crosshairs" inert></i> ${esc(t)}
        </button>
        <button type="button" class="am-chip-borrar" data-accion="borrar-tara" data-idx="${idx}"><i class="fa-solid fa-xmark" inert></i></button>
      </div>`).join("");

    const flipadasHtml = (sys.flipadas ?? []).map((f, idx) => `
      <div class="am-chip-item am-chip-flipada">
        <button type="button" class="am-chip-usar" data-accion="usar-flipada" data-nombre="${esc(f)}" title="Activar flipada del Penejota en el chat">
          <i class="fa-solid fa-bolt" inert></i> ${esc(f)}
        </button>
        <button type="button" class="am-chip-borrar" data-accion="borrar-flipada" data-idx="${idx}"><i class="fa-solid fa-xmark" inert></i></button>
      </div>`).join("");

    return `<div class="am-ficha-contenedor">
      <div class="am-barra-herramientas">
        <div class="am-barra-izq">
          <span class="am-sello-sistema">PENEJOTA / AMENAZA</span>
          <span class="am-pildora">${esc(sys.infoPF?.penejota ?? "Duro de pelar")}</span>
          ${sys.bonificadorTarasActual > 0 ? `<span class="am-pildora am-pildora-exito">+${sys.bonificadorTarasActual} P por Taras (${sys.tarasMarcadasTurno})</span>` : ""}
          ${mitadCaida ? `<span class="am-pildora am-pildora-peligro">¡>50 % del grupo caído (Moral)!</span>` : ""}
          ${sys.kaput ? `<span class="am-pildora am-pildora-kaput">¡FUERA DE COMBATE!</span>` : ""}
        </div>
        <div class="am-barra-der">
          <button type="button" class="am-btn-herramienta" data-accion="autocalcular" title="Recalcular daño (parcial/total) y Salud según la tabla oficial de PF y PM"><i class="fa-solid fa-calculator" inert></i> Tabla PF/PM</button>
          <button type="button" class="am-btn-herramienta" data-accion="compacto"><i class="fa-solid fa-compress" inert></i></button>
        </div>
      </div>

      <header class="am-cabecera-pejota">
        <div class="am-retrato-marco">
          <img src="${esc(actor.img)}" alt="${esc(actor.name)}" data-accion="cambiar-imagen">
        </div>
        <div class="am-datos-cabecera">
          <div class="am-grid-2">
            <label class="am-campo">
              <span>Nombre del Penejota / Grupo / Bicho</span>
              <input type="text" name="name" value="${esc(actor.name)}">
            </label>
            <label class="am-campo">
              <span>Tipo de amenaza</span>
              <select name="system.subtipo">
                <option value="individuo" ${sys.subtipo === "individuo" ? "selected" : ""}>Penejota individual</option>
                <option value="grupo" ${sys.subtipo === "grupo" ? "selected" : ""}>Grupo de enemigos (Salud = miembros)</option>
                <option value="bicho" ${sys.subtipo === "bicho" ? "selected" : ""}>Bicho / Monstruo mutante</option>
              </select>
            </label>
          </div>
          <div class="am-grid-2">
            <label class="am-campo">
              <span>Concepto / Rol</span>
              <input type="text" name="system.concepto" value="${esc(sys.concepto)}" placeholder="Ej. Líder sectario, Maderos estándar…">
            </label>
            <label class="am-campo">
              <span>Cita característica</span>
              <input type="text" name="system.cita" value="${esc(sys.cita)}" placeholder="«¡Trae pacá eso, joder!»">
            </label>
          </div>
        </div>
      </header>

      <section class="am-penejota-stats">
        <div class="am-stat-bloque">
          <h4><i class="fa-solid fa-fist-raised" inert></i> Precariedad Física (PF)</h4>
          <div class="am-grid-3">
            <label class="am-campo"><span>PF (1–10)</span><input type="number" name="system.pf" value="${sys.pf}" min="1" max="10"></label>
            <label class="am-campo"><span>Daño Parcial</span><input type="number" name="system.danoFisicoParcial" value="${sys.danoFisicoParcial}" min="0" max="15"></label>
            <label class="am-campo"><span>Daño Total</span><input type="number" name="system.danoFisicoTotal" value="${sys.danoFisicoTotal}" min="0" max="20"></label>
          </div>
        </div>

        <div class="am-stat-bloque">
          <h4><i class="fa-solid fa-brain" inert></i> Precariedad Mental (PM)</h4>
          <div class="am-grid-3">
            <label class="am-campo"><span>PM (1–10)</span><input type="number" name="system.pm" value="${sys.pm}" min="1" max="10"></label>
            <label class="am-campo"><span>Daño Parcial</span><input type="number" name="system.danoMentalParcial" value="${sys.danoMentalParcial}" min="0" max="15"></label>
            <label class="am-campo"><span>Daño Total</span><input type="number" name="system.danoMentalTotal" value="${sys.danoMentalTotal}" min="0" max="20"></label>
          </div>
        </div>
      </section>

      <section class="am-salud-pnj-barra">
        <div class="am-salud-pnj-top">
          <span><b>${esGrupo ? "MIEMBROS DEL GRUPO" : "SALUD"}</b> (${sys.salud.value} libres / ${sys.salud.max} máx.)</span>
          <div class="am-controles-linea">
            <label>Máx: <input type="number" name="system.salud.max" value="${sys.salud.max}" min="1" max="40" style="width:52px"></label>
            <label>Protección: <input type="number" name="system.proteccion" value="${sys.proteccion}" min="0" max="6" style="width:46px"></label>
            <label>Bonus Puteo: <input type="number" name="system.bonusPuteo" value="${sys.bonusPuteo}" min="0" max="10" style="width:46px"></label>
            ${sys.bonusPuteo > 0 ? `<button type="button" class="am-btn-mini am-btn-puteo" data-accion="sumar-bonus-puteo" title="Añadir el Bonus de puteo (+${sys.bonusPuteo}) de este Penejota a la reserva del Dejota">+${sys.bonusPuteo} al Dejota</button>` : ""}
            <label><input type="checkbox" name="system.defensaTotal" ${sys.defensaTotal ? "checked" : ""}> Defensa total (−2 P)</label>
          </div>
        </div>
        <div class="am-casillas-fila">${casillasSalud}</div>
      </section>

      <div class="am-cuerpo">
        <div class="am-dos-columnas">
          <div class="am-subbloque">
            <div class="am-titulo-bloque-flex">
              <h3><i class="fa-solid fa-crosshairs" inert></i> Taras (Marcadas este turno: ${sys.tarasMarcadasTurno})</h3>
              <div style="display:flex;gap:4px">
                ${sys.tarasMarcadasTurno > 0 ? `<button type="button" class="am-btn-mini" data-accion="limpiar-taras-turno" title="Fin de la acción del PNJ: reiniciar taras marcadas a 0">Limpiar (${sys.tarasMarcadasTurno})</button>` : ""}
                <button type="button" class="am-btn-mini" data-accion="anadir-tara"><i class="fa-solid fa-plus" inert></i></button>
              </div>
            </div>
            <div class="am-chips-wrap">${tarasHtml || `<span class="am-vacio">Sin taras definidas</span>`}</div>
          </div>

          <div class="am-subbloque">
            <div class="am-titulo-bloque-flex">
              <h3><i class="fa-solid fa-bolt" inert></i> Flipadas y Armamento</h3>
              <button type="button" class="am-btn-mini" data-accion="anadir-flipada"><i class="fa-solid fa-plus" inert></i></button>
            </div>
            <div class="am-chips-wrap">${flipadasHtml || `<span class="am-vacio">Sin flipadas definidas</span>`}</div>
          </div>
        </div>

        <label class="am-campo" style="margin-top:8px">
          <span>Descripción, tácticas y notas</span>
          <textarea name="system.biografia" rows="5">${esc(sys.biografia)}</textarea>
        </label>
      </div>
    </div>`;
  }

  _replaceHTML(html, contenido) {
    contenido.innerHTML = html;
    const actor = this.document;

    contenido.querySelectorAll("input[name], textarea[name], select[name]").forEach(el => {
      el.addEventListener("change", async () => {
        const val = el.type === "checkbox" ? el.checked : (el.type === "number" ? Number(el.value) : el.value);
        await actor.update({ [el.name]: val });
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

    if (accion === "compacto") return this.alternarCompacto();
    if (accion === "cambiar-imagen") {
      return new (foundry.applications?.apps?.FilePicker?.implementation ?? FilePicker)({
        type: "image", current: actor.img, callback: path => actor.update({ img: path })
      }).browse();
    }
    if (accion === "autocalcular") {
      const f = infoAmenaza(sys.pf);
      const m = infoAmenaza(sys.pm);
      await actor.update({
        "system.danoFisicoParcial": f.parcial,
        "system.danoFisicoTotal": f.total,
        "system.danoMentalParcial": m.parcial,
        "system.danoMentalTotal": m.total,
        ...(sys.subtipo !== "grupo" ? { "system.salud.max": f.saludPnj } : {})
      });
      ui.notifications.info(`Valores sincronizados con la tabla oficial (${f.penejota}: Daño ${f.parcial}/${f.total}, Salud ${f.saludPnj}).`);
    }
    if (accion === "casilla-salud") {
      const v = Number(el.dataset.valor);
      const nuevo = v === sys.salud.marcadas ? v - 1 : v;
      await actor.update({ "system.salud.marcadas": Math.max(0, nuevo) });
    }
    if (accion === "sumar-bonus-puteo") {
      const b = Number(sys.bonusPuteo) || 0;
      if (b <= 0) return;
      await ajustarPuteoDejota(b);
      ui.notifications.info(`+${b} Puntos de Puteo añadidos a la reserva del Dejota por ${actor.name}.`);
    }
    if (accion === "marcar-tara-turno") {
      const nuevas = (sys.tarasMarcadasTurno ?? 0) + 1;
      await actor.update({ "system.tarasMarcadasTurno": nuevas });
      const bono = nuevas === 1 ? "+2" : "+1";
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor }),
        content: `<div class="mr-accion-mutante am-tarjeta-chat"><div class="am-chat-alerta-involucion"><b>¡TARA EXPLOTADA EN ${esc(actor.name.toUpperCase())}!</b><br>Tara «<b>${esc(el.dataset.nombre)}</b>» marcada (${bono} a la P; total acumuladas este turno: +${2 + (nuevas - 1)} P).</div></div>`
      });
    }
    if (accion === "limpiar-taras-turno") {
      await actor.update({ "system.tarasMarcadasTurno": 0 });
    }
    if (accion === "usar-flipada") {
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor }),
        content: `<div class="mr-accion-mutante am-tarjeta-chat"><div class="am-chat-resultado-banner am-res-desastre"><i class="fa-solid fa-bolt" inert></i> ¡FLIPADA DE ${esc(actor.name.toUpperCase())}: ${esc(el.dataset.nombre)}!</div><p class="am-chat-texto-movida">El Dejota activa «<b>${esc(el.dataset.nombre)}</b>».</p></div>`
      });
    }
    if (accion === "anadir-tara" || accion === "anadir-flipada") {
      const esTara = accion === "anadir-tara";
      const txt = await DialogV2.prompt({
        window: { title: esTara ? "Añadir Tara al Penejota" : "Añadir Flipada al Penejota" },
        content: `<div class="mr-accion-mutante"><input type="text" name="txt" autofocus></div>`,
        ok: { label: "Añadir", callback: (_e, b) => b.form.txt.value.trim() },
        rejectClose: false
      });
      if (!txt) return;
      const campo = esTara ? "taras" : "flipadas";
      await actor.update({ [`system.${campo}`]: [...(sys[campo] ?? []), txt] });
    }
    if (accion === "borrar-tara" || accion === "borrar-flipada") {
      const campo = accion === "borrar-tara" ? "taras" : "flipadas";
      const lista = [...(sys[campo] ?? [])];
      lista.splice(Number(el.dataset.idx), 1);
      await actor.update({ [`system.${campo}`]: lista });
    }
  }
}
