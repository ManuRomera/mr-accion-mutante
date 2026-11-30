/**
 * Base de las hojas de MR- Acción Mutante: V2 + Handlebars + memoria de ventana.
 * Común: listas de texto editables (flipadas, taras, rasgos), encuadre del retrato, abrir y borrar objetos,
 * y soltar desde los compendios ideas de taras y flipadas (elige un ejemplo) o un concepto.
 */
import { ActorSheetV2, HandlebarsApplicationMixin, DialogV2, enriquecer, esc } from "../compat.mjs";
import { ConMemoria } from "../memoria.mjs";
import { ID, RUTA } from "../mesa.mjs";
import { EditorRetrato, pintarRetratos } from "../retrato.mjs";
import { INEPTITUDES } from "../datos.mjs";

export class HojaAM extends ConMemoria(HandlebarsApplicationMixin(ActorSheetV2)) {
  static DEFAULT_OPTIONS = {
    classes: ["mr-accion-mutante", "am-hoja-ventana"],
    form: { submitOnChange: true },
    window: { resizable: true },
    actions: {
      retrato: HojaAM.#retrato,
      anadirTexto: HojaAM.#anadirTexto,
      quitarTexto: HojaAM.#quitarTexto,
      abrirItem: HojaAM.#abrirItem,
      borrarItem: HojaAM.#borrarItem,
      abrirUuid: HojaAM.#abrirUuid,
      alternar: HojaAM.#alternar
    }
  };

  static SCROLL_MEMORIA = [".window-content"];

  get title() { return this.document.name; }

  async _prepareContext(options) {
    const base = await super._prepareContext(options);
    const actor = this.document;
    return {
      ...base, actor, system: actor.system, source: actor._source.system, editable: this.isEditable, ID, RUTA,
      notas: await enriquecer(actor.system.notas, actor)
    };
  }

  async _onRender(context, options) {
    await super._onRender(context, options);
    pintarRetratos(this.element);
    // El nombre y la cita son de una línea aunque salten de renglón: Intro guarda.
    for (const ta of this.element.querySelectorAll("textarea.am-nombre, textarea.am-linea")) {
      ta.classList.toggle("am-largo", ta.classList.contains("am-nombre") && ta.value.length > 22);
      ta.addEventListener("keydown", ev => { if (ev.key === "Enter") { ev.preventDefault(); ta.blur(); } });
    }
    for (const n of this.element.querySelectorAll("input.am-chapa-input")) n.classList.toggle("am-largo", String(n.value).length > 4);
    // Escribir en una casilla «nueva» y pulsar Intro añade el texto a su lista.
    for (const input of this.element.querySelectorAll("input[data-nuevo]")) {
      input.addEventListener("keydown", ev => {
        if (ev.key !== "Enter") return;
        ev.preventDefault(); ev.stopPropagation();
        this.#anadir(input.dataset.nuevo, input.value);
      });
      input.addEventListener("change", ev => ev.stopPropagation());
    }
  }

  /** Los campos de «nuevo» no se guardan con el formulario. */
  _processFormData(event, form, formData) {
    const datos = super._processFormData(event, form, formData);
    delete datos.nuevo;
    return datos;
  }

