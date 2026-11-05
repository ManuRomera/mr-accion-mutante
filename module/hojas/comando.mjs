/**
 * Hoja de Comando de Acción Mutante (pág. 37–39 y ficha oficial pág. 211).
 */
import { ActorSheetV2, DialogV2, esc } from "../compat.mjs";
import { ConMemoria } from "../memoria.mjs";
import { COMANDO_BASES_IDEOLOGICAS, COMANDO_GENTUZA_CONOCIDA, COMANDO_ACCIONES_Y_OBJETIVOS } from "../datos.mjs";

export class HojaComando extends ConMemoria(ActorSheetV2) {
  static SCROLL_MEMORIA = [".am-cuerpo"];

  static DEFAULT_OPTIONS = {
    classes: ["mr-accion-mutante", "am-hoja", "am-hoja-comando"],
    position: { width: 820, height: 780 },
    window: { resizable: true, icon: "fa-solid fa-people-group" }
  };

  async _renderHTML() {
    const actor = this.document;
    const sys = actor.system;

    const renderLista12 = (items12, marcados = [], grupoClave) => items12.map(texto => {
      const activo = marcados.includes(texto);
      const usado = (sys.rasgosUsados ?? []).includes(texto);
      return `<div class="am-comando-check-fila ${activo ? "activo" : ""}">
        <label class="am-comando-check-principal">
          <input type="checkbox" data-accion="toggle-rasgo-comando" data-grupo="${grupoClave}" data-texto="${esc(texto)}" ${activo ? "checked" : ""}>
          <span>${esc(texto)}</span>
        </label>
        ${activo ? `<button type="button" class="am-btn-mini ${usado ? "am-usado" : "am-btn-exito"}" data-accion="usar-flipada-comando" data-texto="${esc(texto)}" title="${usado ? "Ya usada en esta aventura (clic para reactivar)" : "Usar como Flipada colectiva del Comando (1 vez por aventura)"}">
          <i class="fa-solid ${usado ? "fa-check" : "fa-bolt"}" inert></i> ${usado ? "Usada" : "Flipada"}
        </button>` : ""}
      </div>`;
    }).join("");

    const filasPersonal = (sys.personal ?? []).map((p, idx) => `
      <div class="am-personal-fila">
        <input type="text" data-accion="editar-personal" data-idx="${idx}" data-campo="nombre" value="${esc(p.nombre)}" placeholder="Nombre del Pejota">
        <input type="text" data-accion="editar-personal" data-idx="${idx}" data-campo="rol" value="${esc(p.rol)}" placeholder="Función (Líder, Conductor, Artificiero…)">
        <button type="button" class="am-btn-mini am-btn-peligro" data-accion="borrar-personal" data-idx="${idx}"><i class="fa-solid fa-trash" inert></i></button>
      </div>`).join("");

    return `<div class="am-ficha-contenedor">
      <div class="am-barra-herramientas">
        <div class="am-barra-izq">
          <span class="am-sello-sistema">COMANDO MUTANTE</span>
          <span class="am-pildora am-pildora-peligro">Factor Ira: ${"🔥".repeat(sys.factorIra || 1)} (${sys.factorIra}/5)</span>
        </div>
        <div class="am-barra-der">
          <button type="button" class="am-btn-herramienta" data-accion="reiniciar-aventura" title="Desmarcar todas las Flipadas de Comando usadas al comenzar una nueva aventura"><i class="fa-solid fa-rotate-left" inert></i> Nueva aventura</button>
        </div>
      </div>

      <header class="am-cabecera-pejota">
        <div class="am-retrato-marco">
          <img src="${esc(actor.img)}" alt="${esc(actor.name)}" data-accion="cambiar-imagen">
        </div>
        <div class="am-datos-cabecera">
          <div class="am-grid-2">
            <label class="am-campo">
              <span>Nombre del Comando</span>
              <input type="text" name="name" value="${esc(actor.name)}" placeholder="Ej. Los de Fidelkastro">
            </label>
            <label class="am-campo">
              <span>Pasta común (Ecus)</span>
              <input type="number" name="system.pastaComun" value="${sys.pastaComun}" min="0" step="100">
            </label>
          </div>
          <div class="am-grid-3">
            <label class="am-campo">
              <span>Saludo secreto</span>
              <input type="text" name="system.saludoSecreto" value="${esc(sys.saludoSecreto)}" placeholder="Chocar muñones y escupir al suelo">
            </label>
            <label class="am-campo">
              <span>Base de operaciones</span>
              <input type="text" name="system.baseOperaciones" value="${esc(sys.baseOperaciones)}" placeholder="Trastienda en Rekalde / Nave">
            </label>
            <label class="am-campo">
              <span>Factor Ira (1–5)</span>
              <input type="number" name="system.factorIra" value="${sys.factorIra}" min="1" max="5">
            </label>
          </div>
        </div>
      </header>

      <div class="am-cuerpo">
        <div class="am-subbloque">
          <div class="am-titulo-bloque-flex">
            <h3><i class="fa-solid fa-users-gear" inert></i> Funciones del Personal</h3>
            <button type="button" class="am-btn-mini" data-accion="anadir-personal"><i class="fa-solid fa-plus" inert></i> Añadir miembro</button>
          </div>
          <div class="am-personal-lista">${filasPersonal || `<p class="am-vacio">Añade los miembros del comando y qué función desempeña cada uno.</p>`}</div>
        </div>

        <div class="am-tres-columnas-comando">
          <div class="am-subbloque">
            <h3><i class="fa-solid fa-fist-raised" inert></i> Bases ideológicas (Elige 2)</h3>
            <div class="am-comando-lista12">${renderLista12(COMANDO_BASES_IDEOLOGICAS, sys.basesIdeologicas, "basesIdeologicas")}</div>
          </div>
          <div class="am-subbloque">
            <h3><i class="fa-solid fa-address-book" inert></i> Gentuza conocida (Elige 2)</h3>
            <div class="am-comando-lista12">${renderLista12(COMANDO_GENTUZA_CONOCIDA, sys.gentuzaConocida, "gentuzaConocida")}</div>
          </div>
          <div class="am-subbloque">
            <h3><i class="fa-solid fa-bullseye" inert></i> Acciones y objetivos (Elige 2)</h3>
            <div class="am-comando-lista12">${renderLista12(COMANDO_ACCIONES_Y_OBJETIVOS, sys.accionesObjetivos, "accionesObjetivos")}</div>
          </div>
        </div>

        <label class="am-campo" style="margin-top:10px">
          <span>Inventario en la Base, Alianzas y Notas del Comando</span>
          <textarea name="system.notas" rows="4" placeholder="Material guardado en la base, planes de asalto, deudas comunes…">${esc(sys.notas)}</textarea>
        </label>
      </div>
    </div>`;
  }

