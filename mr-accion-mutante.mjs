/**
 * MR- Acción Mutante 2.0 · punto de entrada del sistema (Foundry VTT v13 / v14).
 */
import { DocumentSheetConfig, DialogV2, anadirHerramienta, diagnostico, generacion, soyGM } from "./module/compat.mjs";
import { ID, RUTA, registrarAjustes, escucharSocket, cerrarSesionMesa } from "./module/mesa.mjs";
import { MODELOS_ACTOR, MODELOS_ITEM } from "./module/modelos.mjs";
import { ActorAM, ItemAM, CombatAM } from "./module/documentos.mjs";
import { HojaPejota } from "./module/hojas/pejota.mjs";
import { HojaPenejota } from "./module/hojas/penejota.mjs";
import { HojaComando } from "./module/hojas/comando.mjs";
import { HojaVehiculo } from "./module/hojas/vehiculo.mjs";
import { HojaItem } from "./module/hojas/item.mjs";
import { AsistentePejota } from "./module/apps/asistente.mjs";
import { PanelDejota } from "./module/apps/panel-dejota.mjs";
import { dialogoChequeo, ejecutarChequeo, escucharChat } from "./module/chat.mjs";
import { registrarAccesibilidad } from "./module/accesibilidad.mjs";
import { registrarVentanas } from "./module/ventanas.mjs";
import { pintarRetratos } from "./module/retrato.mjs";
import { registrarDados } from "./module/dados.mjs";
import "./module/mr-credits.mjs";

const pejotaPorDefecto = () => game.user.character ?? canvas?.tokens?.controlled.find(t => t.actor?.type === "pejota")?.actor
  ?? game.actors.find(a => a.type === "pejota" && a.isOwner && (!game.user.isGM || a.hasPlayerOwner === false));

/** Mundo recién creado: sin actores, objetos ni diarios y solo la escena de bienvenida de Foundry. */
function mundoVacio() {
  const escenas = game.scenes.contents.filter(s => !String(s.background?.src ?? "").startsWith("nue/"));
  return !escenas.length && !game.actors.size && !game.journal.size && !game.items.size;
}

/** Registra el paquete de MR- Dirección (escenas, música y efectos por escena) si el módulo está activo. */
async function registrarDireccion() {
  const api = game.modules.get("mr-direccion")?.api ?? game.mrDireccion;
  if (!api?.registerPack) return;
  try {
    const r = await fetch(`${RUTA}/content/direccion-es.json`);
    if (r.ok) api.registerPack(await r.json());
  } catch (err) { console.warn(`${ID} | paquete de MR- Dirección`, err); }
}

/** Portada y sinopsis del mundo si el dejota no ha puesto otras (pantalla de entrada y tarjeta del mundo). */
async function ponerPortada() {
  const cambios = {};
  if (!game.world.background) cambios.background = `${RUTA}/assets/escenas/portada.webp`;
  if (!game.world.description?.trim()) cambios.description = "<p>España, 2025. Ranciapocalipsis. Los opresores siguen arriba y los mutantes, abajo, pero la Causa Mutante no ha muerto: vuestro comando va a liarla parda. Basado en <em>Acción Mutante: El Juego de Rol</em> (Nosolorol).</p>";
  if (!Object.keys(cambios).length) return;
  try {
    await foundry.utils.fetchJsonWithTimeout(foundry.utils.getRoute("setup"), {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "editWorld", id: game.world.id, ...cambios })
    });
  } catch (e) { console.warn(`${ID} | portada del mundo`, e); }
}

