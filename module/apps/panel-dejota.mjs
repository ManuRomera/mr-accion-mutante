/**
 * Panel del Dejota y Chuleta Ranciapocalíptica para MR- Acción Mutante.
 * Controla la reserva global de Puteo del Dejota, el reloj de «Luchar contra el tiempo»,
 * el Factor Ira, el protocolo de Fin de Sesión (caducidad de puteo), las tablas del manual
 * y la vista rápida de todos los Pejotas de la mesa.
 */
import { ApplicationV2, DialogV2, esc } from "../compat.mjs";
import { ConMemoria } from "../memoria.mjs";
import { ID, obtenerPuteoDejota, ajustarPuteoDejota, cerrarSesionMesa } from "../mesa.mjs";
import { TABLA_AMENAZAS, TABLAS_MANUAL, MOVIDAS } from "../datos.mjs";
import { dialogoChequeo } from "../chat.mjs";

export class PanelDejota extends ConMemoria(ApplicationV2) {
  static MEMORIA = "panel-dejota";

  static DEFAULT_OPTIONS = {
    id: "mr-am-panel-dejota",
    classes: ["mr-accion-mutante", "am-hoja", "am-panel-dejota"],
    position: { width: 680, height: 700 },
    window: { title: "Panel del Dejota · Mesa Mutante", resizable: true, icon: "fa-solid fa-radiation" }
  };

  tabGroups = { principal: "mesa" };

  static abrir() {
    return (foundry.applications.instances.get("mr-am-panel-dejota") ?? new PanelDejota()).render({ force: true });
  }

