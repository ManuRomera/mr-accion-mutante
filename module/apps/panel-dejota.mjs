/**
 * Panel del dejota: su reserva de puteo, los pejotas en la mesa de un vistazo, las tablas de amenaza,
 * las tablas aleatorias del libro y el cierre de sesión (caducidad del puteo) o de aventura.
 */
import { ApplicationV2, DialogV2, esc } from "../compat.mjs";
import { ConMemoria } from "../memoria.mjs";
import { ID, obtenerPuteoDejota, ajustarPuteoDejota, cerrarSesionMesa } from "../mesa.mjs";
import { TABLA_AMENAZAS, TIEMPO, RUTAS, INEPTITUDES, ORDEN_INEPTITUDES } from "../datos.mjs";
import { calcularCaducidadPuteo } from "../reglas.mjs";

export class PanelDejota extends ConMemoria(ApplicationV2) {
  static MEMORIA = "panel-dejota";
  static DEFAULT_OPTIONS = {
    id: "mr-am-panel-dejota",
    classes: ["mr-accion-mutante", "am-panel-dejota"],
    position: { width: 720, height: 760 },
    window: { title: "Panel del dejota", resizable: true, icon: "fa-solid fa-star" },
    actions: {
      puteo: PanelDejota.#puteo, abrir: PanelDejota.#abrir, tabla: PanelDejota.#tabla, cerrar: PanelDejota.#cerrar,
      chuleta: PanelDejota.#chuleta, pjPuteo: PanelDejota.#pjPuteo
    }
  };

  static abrir() { return (foundry.applications.instances.get("mr-am-panel-dejota") ?? new PanelDejota()).render({ force: true }); }

  async _renderHTML() {
    const pjs = game.actors.filter(a => a.type === "pejota" && (a.hasPlayerOwner || game.actors.filter(x => x.type === "pejota").length <= 8));
    const dj = obtenerPuteoDejota();
    const filas = pjs.map(a => {
      const s = a.system, e = s.saludTotal;
      const marcas = ORDEN_INEPTITUDES.filter(k => s.marcasInvolucion[k]).map(k => INEPTITUDES[k].corto).join(" ");
      return `<div class="am-item" data-actor="${a.id}">
        <img src="${a.img}" alt="" style="border-radius:50%;object-fit:cover;object-position:top" data-action="abrir">
        <div><div class="am-item-nombre" data-action="abrir">${esc(a.name)}</div>
          <div class="am-item-datos"><span>Salud <b>${e.restante}/${e.totalMax}</b></span>${e.tieneCritico ? `<span class="am-aviso-p">CRÍTICO</span>` : ""}${s.kaput ? `<span class="am-aviso-p">KAPUT</span>` : ""}
          ${s.tarasTemporales.length ? `<span>Taras: <b>${esc(s.tarasTemporales.join(", "))}</b></span>` : ""}${marcas ? `<span>Ceros: <b>${marcas}</b></span>` : ""}</div></div>
        <div class="am-item-acciones"><span class="am-titular" style="font-size:1.3rem;min-width:2.2rem;text-align:center" data-tooltip="Puteo">${s.puteo.value}</span>
          <button type="button" class="am-icono-boton" data-action="pjPuteo" data-delta="-1" aria-label="Quitar puteo"><i class="fa-solid fa-minus" inert></i></button>
          <button type="button" class="am-icono-boton" data-action="pjPuteo" data-delta="1" aria-label="Dar puteo"><i class="fa-solid fa-plus" inert></i></button></div>
      </div>`;
    }).join("") || `<p class="am-vacio">No hay pejotas en el mundo.</p>`;
    const caduca = calcularCaducidadPuteo({ puteosActualesPejotas: pjs.map(a => a.system.puteo.value), numPejotas: pjs.length || 1 });
    const amenazas = `<table class="am-tabla"><thead><tr><th>Amenaza</th><th>P</th><th>Parcial</th><th>Total</th><th>Penejota</th><th>Salud</th></tr></thead><tbody>
      ${[...TABLA_AMENAZAS].map(a => `<tr><td>${a.grado}</td><td>${a.min}-${a.max === 10 ? "10" : a.max}</td><td>${a.parcial || "Narrativas"}</td><td>${a.total}</td><td>${a.penejota}</td><td>${a.saludPnj}</td></tr>`).join("")}</tbody></table>`;
    const tablas = game.tables.filter(t => t.flags?.[ID]?.clave).map(t => `<button type="button" class="am-boton am-mini am-claro" data-action="tabla" data-id="${t.id}"><i class="fa-solid fa-dice-d10" inert></i><span>${esc(t.name)}</span></button>`).join("")
      || `<p class="am-vacio">Importa el contenido para tener aquí las tablas del libro.</p>`;
    return `<div class="am-dialogo-cuerpo">
      <div class="am-dos-columnas">
        <div>
          <h2 class="am-banda"><i class="fa-solid fa-biohazard" inert></i> Tu reserva de puteo</h2>
          <div style="display:flex;align-items:center;gap:1rem">
            <div class="am-chapa"><span class="am-chapa-etq">Dejota</span><span class="am-chapa-valor">${dj}</span>
              <span class="am-chapa-botones"><button type="button" class="am-icono-boton" data-action="puteo" data-delta="-1" aria-label="Gastar"><i class="fa-solid fa-minus" inert></i></button><button type="button" class="am-icono-boton" data-action="puteo" data-delta="1" aria-label="Sumar"><i class="fa-solid fa-plus" inert></i></button></span></div>
            <p class="am-ayuda-movida">Empiezas cada sesión con tantos puntos como pejotas (más lo que sobró la sesión anterior). Los penejotas cabrones suman su bonus solo para putear con ellos.</p>
          </div>
        </div>
        <div>
          <h2 class="am-banda"><i class="fa-solid fa-flag-checkered" inert></i> Cierre</h2>
          <p class="am-ayuda-movida">Ahora mismo los pejotas tienen ${caduca.totalPuteoPejotas} puntos entre todos; en la mesa sois ${caduca.limite} (con el dejota). ${caduca.excesoParaDejota ? `Sobran <b>${caduca.excesoParaDejota}</b>: pasan a tu reserva para la próxima sesión.` : "No sobra ninguno."}</p>
          <div class="am-fila-botones">
            <button type="button" class="am-boton" data-action="cerrar" data-fin="sesion"><i class="fa-solid fa-moon" inert></i><span>Fin de sesión</span></button>
            <button type="button" class="am-boton am-rojo" data-action="cerrar" data-fin="aventura"><i class="fa-solid fa-flag-checkered" inert></i><span>Fin de aventura</span></button>
          </div>
        </div>
      </div>
      <div><h2 class="am-banda"><i class="fa-solid fa-star" inert></i> Pejotas en la mesa</h2><div class="am-lista-items">${filas}</div></div>
      <div><h2 class="am-banda"><i class="fa-solid fa-skull-crossbones" inert></i> Amenazas y penejotas<span class="am-banda-extra"><button type="button" class="am-boton am-mini am-claro" data-action="chuleta" style="color:#fff;box-shadow:inset 0 0 0 2px #fff"><span>Chuleta</span></button></span></h2>${amenazas}
        <div class="am-dos-columnas"><table class="am-tabla"><thead><tr><th>Tiempo</th><th>Cuenta atrás</th></tr></thead><tbody>${TIEMPO.map(t => `<tr><td>${t.nombre}</td><td>P${t.p}</td></tr>`).join("")}</tbody></table>
        <table class="am-tabla"><thead><tr><th>Ruta</th><th>Amenaza</th></tr></thead><tbody>${RUTAS.map(r => `<tr><td>${r.nombre}</td><td>${r.amenaza}</td></tr>`).join("")}</tbody></table></div></div>
      <div><h2 class="am-banda"><i class="fa-solid fa-dice" inert></i> Tablas del libro</h2><div class="am-fila-botones">${tablas}</div></div>
    </div>`;
  }

