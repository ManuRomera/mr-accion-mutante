/**
 * Enrutamiento de compatibilidad Foundry VTT 13 ↔ 14 para MR- Acción Mutante.
 * Aísla las diferencias de API entre v13 y v14 (rollMode/messageMode, applyRollMode/applyMode,
 * controles de escena y hojas ApplicationV2).
 */
const f = globalThis.foundry;

export const ApplicationV2 = f?.applications?.api?.ApplicationV2;
export const HandlebarsApplicationMixin = f?.applications?.api?.HandlebarsApplicationMixin;
export const DialogV2 = f?.applications?.api?.DialogV2;
export const ActorSheetV2 = f?.applications?.sheets?.ActorSheetV2;
export const ItemSheetV2 = f?.applications?.sheets?.ItemSheetV2;
export const DocumentSheetConfig = f?.applications?.apps?.DocumentSheetConfig;
const textEditor = () => f?.applications?.ux?.TextEditor?.implementation;
export const renderTemplate = f?.applications?.handlebars?.renderTemplate;
export const loadTemplates = f?.applications?.handlebars?.loadTemplates;

export const esc = s => f?.utils?.escapeHTML ? f.utils.escapeHTML(String(s ?? "")) : String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const n = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
export const sig = v => (v > 0 ? `+${v}` : `${v}`);
export const acota = (v, min, max) => Math.min(max, Math.max(min, v));
export const soyGM = () => Boolean(globalThis.game?.user && (game.user === game.users?.activeGM || (!game.users?.activeGM && game.user.isGM)));

/** Generación de Foundry leída en tiempo de ejecución. */
export function generacion() {
  return Number(game.release?.generation) || Number(String(game.version).split(".")[0]) || 13;
}

const MODOS_V13 = { public: "publicroll", gm: "gmroll", blind: "blindroll", self: "selfroll" };
const MODOS_V14 = Object.fromEntries(Object.entries(MODOS_V13).map(([v14, v13]) => [v13, v14]));

/** Modo de visibilidad actual del chat, compatible con v13 y v14 sin lanzar excepción. */
export function modoActual() {
  for (const k of ["messageMode", "rollMode"]) {
    try { return game.settings.get("core", k); } catch {}
  }
  return "publicroll";
}

/** Aplica el modo de visibilidad a los datos de un ChatMessage en v13 o v14. */
export function aplicarModo(datos, modo = modoActual()) {
  if (typeof ChatMessage.applyMode === "function") return ChatMessage.applyMode(datos, MODOS_V14[modo] ?? modo);
  if (typeof ChatMessage.applyRollMode === "function") return ChatMessage.applyRollMode(datos, MODOS_V13[modo] ?? modo);
  return datos;
}

/** Suscripción compatible al renderizado de mensajes de chat. */
export function alRenderizarMensaje(fn) {
  Hooks.on("renderChatMessageHTML", (mensaje, html) => {
    const el = html instanceof HTMLElement ? html : html?.[0];
    if (el) fn(mensaje, el);
  });
}

/** Inserta un botón en la barra de herramientas de controles de escena en v13 y v14. */
export function anadirHerramienta(controles, grupo, herramienta) {
  const destino = controles?.[grupo];
  if (!destino?.tools || destino.tools[herramienta.name]) return;
  destino.tools[herramienta.name] = {
    ...herramienta,
    button: true,
    order: Object.keys(destino.tools).length,
    onChange: (event, activo) => { if (activo !== false) herramienta.onChange(event); }
  };
}

export const enriquecer = (html, relativo) =>
  textEditor()?.enrichHTML(html ?? "", { relativeTo: relativo, secrets: relativo?.isOwner ?? false }) ?? Promise.resolve(html ?? "");

export function diagnostico() {
  return {
    sistema: game.system.version,
    foundry: game.version,
    generacion: generacion(),
    modoMensaje: typeof ChatMessage.applyMode === "function" ? "applyMode" : "applyRollMode"
  };
}