  async _renderHTML() {
    const tab = this.tabGroups.principal || "mesa";
    const puteoDJ = obtenerPuteoDejota();
    const reloj = Number(game.settings.get(ID, "relojTiempo")) || 6;
    const factorIra = Number(game.settings.get(ID, "factorIra")) || 1;
    const esGM = game.user.isGM;

    const pejotas = game.actors.filter(a => a.type === "pejota");
    const filasPejotas = pejotas.map(pj => {
      const s = pj.system;
      return `<div class="am-mesa-pj-card" data-actor-id="${pj.id}">
        <img src="${esc(pj.img)}" alt="${esc(pj.name)}" data-accion="abrir-ficha" data-actor-id="${pj.id}">
        <div class="am-mesa-pj-info">
          <strong data-accion="abrir-ficha" data-actor-id="${pj.id}">${esc(pj.name)} ${s.mote ? `<small>«${esc(s.mote)}»</small>` : ""}</strong>
          <div class="am-mesa-pj-inep">
            <span>TOR ${s.ineptitudes.torpeza}%${s.marcasInvolucion.torpeza ? "★" : ""}</span>
            <span>DEB ${s.ineptitudes.debilidad}%${s.marcasInvolucion.debilidad ? "★" : ""}</span>
            <span>EST ${s.ineptitudes.estupidez}%${s.marcasInvolucion.estupidez ? "★" : ""}</span>
            <span>ASO ${s.ineptitudes.asocialidad}%${s.marcasInvolucion.asocialidad ? "★" : ""}</span>
          </div>
          <div class="am-mesa-pj-salud">
            <span>Salud: L ${s.salud.leve.actual}/${s.salud.leve.max} · G ${s.salud.grave.actual}/${s.salud.grave.max} · C ${s.salud.critico.actual}/${s.salud.critico.max}</span>
            <span class="am-pildora">Puteo: <b>${s.puteo.value}/${s.puteo.max}</b></span>
          </div>
        </div>
        <button type="button" class="am-btn-mini" data-accion="tirar-pj" data-actor-id="${pj.id}" title="Pedir o lanzar chequeo con este Pejota">
          <i class="fa-solid fa-dice-d10" inert></i>
        </button>
      </div>`;
    }).join("");

    const filasAmenazas = TABLA_AMENAZAS.map(a => `
      <tr>
        <td><b>P ${a.min}–${a.max}</b></td>
        <td>${esc(a.grado)}</td>
        <td>${esc(a.penejota)}</td>
        <td>${esc(a.textoParcial)}</td>
        <td><b>${esc(a.textoTotal)}</b></td>
        <td>${a.saludPnj} casillas</td>
      </tr>`).join("");

    const botonesTablas = Object.entries(TABLAS_MANUAL).map(([clave, t]) => `
      <button type="button" class="am-btn am-btn-secundario" data-accion="tirar-tabla" data-tabla="${clave}">
        <i class="fa-solid fa-dice" inert></i> ${esc(t.nombre)}
      </button>`).join("");

    return `<div class="am-ficha-contenedor">
      <!-- Controles superiores de la Mesa -->
      <section class="am-panel-controles-top">
        <div class="am-control-caja am-control-puteo-dj">
          <span class="am-control-titulo"><i class="fa-solid fa-skull" inert></i> PUTEO DEL DEJOTA</span>
          <div class="am-puteo-controles">
            ${esGM ? `<button type="button" data-accion="dj-puteo-menos">−</button>` : ""}
            <strong class="am-numero-grande">${puteoDJ}</strong>
            ${esGM ? `<button type="button" data-accion="dj-puteo-mas">+</button>` : ""}
          </div>
          <small>Empieza sesión con N.º de Pejotas + exceso</small>
        </div>

        <div class="am-control-caja">
          <span class="am-control-titulo"><i class="fa-solid fa-hourglass-half" inert></i> LUCHAR CONTRA EL TIEMPO</span>
          <div class="am-reloj-botones">
            <button type="button" class="am-btn-mini ${reloj === 6 ? "activo" : ""}" data-accion="set-reloj" data-valor="6">Escaso (P6)</button>
            <button type="button" class="am-btn-mini ${reloj === 4 ? "activo" : ""}" data-accion="set-reloj" data-valor="4">Muy escaso (P4)</button>
            <button type="button" class="am-btn-mini ${reloj === 2 ? "activo" : ""}" data-accion="set-reloj" data-valor="2">Al límite (P2)</button>
            <button type="button" class="am-btn-mini ${reloj === 0 ? "activo" : ""}" data-accion="set-reloj" data-valor="0">¡BUM!</button>
          </div>
          <small>Cada «Ups» baja un escalón la P</small>
        </div>

        <div class="am-control-caja">
          <span class="am-control-titulo"><i class="fa-solid fa-fire-flame-curved" inert></i> FACTOR IRA</span>
          <div class="am-reloj-botones">
            ${[1, 2, 3, 4, 5].map(n => `<button type="button" class="am-btn-mini ${factorIra === n ? "activo" : ""}" data-accion="set-ira" data-valor="${n}">${n}</button>`).join("")}
          </div>
          <small>${"🔥".repeat(factorIra)} Intensidad dramática</small>
        </div>
      </section>

      <nav class="am-tabs">
        <button type="button" class="am-tab ${tab === "mesa" ? "activa" : ""}" data-tab="mesa">
          <i class="fa-solid fa-users" inert></i> Comando, Sesión y Tablas
        </button>
        <button type="button" class="am-tab ${tab === "chuleta" ? "activa" : ""}" data-tab="chuleta">
          <i class="fa-solid fa-book-skull" inert></i> Chuleta Oficial de Reglas (págs. 204–207)
        </button>
      </nav>

      <div class="am-cuerpo">
        <section class="am-seccion-tab ${tab === "mesa" ? "activa" : ""}" data-tab-content="mesa">
          <div class="am-subbloque">
            <div class="am-titulo-bloque-flex">
              <h3><i class="fa-solid fa-users-viewfinder" inert></i> Estado de los Pejotas en la Mesa</h3>
              ${esGM ? `<button type="button" class="am-btn am-btn-primario" data-accion="fin-sesion" title="Calcula la caducidad de Puteo al final de la sesión (si los PJ acumulan más de N+1 puntos, el exceso pasa al Dejota)">
                <i class="fa-solid fa-flag-checkered" inert></i> Fin de Sesión (Caducidad de Puteo)
              </button>` : ""}
            </div>
            <div class="am-mesa-pj-grid">
              ${filasPejotas || `<p class="am-vacio">No hay Pejotas en el mundo todavía. Importa la campaña o crea uno nuevo.</p>`}
            </div>
          </div>

          <div class="am-subbloque">
            <h3><i class="fa-solid fa-dice" inert></i> Tablas Oficiales del Manual y Aventuras (1d10)</h3>
            <div class="am-grid-2">${botonesTablas}</div>
          </div>
        </section>

        <section class="am-seccion-tab ${tab === "chuleta" ? "activa" : ""}" data-tab-content="chuleta">
          <div class="am-subbloque">
            <h3>Tabla de Amenazas y Penejotas (pág. 204)</h3>
            <table class="am-tabla-reglas">
              <thead>
                <tr><th>Precariedad</th><th>Amenaza</th><th>Penejota</th><th>Parcial (Casi éxito)</th><th>Total (Desastre)</th><th>Salud PNJ</th></tr>
              </thead>
              <tbody>${filasAmenazas}</tbody>
            </table>
          </div>

          <div class="am-subbloque">
            <h3>Fluctuación de la Precariedad (pág. 204)</h3>
            <ul class="am-lista-chuleta">
              <li><b>Importante:</b> Los modificadores cambian la <b>P efectiva</b> para superar el dado de unidades, pero el daño parcial/total depende siempre de la <b>P inicial</b> de la amenaza.</li>
              <li><b>Cargar cosas en el macuto:</b> −1 a la P (solo en chequeos de Torpeza).</li>
              <li><b>Tener al menos 1 casilla de daño Crítico:</b> −2 a la P en todos los chequeos.</li>
              <li><b>Acciones múltiples en el mismo turno:</b> −2 a la P por cada acción adicional para Pejotas (o +2 a la PF/PM de un Penejota por cada acción extra que realice).</li>
              <li><b>Reintentar un chequeo fallado / Enemigo en defensa total:</b> −2 a la P.</li>
              <li><b>Currárselo / Ayuda de un aliado:</b> +1 a la P.</li>
              <li><b>Oportunidad de un «Ups» previo:</b> +2 a la P (cambiando de enfoque).</li>
              <li><b>Marcar taras en un Penejota (gastando 1 Puteo):</b> +2 a la P por la primera tara marcada en el turno y +1 por cada tara adicional hasta que termine la próxima acción del PNJ.</li>
            </ul>
          </div>
        </section>
      </div>
    </div>`;
  }