  _replaceHTML(html, contenido) { contenido.innerHTML = html; }

  static #puteo(event, b) { ajustarPuteoDejota(Number(b.dataset.delta)).then(() => this.render()); }
  static #abrir(event, b) { game.actors.get(b.closest("[data-actor]")?.dataset.actor)?.sheet.render(true); }
  static async #pjPuteo(event, b) { await game.actors.get(b.closest("[data-actor]")?.dataset.actor)?.ajustarPuteo(Number(b.dataset.delta)); this.render(); }
  static #tabla(event, b) { game.tables.get(b.dataset.id)?.draw(); }
  static #chuleta() { game.journal.find(j => j.flags?.[ID]?.clave === "06-chuleta")?.sheet.render(true); }

  static async #cerrar(event, b) {
    const aventura = b.dataset.fin === "aventura";
    const ok = await DialogV2.confirm({
      window: { title: aventura ? "Fin de aventura" : "Fin de sesión", icon: "fa-solid fa-flag-checkered" },
      content: `<div class="mr-accion-mutante am-dialogo-cuerpo"><p>Cada pejota vuelve a su puteo inicial y lo que sobre por encima de los participantes pasa a tu reserva.${aventura ? " Además se borran las marcas de los rasgos de trasfondo y de comando (vuelven a valer como flipadas)." : ""}</p>
        <p>Recuerda: quien tenga las cuatro ineptitudes marcadas, involuciona ahora.</p></div>`,
      rejectClose: false
    });
    if (!ok) return;
    const r = await cerrarSesionMesa({ finDeAventura: aventura });
    ui.notifications.info(`Sesión cerrada. Tu reserva para la próxima: ${r.puteoDejotaProximaSesion}.`);
    this.render();
  }
}
