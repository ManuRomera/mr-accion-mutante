/**
 * Estado global de la mesa, ajustes de mundo y sincronización por socket para MR- Acción Mutante.
 */
import { soyGM } from "./compat.mjs";
import { calcularCaducidadPuteo } from "./reglas.mjs";

export const ID = "mr-accion-mutante";
export const RUTA = `systems/${ID}`;
export const CANAL_SOCKET = `system.${ID}`;

export function registrarAjustes() {
  const reg = (clave, datos) => game.settings.register(ID, clave, {
    scope: "world",
    config: false,
    onChange: () => Hooks.callAll("mrAccionMutante.estado"),
    ...datos
  });

  reg("versionImportada", { type: String, default: "0.0.0" });
  reg("bienvenida", { type: String, default: "" });
  reg("puteoDejota", { type: Number, default: 4 });

  game.settings.register(ID, "asistenteAutomatico", {
    name: "Abrir asistente al crear un Pejota nuevo",
    hint: "Cuando se crea un Pejota vacío, abre automáticamente el Creador Ranciapocalíptico paso a paso.",
    scope: "client",
    config: true,
    type: Boolean,
    default: true
  });
}

export function obtenerPuteoDejota() {
  try { return Number(game.settings.get(ID, "puteoDejota")) || 0; } catch { return 4; }
}

export async function ajustarPuteoDejota(delta, valorAbsoluto = null) {
  const actual = obtenerPuteoDejota();
  const nuevo = Math.max(0, valorAbsoluto !== null ? Number(valorAbsoluto) : actual + Number(delta));
  if (game.user.isGM) {
    await game.settings.set(ID, "puteoDejota", nuevo);
  } else {
    emitirSocket({ accion: "ajustarPuteoDejota", nuevo });
  }
  return nuevo;
}

/**
 * Ejecuta el protocolo oficial de Fin de Sesión y Caducidad de Puteo (pág. 35):
 * - Comprueba cuántos puntos de puteo conservan los Pejotas del mundo.
 * - Si el total supera `(numPejotas + 1)`, el exceso pasa a la reserva del Dejota para la próxima sesión.
 * - Restablece el puteo de cada Pejota a su máximo permanente (`puteo.max`).
 * - Limpia las casillas de uso único por aventura si `finDeAventura` es true.
 */
export async function cerrarSesionMesa({ finDeAventura = false } = {}) {
  const pejotas = game.actors.filter(a => a.type === "pejota" && a.hasPlayerOwner);
  const lista = pejotas.length ? pejotas : game.actors.filter(a => a.type === "pejota");
  const puteosActuales = lista.map(a => a.system.puteo?.value ?? 1);
  const calculo = calcularCaducidadPuteo({ puteosActualesPejotas: puteosActuales, numPejotas: lista.length || 4 });

  if (game.user.isGM) {
    await game.settings.set(ID, "puteoDejota", calculo.puteoDejotaProximaSesion);
    for (const pj of lista) {
      const cambios = { "system.puteo.value": pj.system.puteo?.max ?? 1, [`flags.${ID}.-=oportunidad`]: null };
      if (finDeAventura) {
        cambios["system.trasfondoUsado"] = {
          concepto: false,
          lugarNacimiento: false,
          residencia: false,
          quieresCargarte: false,
          jugariasPellejo: false,
          cita: false
        };
      }
      await pj.update(cambios);
    }
    if (finDeAventura) {
      for (const c of game.actors.filter(a => a.type === "comando")) {
        const lim = k => c.system[k].map(r => ({ ...r, usado: false }));
        await c.update({ "system.bases": lim("bases"), "system.gentuza": lim("gentuza"), "system.objetivos": lim("objetivos") });
      }
    }
  }
  return calculo;
}

export function emitirSocket(payload) {
  game.socket?.emit(CANAL_SOCKET, payload);
}

const pendientes = new Map();

/** Crea un actor aunque el usuario no tenga permiso de crear actores (lo normal en los jugadores): se lo pide al dejota
 *  activo, que lo crea con el jugador como propietario. Devuelve el actor o null. */
export async function crearActor(datos) {
  if (game.user.can("ACTOR_CREATE")) return Actor.create(datos, { desdeAsistente: true });
  if (!game.users.activeGM) {
    ui.notifications.error("Para crear el pejota hace falta que el dejota esté conectado.");
    return null;
  }
  const peticion = foundry.utils.randomID();
  const respuesta = new Promise(resolve => {
    pendientes.set(peticion, resolve);
    setTimeout(() => { if (pendientes.delete(peticion)) resolve(null); }, 15000);
  });
  emitirSocket({ accion: "crearActor", datos, usuario: game.user.id, peticion });
  const uuid = await respuesta;
  if (!uuid) ui.notifications.error("El dejota no ha respondido: el pejota no se ha creado. Inténtalo de nuevo.");
  return uuid ? fromUuid(uuid) : null;
}

export function escucharSocket() {
  game.socket?.on(CANAL_SOCKET, async payload => {
    if (payload?.accion === "actorCreado") {
      if (payload.para === game.user.id) pendientes.get(payload.peticion)?.(payload.uuid), pendientes.delete(payload.peticion);
      return;
    }
    if (!soyGM() || !payload?.accion) return;
    if (payload.accion === "crearActor") {
      const usuario = game.users.get(payload.usuario);
      if (!usuario || payload.datos?.type !== "pejota") return;
      const actor = await Actor.create({ ...payload.datos, ownership: { default: 0, [usuario.id]: 3 } }, { desdeAsistente: true });
      if (actor && !usuario.character) await usuario.update({ character: actor.id });
      emitirSocket({ accion: "actorCreado", para: usuario.id, peticion: payload.peticion, uuid: actor?.uuid ?? null });
      return;
    }
    if (payload.accion === "ajustarPuteoDejota") {
      await game.settings.set(ID, "puteoDejota", Math.max(0, Number(payload.nuevo) || 0));
    } else if (payload.accion === "actualizarMensaje") {
      const msg = game.messages.get(payload.messageId);
      if (msg) await msg.update(payload.cambios);
    } else if (payload.accion === "actualizarActor") {
      const actor = await fromUuid(payload.actorUuid);
      if (actor) await actor.update(payload.cambios);
    } else if (payload.accion === "recibirDanoActor") {
      const actor = await fromUuid(payload.actorUuid);
      if (actor) await actor.recibirDano(payload.dano, { ignorarProteccion: payload.ignorarProteccion });
    }
  });
}