  _replaceHTML(html, contenido) {
    contenido.innerHTML = html;

    contenido.querySelectorAll(".am-tab").forEach(b => b.addEventListener("click", () => {
      this.changeTab(b.dataset.tab, "principal");
      this.render();
    }));

    contenido.querySelectorAll("[data-accion]").forEach(el => {
      el.addEventListener("click", ev => {
        ev.preventDefault();
        this.#accion(el.dataset.accion, el);
      });
    });
  }

  async #accion(accion, el) {
    if (accion === "dj-puteo-menos") await ajustarPuteoDejota(-1);
    if (accion === "dj-puteo-mas") await ajustarPuteoDejota(+1);
    if (accion === "set-reloj" && game.user.isGM) {
      const val = Number(el.dataset.valor);
      await game.settings.set(ID, "relojTiempo", val);
      await ChatMessage.create({
        content: `<div class="mr-accion-mutante am-tarjeta-chat"><div class="am-chat-resultado-banner ${val === 0 ? "am-res-desastre" : "am-res-casi"}"><i class="fa-solid fa-hourglass-half" inert></i> RELOJ DE TIEMPO: ${val === 0 ? "¡TIEMPO AGOTADO!" : `PRECARIEDAD P${val}`}</div></div>`
      });
    }
    if (accion === "set-ira" && game.user.isGM) {
      await game.settings.set(ID, "factorIra", Number(el.dataset.valor));
    }
    if (accion === "abrir-ficha") {
      game.actors.get(el.dataset.actorId)?.sheet?.render({ force: true });
    }
    if (accion === "tirar-pj") {
      const pj = game.actors.get(el.dataset.actorId);
      if (pj) dialogoChequeo(pj);
    }
    if (accion === "fin-sesion") {
      const ok = await DialogV2.confirm({
        window: { title: "Fin de Sesión · Caducidad del Puteo (pág. 35)", icon: "fa-solid fa-flag-checkered" },
        content: `<p>¿Cerrar la sesión actual? Se comprobará si los Pejotas acumulan más de <b>(N.º de Pejotas + 1)</b> puntos de Puteo: el exceso pasará a la reserva inicial del Dejota para la próxima sesión y cada Pejota volverá a su puntuación permanente de Puteo.</p>`,
        rejectClose: false
      });
      if (!ok) return;
      const calc = await cerrarSesionMesa();
      await ChatMessage.create({
        content: `<div class="mr-accion-mutante am-tarjeta-chat">
          <div class="am-chat-resultado-banner am-res-casi"><i class="fa-solid fa-flag-checkered" inert></i> FIN DE SESIÓN · CADUCIDAD DEL PUTEO</div>
          <p class="am-chat-texto-movida">
            Puteo acumulado por los ${calc.numPejotas} Pejotas: <b>${calc.totalPuteoPejotas}</b> (Límite sin caducar: ${calc.limite}).<br>
            Exceso que pasa al Dejota: <b>+${calc.excesoParaDejota}</b>.<br>
            <b>Reserva inicial del Dejota para la próxima sesión: ${calc.puteoDejotaProximaSesion} puntos.</b>
          </p>
        </div>`
      });
    }
    if (accion === "tirar-tabla") {
      const tabla = TABLAS_MANUAL[el.dataset.tabla];
      if (!tabla) return;
      const roll = await new Roll(tabla.formula).evaluate();
      const total = roll.total;
      const fila = tabla.filas.find(([min, max]) => total >= min && total <= max) ?? tabla.filas[0];
      await ChatMessage.create({
        content: `<div class="mr-accion-mutante am-tarjeta-chat">
          <header class="am-chat-cabecera">
            <div class="am-chat-movida">${esc(tabla.nombre)}</div>
            <div class="am-chat-sub">${esc(tabla.origen)} · Dado 1d10 = <b>${total}</b></div>
          </header>
          <p class="am-chat-texto-movida">${fila[2]}</p>
        </div>`
      });
    }
  }
}