  _replaceHTML(html, contenido) {
    contenido.innerHTML = html;
    const actor = this.document;

    contenido.querySelectorAll("input[name], textarea[name]").forEach(el => {
      el.addEventListener("change", () => {
        const val = el.type === "number" ? Number(el.value) : el.value;
        actor.update({ [el.name]: val });
      });
    });

    contenido.querySelectorAll("[data-accion]").forEach(el => {
      const evt = el.tagName === "INPUT" && el.type === "text" ? "change" : "click";
      el.addEventListener(evt, ev => {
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
    if (accion === "anadir-personal") {
      const personal = [...(sys.personal ?? []), { nombre: "", rol: "", actorUuid: "" }];
      await actor.update({ "system.personal": personal });
    }
    if (accion === "editar-personal") {
      const idx = Number(el.dataset.idx);
      const campo = el.dataset.campo;
      const personal = foundry.utils.deepClone(sys.personal ?? []);
      if (personal[idx]) {
        personal[idx][campo] = el.value;
        await actor.update({ "system.personal": personal });
      }
    }
    if (accion === "borrar-personal") {
      const personal = [...(sys.personal ?? [])];
      personal.splice(Number(el.dataset.idx), 1);
      await actor.update({ "system.personal": personal });
    }
    if (accion === "toggle-rasgo-comando") {
      const grupo = el.dataset.grupo;
      const texto = el.dataset.texto;
      const actual = new Set(sys[grupo] ?? []);
      if (actual.has(texto)) actual.delete(texto);
      else actual.add(texto);
      await actor.update({ [`system.${grupo}`]: [...actual] });
    }
    if (accion === "usar-flipada-comando") {
      const texto = el.dataset.texto;
      const usados = new Set(sys.rasgosUsados ?? []);
      if (usados.has(texto)) {
        usados.delete(texto);
        await actor.update({ "system.rasgosUsados": [...usados] });
      } else {
        usados.add(texto);
        await actor.update({ "system.rasgosUsados": [...usados] });
        await ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor }),
          content: `<div class="mr-accion-mutante am-tarjeta-chat"><div class="am-chat-resultado-banner am-res-exito"><i class="fa-solid fa-people-group" inert></i> ¡FLIPADA DEL COMANDO ${esc(actor.name.toUpperCase())}!</div><p class="am-chat-texto-movida">El comando invoca su rasgo <b>«${esc(texto)}»</b> (1 uso por aventura) para darle la vuelta a la tortilla, tirar un 3.er dado o repetir un chequeo.</p></div>`
        });
      }
    }
    if (accion === "reiniciar-aventura") {
      await actor.update({ "system.rasgosUsados": [] });
      ui.notifications.info("Flipadas de Comando restablecidas para una nueva aventura.");
    }
  }
}
