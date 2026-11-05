/**
 * MR- Acción Mutante · Punto de entrada del sistema para Foundry VTT (v13 / v14).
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
import "./module/mr-credits.mjs";

const t = k => game.i18n.localize(`MRAM.${k}`);

/** Comprueba si el mundo está recién creado (ignorando escenas por defecto de Foundry con fondo `nue/`). */
function mundoVacio() {
  const escenasAjenas = game.scenes.contents.filter(s => !s.flags?.[ID] && !String(s.background?.src ?? "").startsWith("nue/"));
  return escenasAjenas.length === 0 && game.actors.size === 0 && game.journal.size === 0 && game.items.size === 0;
}

/** No pisa los Pejotas que ya existan en el mundo al reimportar la aventura. */
function respetarPJ(_adventure, _formData, toCreate, toUpdate) {
  for (const col of [toCreate, toUpdate]) {
    if (!col?.Actor) continue;
    col.Actor = col.Actor.filter(a => {
      const existente = game.actors.get(a._id);
      return !existente || existente.type !== "pejota";
    });
  }
}

/** Registra el paquete de dirección en MR- Dirección si el módulo está activo. */
async function registrarPackDireccion() {
  const api = game.modules.get("mr-direccion")?.api || game.mrDireccion;
  if (!api?.registerPack) return;
  try {
    const resp = await fetch(`${RUTA}/content/direccion-es.json`);
    if (resp.ok) api.registerPack(await resp.json());
  } catch (err) {
    console.warn(`${ID} | No se pudo registrar el paquete de MR- Dirección`, err);
  }
}

/** Importa el documento Adventure completo con carpetas, pejotas, penejotas, escenas, diarios y macros. */
export async function importarCampana({ confirmar = false } = {}) {
  if (!game.user.isGM) return;
  const pack = game.packs.get(`${ID}.aventuras`);
  if (!pack) return ui.notifications.error("No se encontró el compendio de aventuras de MR- Acción Mutante.");
  const adv = (await pack.getDocuments())[0];
  if (!adv) return;

  if (confirmar) {
    const ok = await DialogV2.confirm({
      window: { title: t("Importar"), icon: "fa-solid fa-file-import" },
      content: `<p>${t("ImportarAviso")}</p>`,
      yes: { label: t("Importar"), icon: "fa-solid fa-file-import" },
      no: { label: "Cancelar" },
      rejectClose: false
    });
    if (!ok) return;
  }

  await adv.import({ dialog: false, preImport: [respetarPJ] });

  // Asigna el autor real a las macros importadas y las coloca en huecos libres de la barra rápida
  for (const m of game.macros) {
    if (m.flags?.[ID]?.clave && !game.users.get(m._source.author)) {
      await m.update({ author: game.user.id });
    }
  }
  const clavesMacros = ["panel-dejota", "chequeo-mutante", "creador-pejota", "fin-sesion", "chuleta-reglas"];
  const macros = clavesMacros.map(c => game.macros.find(m => m.flags?.[ID]?.clave === c)).filter(Boolean);
  for (const [i, m] of macros.entries()) {
    if (!game.user.hotbar?.[i + 1]) await game.user.assignHotbarMacro(m, i + 1);
  }

  await game.settings.set(ID, "versionImportada", game.system.version || "1.0.0");
  await game.scenes.find(s => s.flags?.[ID]?.clave === "portada")?.activate();
  game.journal.find(j => j.flags?.[ID]?.clave === "00-guia-rapida")?.sheet.render(true);
  await registrarPackDireccion();
  ui.notifications.info(t("Importada"));
}

Hooks.once("init", () => {
  CONFIG.Actor.documentClass = ActorAM;
  CONFIG.Item.documentClass = ItemAM;
  CONFIG.Combat.documentClass = CombatAM;

  Object.assign(CONFIG.Actor.dataModels, MODELOS_ACTOR);
  Object.assign(CONFIG.Item.dataModels, MODELOS_ITEM);

  CONFIG.Actor.trackableAttributes = {
    pejota: { bar: ["salud", "puteo"], value: ["pasta"] },
    penejota: { bar: ["salud"], value: ["pf", "pm"] },
    vehiculo: { bar: ["salud"], value: ["precariedad"] }
  };

  // En Acción Mutante la iniciativa es 1d10 y el valor más bajo actúa primero (CombatAM._sortCombatants)
  CONFIG.Combat.initiative = { formula: "1d10", decimals: 0 };

  const hojasActor = {
    pejota: HojaPejota,
    penejota: HojaPenejota,
    comando: HojaComando,
    vehiculo: HojaVehiculo
  };
  for (const [tipo, Hoja] of Object.entries(hojasActor)) {
    DocumentSheetConfig.registerSheet(Actor, ID, Hoja, { types: [tipo], makeDefault: true, label: "MR- Acción Mutante" });
  }

  DocumentSheetConfig.registerSheet(Item, ID, HojaItem, {
    types: ["arma", "explosivo", "armadura", "equipo", "municion", "droga", "flipada", "tara", "concepto"],
    makeDefault: true,
    label: "MR- Acción Mutante"
  });

  registrarAjustes();
  registrarAccesibilidad();

  game.mrAccionMutante = {
    abrirPanelDejota: () => PanelDejota.abrir(),
    abrirAsistente: actor => AsistentePejota.abrir(actor ?? game.user.character),
    dialogoChequeo: (actor, opts) => dialogoChequeo(actor ?? game.user.character ?? game.actors.find(a => a.type === "pejota" && a.isOwner), opts),
    ejecutarChequeo,
    cerrarSesionMesa,
    importarCampana,
    diagnostico
  };
});

