/**
 * Accesibilidad y modo oscuro para MR- Acción Mutante.
 * Ajustes por cliente e icono `fa-universal-access` en la cabecera de todas las ventanas del sistema.
 */
import { ApplicationV2 } from "./compat.mjs";
import { ConMemoria } from "./memoria.mjs";

export const ID = "mr-accion-mutante";

const CLAVES = ["a11yEscala", "a11yOscuro", "a11yContraste", "a11yLegible", "a11yMovimiento", "a11yAyuda"];
const CAJAS = [
  ["a11yOscuro", "Modo oscuro ranciapocalíptico", "Invierte el papel claro por tinta negra de fanzine nocturno."],
  ["a11yContraste", "Alto contraste", "Texto, casillas y bordes más nítidos, sin fondos desgastados."],
  ["a11yLegible", "Fuente de alta legibilidad", "Sustituye los titulares estarcidos y rotulados por tipografía limpia."],
  ["a11yMovimiento", "Reducir movimiento", "Desactiva inclinaciones, sacudidas y transiciones animadas."],
  ["a11yAyuda", "Ayuda inmediata", "Muestra las descripciones emergentes al instante al pasar el ratón."]
];

export function aplicarAccesibilidad() {
  const g = k => game.settings.get(ID, k);
  document.documentElement.style.setProperty("--am-escala", String((g("a11yEscala") || 100) / 100));
  document.body.classList.toggle("am-oscuro", Boolean(g("a11yOscuro")));
  document.body.classList.toggle("am-contraste", Boolean(g("a11yContraste")));
  document.body.classList.toggle("am-legible", Boolean(g("a11yLegible")));
  document.body.classList.toggle("am-sin-movimiento", Boolean(g("a11yMovimiento")));
  const tip = game.tooltip?.constructor;
  if (tip) tip.TOOLTIP_ACTIVATION_MS = g("a11yAyuda") ? 60 : 500;
}

export function registrarAccesibilidad() {
  const reg = (clave, datos) => game.settings.register(ID, clave, {
    scope: "client",
    config: true,
    onChange: () => { aplicarAccesibilidad(); repintar(); },
    ...datos
  });
  reg("a11yEscala", {
    name: "Accesibilidad · Tamaño del texto (%)",
    hint: "Escala el texto de las fichas, paneles y tarjetas de MR- Acción Mutante en este navegador.",
    type: Number,
    default: 100,
    range: { min: 85, max: 150, step: 5 }
  });
  for (const [k, nombre, hint] of CAJAS) {
    reg(k, { name: `Accesibilidad · ${nombre}`, hint, type: Boolean, default: k === "a11yAyuda" });
  }
  Hooks.once("ready", aplicarAccesibilidad);
  Hooks.on("renderApplicationV2", app => anadirBotonAccesibilidad(app));
}

function repintar() {
  for (const app of foundry.applications.instances.values()) {
    if (app instanceof PanelAccesibilidad) app.render();
  }
}

export class PanelAccesibilidad extends ConMemoria(ApplicationV2) {
  static MEMORIA = "accesibilidad";
  static CAMPOS_MEMORIA = ["left", "top"];

  static DEFAULT_OPTIONS = {
    id: "mr-am-a11y",
    classes: ["mr-accion-mutante", "am-dialogo", "am-a11y"],
    position: { width: 420, height: "auto" },
    window: { title: "Accesibilidad · MR- Acción Mutante", icon: "fa-solid fa-universal-access" }
  };

  static abrir() {
    return (foundry.applications.instances.get("mr-am-a11y") ?? new PanelAccesibilidad()).render({ force: true });
  }

  async _renderHTML() {
    const g = k => game.settings.get(ID, k);
    const filas = CAJAS.map(([k, t, ayuda]) => `
      <label class="am-a11y-fila">
        <input type="checkbox" name="${k}" ${g(k) ? "checked" : ""}>
        <span><b>${t}</b><small>${ayuda}</small></span>
      </label>`).join("");
    return `<div class="am-dialogo-cuerpo">
      <label class="am-campo am-a11y-escala">
        <span>Tamaño del texto: <b>${g("a11yEscala")}%</b></span>
        <input type="range" name="a11yEscala" min="85" max="150" step="5" value="${g("a11yEscala")}" aria-label="Tamaño del texto">
      </label>
      <div class="am-a11y-lista">${filas}</div>
      <p class="am-nota">Preferencias locales de este navegador. También disponibles en <b>Configuración → Ajustes del sistema</b>.</p>
      <div class="am-acciones-pie">
        <button type="button" class="am-btn am-btn-secundario" data-restablecer>
          <i class="fa-solid fa-rotate-left" inert></i> Restablecer valores por defecto
        </button>
      </div>
    </div>`;
  }

  _replaceHTML(html, contenido) {
    contenido.innerHTML = html;
    contenido.querySelectorAll("input").forEach(el => el.addEventListener("change", () => {
      game.settings.set(ID, el.name, el.type === "checkbox" ? el.checked : Number(el.value));
    }));
    contenido.querySelector("input[type=range]")?.addEventListener("input", ev => {
      const b = ev.target.closest("label")?.querySelector("b");
      if (b) b.textContent = `${ev.target.value}%`;
    });
    contenido.querySelector("[data-restablecer]")?.addEventListener("click", async () => {
      for (const k of CLAVES) await game.settings.set(ID, k, game.settings.settings.get(`${ID}.${k}`).default);
    });
  }
}

export function anadirBotonAccesibilidad(app) {
  const raiz = app.element;
  if (app instanceof PanelAccesibilidad) return;
  if (!raiz?.classList?.contains("mr-accion-mutante") && !app.document?.pack?.startsWith(`${ID}.`)) return;
  const cab = raiz.querySelector(".window-header");
  if (!cab || cab.querySelector(".am-a11y-boton")) return;
  const b = document.createElement("button");
  b.type = "button";
  b.className = "header-control icon fa-solid fa-universal-access am-a11y-boton";
  b.dataset.tooltip = "Accesibilidad y modo oscuro";
  b.setAttribute("aria-label", "Opciones de accesibilidad");
  b.addEventListener("click", ev => { ev.stopPropagation(); PanelAccesibilidad.abrir(); });
  const cerrar = cab.querySelector('[data-action="close"]');
  if (cerrar) cerrar.before(b); else cab.append(b);
}
