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

export function escucharSocket() {
  game.socket?.on(CANAL_SOCKET, async payload => {
    if (!soyGM() || !payload?.accion) return;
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