Hooks.once("ready", async () => {
  escucharSocket();
  escucharChat();
  await registrarPackDireccion();
  console.info(`MR- Acción Mutante ${game.system.version} · Foundry ${game.version} (gen. ${generacion()})`);

  if (!soyGM()) return;
  const verActual = game.system.version || "1.0.0";
  const verImp = game.settings.get(ID, "versionImportada") || "0.0.0";

  if (verImp === "0.0.0" && mundoVacio()) {
    const eleccion = await DialogV2.wait({
      window: { title: t("BienvenidaTitulo"), icon: "fa-solid fa-radiation" },
      content: `<p>${t("BienvenidaTexto")}</p>`,
      buttons: [
        { action: "todo", label: t("ImportarTodo"), icon: "fa-solid fa-file-import", default: true },
        { action: "compendios", label: t("SoloCompendios"), icon: "fa-solid fa-book" }
      ],
      rejectClose: false
    });
    if (eleccion === "todo") {
      try { await importarCampana(); } catch (err) { console.error(`${ID} | Error al importar campaña`, err); }
    } else {
      await game.settings.set(ID, "versionImportada", verActual);
      ui.notifications.info(t("SoloCompendiosAviso"));
    }
  } else if (verImp !== "0.0.0" && foundry.utils.isNewerVersion(verActual, verImp)) {
    const ok = await DialogV2.confirm({
      window: { title: t("Actualizar"), icon: "fa-solid fa-radiation" },
      content: `<p>${game.i18n.format("MRAM.ActualizarAviso", { version: verActual })}</p>`,
      rejectClose: false
    });
    if (ok) await importarCampana();
    else await game.settings.set(ID, "versionImportada", verActual);
  }
});

Hooks.on("mrDireccion.ready", () => registrarPackDireccion());

/** Al crear un Pejota vacío nuevo, abre el Asistente Ranciapocalíptico si el ajuste está activo. */
Hooks.on("createActor", (actor, _opciones, userId) => {
  if (userId !== game.user.id || actor.type !== "pejota" || actor.system.concepto) return;
  if (game.settings.get(ID, "asistenteAutomatico")) AsistentePejota.abrir(actor);
});

/** Repinta el Panel del Dejota cuando cambian los ajustes de mesa o los actores. */
Hooks.on("mrAccionMutante.estado", () => {
  for (const app of foundry.applications.instances.values()) {
    if (app instanceof PanelDejota) app.render();
  }
});

Hooks.on("updateActor", () => {
  for (const app of foundry.applications.instances.values()) {
    if (app instanceof PanelDejota) app.render();
  }
});

/** En escenas de imagen (teatro de la mente), cambia el token circular por la figura de cuerpo entero recortada. */
Hooks.on("preCreateToken", tokenDoc => {
  const figura = tokenDoc.actor?.flags?.[ID]?.figura;
  if (!figura || !tokenDoc.parent?.flags?.[ID]?.imagen) return;
  tokenDoc.updateSource({ "texture.src": figura, "texture.fit": "contain", "ring.enabled": false });
});

/** Botón directo en el Directorio de Actores. */
Hooks.on("renderActorDirectory", (_app, html) => {
  const raiz = html instanceof HTMLElement ? html : html?.[0];
  const acciones = raiz?.querySelector(".header-actions");
  if (!acciones || acciones.querySelector(".am-boton-directorio")) return;
  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = "am-boton-directorio";
  boton.innerHTML = `<i class="fa-solid fa-radiation" inert></i><span>Panel del Dejota</span>`;
  boton.addEventListener("click", () => PanelDejota.abrir());
  acciones.append(boton);
});

/** Controles de escena en la barra de tokens: Panel del Dejota y Chequeo Ranciapocalíptico a un clic. */
Hooks.on("getSceneControlButtons", controles => {
  anadirHerramienta(controles, "tokens", {
    name: "amPanelDejota",
    title: "Panel del Dejota · Mesa Mutante",
    icon: "fa-solid fa-radiation",
    onChange: () => PanelDejota.abrir()
  });
  anadirHerramienta(controles, "tokens", {
    name: "amChequeo",
    title: "Lanzar Chequeo / Movida (2d10)",
    icon: "fa-solid fa-dice-d10",
    onChange: () => game.mrAccionMutante.dialogoChequeo()
  });
});

/** Botones de reimportación y herramientas en la pestaña de Configuración. */
Hooks.on("renderSettings", (_app, html) => {
  if (!game.user.isGM) return;
  const raiz = html instanceof HTMLElement ? html : html?.[0];
  if (!raiz || raiz.querySelector(".mr-am-ajustes")) return;
  const sec = document.createElement("section");
  sec.className = "mr-am-ajustes flexcol";
  sec.innerHTML = `<h4 class="divider">MR- Acción Mutante</h4>
    <button type="button" data-am="panel"><i class="fa-solid fa-radiation" inert></i> Panel del Dejota</button>
    <button type="button" data-am="importar"><i class="fa-solid fa-file-import" inert></i> ${t("Importar")}</button>`;
  sec.addEventListener("click", ev => {
    const b = ev.target.closest("button[data-am]");
    if (!b) return;
    if (b.dataset.am === "importar") importarCampana({ confirmar: true });
    else PanelDejota.abrir();
  });
  (raiz.querySelector("#settings-game") || raiz.querySelector("section.settings") || raiz.querySelector(".settings-list") || raiz).append(sec);
});