  async #anadir(ruta, texto) {
    texto = String(texto ?? "").trim();
    if (!texto) return;
    const lista = foundry.utils.deepClone(foundry.utils.getProperty(this.document, ruta)) ?? [];
    const max = Number(this.element.querySelector(`[data-nuevo="${ruta}"]`)?.dataset.max) || 99;
    if (lista.length >= max) return ui.notifications.warn(`Como mucho ${max}.`);
    lista.push(texto);
    await this.document.update({ [ruta]: lista });
  }

  static #retrato() { return EditorRetrato.abrir(this.document); }

  static async #anadirTexto(event, boton) {
    const ruta = boton.dataset.lista;
    const input = this.element.querySelector(`[data-nuevo="${ruta}"]`);
    await this.#anadir(ruta, boton.dataset.texto ?? input?.value);
  }

  static async #quitarTexto(event, boton) {
    const ruta = boton.dataset.lista;
    const lista = foundry.utils.deepClone(foundry.utils.getProperty(this.document, ruta)) ?? [];
    lista.splice(Number(boton.dataset.indice), 1);
    await this.document.update({ [ruta]: lista });
  }

  static #abrirItem(event, boton) {
    this.document.items.get(boton.closest("[data-item-id]")?.dataset.itemId)?.sheet.render(true);
  }

  static async #borrarItem(event, boton) {
    const item = this.document.items.get(boton.closest("[data-item-id]")?.dataset.itemId);
    if (!item) return;
    const ok = await DialogV2.confirm({ window: { title: "Tirar a la basura", icon: "fa-solid fa-trash" },
      content: `<p>¿Seguro que quieres quitar <b>${esc(item.name)}</b>?</p>`, rejectClose: false });
    if (ok) await item.delete();
  }

  static async #abrirUuid(event, boton) {
    (await fromUuid(boton.dataset.uuid))?.sheet?.render(true);
  }

  /** Invierte un booleano: data-ruta="system.trasfondoUsado.concepto". */
  static async #alternar(event, boton) {
    const ruta = boton.dataset.ruta;
    await this.document.update({ [ruta]: !foundry.utils.getProperty(this.document, ruta) });
  }

  /** Taras, flipadas y conceptos del compendio son ideas: al soltarlos se elige el texto y va a la lista que toca. */
  async _onDropItem(event, item) {
    if (!this.isEditable) return null;
    if (["tara", "flipada"].includes(item.type)) return this._soltarIdea(item);
    if (item.type === "concepto") return this._soltarConcepto?.(item) ?? null;
    return super._onDropItem(event, item);
  }

  async _soltarIdea(item) {
    const s = item.system;
    const opciones = [...new Set([...(s.ejemplos ?? []), item.name])];
    const ineps = Object.values(INEPTITUDES).map(i => `<option value="${i.clave}" ${i.clave === s.ineptitud ? "selected" : ""}>${i.nombre}</option>`).join("");
    const destinoTipo = item.type === "flipada" ? "flipadas" : (s.tipo === "temporal" ? "tarasTemporales" : "taras");
    const html = `<div class="mr-accion-mutante am-dialogo-cuerpo">
      <p class="am-ayuda-movida">${esc(foundry.utils.stripHTML?.(s.descripcion ?? "") ?? "")}</p>
      <label class="am-campos"><span class="am-etiqueta">Elige un ejemplo o escribe el tuyo</span>
        <select name="ejemplo" class="am-select">${opciones.map(o => `<option>${esc(o)}</option>`).join("")}</select>
        <input type="text" name="propio" class="am-linea" placeholder="…o escribe tu propia versión"></label>
      ${destinoTipo === "tarasTemporales" || this.document.type !== "pejota" ? "" : `<label class="am-campos"><span class="am-etiqueta">Junto a la ineptitud</span><select name="inep" class="am-select">${ineps}</select></label>`}
    </div>`;
    const r = await DialogV2.prompt({
      window: { title: item.type === "flipada" ? "Añadir flipada" : "Añadir tara", icon: item.type === "flipada" ? "fa-solid fa-bolt" : "fa-solid fa-biohazard" },
      content: html, rejectClose: false,
      ok: { label: "Añadir", icon: "fa-solid fa-plus", callback: (_e, b) => ({ texto: b.form.propio.value.trim() || b.form.ejemplo.value, inep: b.form.inep?.value }) }
    });
    if (!r?.texto) return null;
    const ruta = this.document.type === "pejota" && destinoTipo !== "tarasTemporales" ? `system.${destinoTipo}.${r.inep}` : `system.${destinoTipo === "tarasTemporales" ? "tarasTemporales" : destinoTipo}`;
    const lista = [...(foundry.utils.getProperty(this.document, ruta) ?? []), r.texto];
    return this.document.update({ [ruta]: lista });
  }
}

/** Casillas numeradas para pintar contadores. */
export const casillas = (max, marcadas) => Array.from({ length: max }, (_, i) => ({ n: i + 1, marcada: i < marcadas }));