/** Importa todo el contenido (documento Adventure) al mundo, ordenado en carpetas, sin pisar pejotas existentes. */
export async function importarTodo({ confirmar = false } = {}) {
  if (!game.user.isGM) return;
  const adv = (await game.packs.get(`${ID}.aventuras`)?.getDocuments())?.[0];
  if (!adv) return ui.notifications.error("No encuentro el compendio de contenido.");
  if (confirmar && !(await DialogV2.confirm({
    window: { title: "Importar el contenido", icon: "fa-solid fa-file-import" },
    content: "<p>Se importan (o se actualizan) el manual, las aventuras, los pregenerados, los penejotas, el equipo, las escenas, las tablas y las macros. Las fichas de pejota que ya existan no se tocan.</p>",
    rejectClose: false
  }))) return;
  const sinPisar = (_a, _f, crear, actualizar) => { for (const c of [crear, actualizar]) if (c?.Actor) c.Actor = c.Actor.filter(a => game.actors.get(a._id)?.type !== "pejota"); };
  await adv.import({ dialog: false, preImport: [sinPisar] });
  for (const m of game.macros.filter(m => m.flags?.[ID]?.clave)) {
    if (!game.users.get(m._source.author)) await m.update({ author: game.user.id });
  }
  const macros = ["chequeo", "panel", "creador", "cierre"].map(c => game.macros.find(m => m.flags?.[ID]?.clave === c)).filter(Boolean);
  for (const [i, m] of macros.entries()) if (!game.user.hotbar?.[i + 1]) await game.user.assignHotbarMacro(m, i + 1);
  await game.settings.set(ID, "versionImportada", game.system.version);
  await game.scenes.find(s => s.flags?.[ID]?.clave === "portada")?.activate();
  game.journal.find(j => j.flags?.[ID]?.clave === "00-empieza-aqui")?.sheet.render(true);
  await registrarDireccion();
  ui.notifications.info("Contenido de Acción Mutante importado.");
}

Hooks.once("init", () => {
  CONFIG.Actor.documentClass = ActorAM;
  CONFIG.Item.documentClass = ItemAM;
  CONFIG.Combat.documentClass = CombatAM;
  Object.assign(CONFIG.Actor.dataModels, MODELOS_ACTOR);
  Object.assign(CONFIG.Item.dataModels, MODELOS_ITEM);
  CONFIG.Actor.trackableAttributes = {
    pejota: { bar: ["barraSalud", "puteo"], value: ["pasta"] },
    penejota: { bar: ["barraSalud"], value: ["pf.valor", "pm.valor"] },
    vehiculo: { bar: ["barraSalud"], value: ["precariedad"] }
  };
  CONFIG.Combat.initiative = { formula: "1d10", decimals: 0 };

  for (const [tipo, Hoja] of Object.entries({ pejota: HojaPejota, penejota: HojaPenejota, comando: HojaComando, vehiculo: HojaVehiculo })) {
    DocumentSheetConfig.registerSheet(Actor, ID, Hoja, { types: [tipo], makeDefault: true, label: "Acción Mutante" });
  }
  DocumentSheetConfig.registerSheet(Item, ID, HojaItem, { types: Object.keys(MODELOS_ITEM), makeDefault: true, label: "Acción Mutante" });

  registrarAjustes();
  registrarAccesibilidad();
  registrarVentanas();
  registrarDados();

  game.mrAccionMutante = {
    dialogoChequeo: (actor, opts) => dialogoChequeo(actor ?? pejotaPorDefecto(), opts),
    ejecutarChequeo,
    abrirPanelDejota: () => PanelDejota.abrir(),
    abrirAsistente: actor => AsistentePejota.abrir(actor),
    cerrarSesion: () => PanelDejota.abrir(),
    cerrarSesionMesa, importarTodo, diagnostico
  };
});

