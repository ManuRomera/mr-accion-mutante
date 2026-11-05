/**
 * Memoria de ventanas para MR- Acción Mutante.
 * Recuerda por usuario y mundo: posición y tamaño (modo normal y modo compacto `mr-resumida`),
 * estética de ficha (fanzine vs oficial), pestaña activa, secciones <details data-memoria>,
 * scrollTop y foco/selección del campo o buscador activo (`input[name="q"]`).
 */
const PREFIJO = "mr-accion-mutante.ventana.";
const CAMPOS = ["left", "top", "width", "height"];

const clave = id => `${PREFIJO}${globalThis.game?.world?.id ?? "mundo"}.${globalThis.game?.user?.id ?? "usr"}.${id}`;

export function leer(id) {
  try { return JSON.parse(localStorage.getItem(clave(id))) ?? {}; }
  catch { return {}; }
}

export function escribir(id, cambios) {
  try { localStorage.setItem(clave(id), JSON.stringify({ ...leer(id), ...cambios })); }
  catch (error) { console.warn("mr-accion-mutante | No se pudo guardar la ventana", error); }
}

export function olvidarTodo() {
  for (let i = localStorage.length - 1; i >= 0; i--) {
    const k = localStorage.key(i);
    if (k?.startsWith(PREFIJO)) localStorage.removeItem(k);
  }
}

const numericos = (pos, campos) =>
  Object.fromEntries(campos.filter(c => Number.isFinite(pos?.[c])).map(c => [c, Math.round(pos[c])]));

export function ConMemoria(Base) {
  return class extends Base {
    static CAMPOS_MEMORIA = CAMPOS;

    constructor(options = {}) {
      const Clase = new.target;
      const id = options.memoria ?? options.document?.uuid ?? Clase.MEMORIA ?? Clase.name;
      const propia = leer(id);
      const compacto = Boolean(Clase.COMPACTO && propia.compacto);
      const modo = compacto ? "compacta" : "posicion";
      const heredada = propia[modo] ? {} : numericos(leer(`clase.${Clase.name}`)[modo], ["width", "height"]);
      const guardada = numericos(propia[modo], Clase.CAMPOS_MEMORIA);
      const porDefecto = compacto ? Clase.COMPACTO : {};
      super({ ...options, position: { ...options.position, ...porDefecto, ...heredada, ...guardada } });
      this._memoria = {
        id,
        compacto,
        vistaOficial: Boolean(propia.vistaOficial),
        secciones: propia.secciones ?? {},
        scroll: propia.scroll ?? {}
      };
      if (propia.pestanas) Object.assign(this.tabGroups, propia.pestanas);
    }

    get compacto() { return this._memoria.compacto; }
    get vistaOficial() { return this._memoria.vistaOficial; }

    _onPosition(position) {
      super._onPosition?.(position);
      if (!this.rendered) return;
      clearTimeout(this._memoria.temporizador);
      this._memoria.temporizador = setTimeout(() => this.#guardarPosicion(), 250);
    }

    #guardarPosicion() {
      const campos = this.minimized ? ["left", "top"] : this.constructor.CAMPOS_MEMORIA;
      const modo = this._memoria.compacto ? "compacta" : "posicion";
      const pos = numericos(this.position, campos);
      escribir(this._memoria.id, { [modo]: { ...leer(this._memoria.id)[modo], ...pos } });
      if (!this.minimized) escribir(`clase.${this.constructor.name}`, { [modo]: numericos(this.position, ["width", "height"]) });
    }

    changeTab(tab, group, opciones) {
      super.changeTab(tab, group, opciones);
      escribir(this._memoria.id, { pestanas: { ...this.tabGroups } });
    }

    abierto(seccion, porDefecto = true) {
      return this._memoria.secciones[seccion] ?? porDefecto;
    }

    async _onRender(context, options) {
      await super._onRender?.(context, options);
      if (!this.element) return;
      this.element.classList.toggle("mr-resumida", Boolean(this._memoria.compacto));
      this.element.classList.toggle("am-vista-oficial", Boolean(this._memoria.vistaOficial));
      for (const d of this.element.querySelectorAll("details[data-memoria]")) {
        d.open = this.abierto(d.dataset.memoria, d.hasAttribute("open"));
        d.addEventListener("toggle", () => this.#recordarSeccion(d.dataset.memoria, d.open));
      }
      if (options?.isFirstRender) {
        for (const [selector, top] of Object.entries(this._memoria.scroll)) {
          const el = this.element.querySelector(selector);
          if (el) el.scrollTop = top;
        }
      }
      if (this._focoBusqueda) {
        const q = this.element.querySelector('input[name="q"]');
        if (q) {
          q.focus();
          const pos = this._focoBusqueda.pos ?? q.value.length;
          try { q.setSelectionRange(pos, pos); } catch {}
        }
        this._focoBusqueda = null;
      }
    }

    _preSyncPartState(partId, nuevo, anterior, estado) {
      super._preSyncPartState?.(partId, nuevo, anterior, estado);
      const campo = document.activeElement;
      if (!anterior?.contains(campo) || !campo.name || !campo.matches("input[type=text], input[type=search], textarea")) return;
      estado.escrito = {
        selector: `${campo.tagName}[name="${campo.name}"]`,
        valor: campo.value,
        desde: campo.selectionStart ?? campo.value.length,
        hasta: campo.selectionEnd ?? campo.value.length
      };
    }

    _syncPartState(partId, nuevo, anterior, estado) {
      super._syncPartState?.(partId, nuevo, anterior, estado);
      const campo = estado.escrito && nuevo?.querySelector(estado.escrito.selector);
      if (!campo) return;
      campo.value = estado.escrito.valor;
      campo.focus();
      try { campo.setSelectionRange(estado.escrito.desde, estado.escrito.hasta); } catch {}
    }

    #recordarSeccion(seccion, abierta) {
      this._memoria.secciones[seccion] = abierta;
      escribir(this._memoria.id, { secciones: this._memoria.secciones });
    }

    async close(options) {
      if (this.rendered && this.element) {
        const scroll = {};
        for (const selector of this.constructor.SCROLL_MEMORIA ?? [".am-cuerpo", ".window-content"]) {
          const el = this.element.querySelector(selector);
          if (el) scroll[selector] = el.scrollTop;
        }
        this.#guardarPosicion();
        escribir(this._memoria.id, { scroll });
      }
      return super.close(options);
    }

    async alternarCompacto() {
      this.#guardarPosicion();
      const compacto = !this._memoria.compacto;
      this._memoria.compacto = compacto;
      escribir(this._memoria.id, { compacto });
      const guardada = numericos(leer(this._memoria.id)[compacto ? "compacta" : "posicion"], ["width", "height"]);
      const porDefecto = compacto ? this.constructor.COMPACTO : this.constructor.DEFAULT_OPTIONS?.position;
      await this.render();
      if (porDefecto) this.setPosition({ ...numericos(porDefecto, ["width", "height"]), ...guardada });
    }

    async alternarVistaOficial() {
      this._memoria.vistaOficial = !this._memoria.vistaOficial;
      escribir(this._memoria.id, { vistaOficial: this._memoria.vistaOficial });
      await this.render();
    }
  };
}