Hooks.once("ready", async () => {
  escucharSocket();
  escucharChat();
  await registrarDireccion();
  console.info(`${ID} ${game.system.version} · Foundry ${game.version} (gen. ${generacion()})`);
  if (!soyGM()) return;
  await ponerPortada();
  const actual = game.system.version, importada = game.settings.get(ID, "versionImportada") || "0.0.0";
  if (importada === "0.0.0" && mundoVacio()) {
    const r = await DialogV2.wait({
      window: { title: "¡A por ellos, que son muchos y están mazados!", icon: "fa-solid fa-star" },
      position: { width: 520 },
      content: `<div class="mr-accion-mutante am-dialogo-cuerpo"><p>Este mundo está vacío. ¿Importo <b>todo el contenido</b> ordenado en carpetas (el manual, las tres aventuras, Los de Fidelkastro, los penejotas, el equipo, las escenas y las tablas) o lo dejo en los <b>compendios</b> para que saques solo lo que necesites?</p></div>`,
      buttons: [
        { action: "todo", label: "Importar todo", icon: "fa-solid fa-file-import", default: true },
        { action: "no", label: "Dejarlo en los compendios", icon: "fa-solid fa-book" }
      ],
      rejectClose: false
    });
    if (r === "todo") await importarTodo().catch(e => console.error(`${ID} | importar`, e));
    else await game.settings.set(ID, "versionImportada", actual);
  } else if (importada !== "0.0.0" && foundry.utils.isNewerVersion(actual, importada)) {
    const ok = await DialogV2.confirm({
      window: { title: `Acción Mutante ${actual}`, icon: "fa-solid fa-star" },
      content: `<p>Hay contenido nuevo o corregido en esta versión. ¿Actualizo el que importaste al mundo? Las fichas de pejota no se tocan.</p>`,
      rejectClose: false
    });
    if (ok) await importarTodo(); else await game.settings.set(ID, "versionImportada", actual);
  }
});

Hooks.on("mrDireccion.ready", registrarDireccion);

/** Ambiente de fondo de cada escena (lista «Ambientes»): al activar una escena, el dejota activo arranca el suyo y para el resto.
 *  Va por la lista de reproducción, así que se oye igual para todos, haya o no fichas en el tablero. */
async function ambienteDeEscena(escena) {
  if (game.users.activeGM?.id !== game.user.id) return;
  const lista = game.playlists.find(p => p.getFlag(ID, "clave") === "lista-ambient");
  if (!lista) return;
  const quiero = escena?.getFlag(ID, "ambiente") ?? null;
  for (const s of lista.sounds.contents) {
    const es = s.getFlag(ID, "clave") === quiero;
    if (s.playing && !es) await lista.stopSound(s);
    else if (!s.playing && es) await lista.playSound(s);
  }
}
/** Con MR- Dirección activo, la música de escena la lleva Dirección (para que los motivos la fundan): si la escena se activó desde
 *  la barra de escenas de Foundry y su música arrancó por la vía nativa, se para y se le pasa a Dirección. */
async function musicaADireccion(escena) {
  const api = game.modules.get("mr-direccion")?.active ? game.modules.get("mr-direccion").api : null;
  const lista = escena.playlist;
  if (!api?.dispatch || !lista || game.users.activeGM?.id !== game.user.id) return;
  await new Promise(r => setTimeout(r, 800));
  const nativas = lista.sounds.filter(s => s.playing && !s.getFlag("mr-direccion", "ch"));
  if (!nativas.length) return;
  for (const s of nativas) await lista.stopSound(s);
  await api.dispatch("music", escena.id);
}
// Las taras marcadas a un penejota suben su P «hasta que acabe de realizar su próxima acción»: en combate se borran al acabar su turno.
Hooks.on("updateCombat", (combate, cambios) => {
  if (game.user !== game.users.activeGM || !("turn" in cambios || "round" in cambios)) return;
  const actor = combate.combatants.get(combate.previous?.combatantId)?.actor;
  if (actor?.type === "penejota" && actor.system.tarasMarcadas) actor.update({ "system.tarasMarcadas": 0 });
});

Hooks.on("updateScene", (escena, cambios) => {
  if (!cambios.active) return;
  ambienteDeEscena(escena);
  musicaADireccion(escena).catch(err => console.warn(`${ID} | música de escena`, err));
});

/** Pejota nuevo y vacío: se ofrece el creador. */
Hooks.on("createActor", (actor, opciones, userId) => {
  if (userId !== game.user.id || actor.type !== "pejota" || actor.system.concepto || opciones?.desdeAsistente) return;
  if (game.settings.get(ID, "asistenteAutomatico")) AsistentePejota.abrir(actor);
});

/** El panel del dejota se repinta con la mesa. */
for (const h of ["mrAccionMutante.estado", "updateActor"]) {
  Hooks.on(h, () => { for (const a of foundry.applications.instances.values()) if (a instanceof PanelDejota) a.render(); });
}

/** Encuadre de los retratos también en el directorio y en el chat. */
Hooks.on("renderActorDirectory", (_a, html) => pintarRetratos(html));
Hooks.on("renderChatMessageHTML", (_m, html) => pintarRetratos(html));

Hooks.on("getSceneControlButtons", controles => {
  anadirHerramienta(controles, "tokens", { name: "amChequeo", title: "Chequeo", icon: "fa-solid fa-dice-d10", onChange: () => game.mrAccionMutante.dialogoChequeo() });
  if (game.user.isGM) anadirHerramienta(controles, "tokens", { name: "amPanel", title: "Panel del dejota", icon: "fa-solid fa-star", onChange: () => PanelDejota.abrir() });
});

/** Ajustes del juego: importar el contenido y abrir el panel. */
Hooks.on("renderSettings", (_app, html) => {
  if (!game.user.isGM) return;
  const raiz = html instanceof HTMLElement ? html : html?.[0];
  if (!raiz || raiz.querySelector(".mr-am-ajustes")) return;
  const sec = document.createElement("section");
  sec.className = "mr-am-ajustes flexcol";
  sec.innerHTML = `<h4 class="divider">Acción Mutante</h4>
    <button type="button" data-am="panel"><i class="fa-solid fa-star" inert></i> Panel del dejota</button>
    <button type="button" data-am="importar"><i class="fa-solid fa-file-import" inert></i> Importar o actualizar el contenido</button>`;
  sec.addEventListener("click", ev => {
    const b = ev.target.closest("button[data-am]");
    if (b?.dataset.am === "importar") importarTodo({ confirmar: true }); else if (b) PanelDejota.abrir();
  });
  (raiz.querySelector("#settings-game") ?? raiz.querySelector("section.settings") ?? raiz).append(sec);
});

/** Combate: botón «Ha empezado él» y «Putear la cola» en el menú contextual del rastreador. */
Hooks.on("getCombatantContextOptions", (_app, opciones) => {
  opciones.push(
    { name: "¡Ha empezado él! (actúa primero)", icon: '<i class="fa-solid fa-hand-fist"></i>', condition: () => game.user.isGM,
      callback: li => game.combat?.empiezaLaPelea(li.dataset.combatantId) },
    { name: "Putear la cola (1 de puteo)", icon: '<i class="fa-solid fa-biohazard"></i>',
      callback: async li => {
        const c = game.combat, yo = c?.combatants.get(li.dataset.combatantId);
        if (!c || !yo) return;
        const otros = c.combatants.filter(x => x.id !== yo.id);
        const id = await DialogV2.prompt({
          window: { title: `Putear la cola · ${yo.name}`, icon: "fa-solid fa-biohazard" },
          content: `<div class="mr-accion-mutante am-dialogo-cuerpo"><p>Paga 1 punto de puteo y cambia su puesto con:</p><select name="x" class="am-select">${otros.map(o => `<option value="${o.id}">${o.name} (${o.initiative ?? "—"})</option>`).join("")}</select></div>`,
          ok: { label: "Putear", callback: (_e, b) => b.form.x.value }, rejectClose: false
        });
        if (!id) return;
        if (yo.actor?.type === "pejota") { if (yo.actor.system.puteo.value < 1) return ui.notifications.warn("Sin puteo."); await yo.actor.ajustarPuteo(-1); }
        else if (game.user.isGM) await (await import("./module/mesa.mjs")).ajustarPuteoDejota(-1);
        await c.putearLaCola(yo.id, id);
      } }
  );
});

/** Todos los diálogos del sistema llevan su piel (los DialogV2 nacen con la de Foundry). */
Hooks.on("renderDialogV2", (app, el) => {
  const raiz = el instanceof HTMLElement ? el : el?.[0];
  if (raiz?.querySelector(".mr-accion-mutante, .am-dialogo-cuerpo, .am-chequeo")) app.element.classList.add("mr-accion-mutante");
});

/** Los diarios del sistema (manual y aventuras) se leen sobre el papel del libro. */
Hooks.on("renderJournalEntrySheet", (app) => {
  if (app.document?.flags?.[ID] || app.document?.pack?.startsWith(`${ID}.`)) app.element.classList.add("mr-accion-mutante", "am-diario");
});
