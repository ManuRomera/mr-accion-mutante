/**
 * Hoja de Pejota (Mutante) · ApplicationV2 con ConMemoria, Modo Compacto (`mr-resumida`)
 * y conmutador entre Estética Fanzine Ranciapocalíptica y Vista Ficha Oficial (pág. 210).
 */
import { ActorSheetV2, DialogV2, esc } from "../compat.mjs";
import { ConMemoria } from "../memoria.mjs";
import { ID, ajustarPuteoDejota } from "../mesa.mjs";
import { INEPTITUDES, ORDEN_INEPTITUDES, MOVIDAS, CATALOGO_ARMAS, CATALOGO_EXPLOSIVOS, CATALOGO_ARMADURAS, CATALOGO_EQUIPO, CATALOGO_MUNICION, CATALOGO_DROGAS } from "../datos.mjs";
import { dialogoChequeo, ejecutarChequeo } from "../chat.mjs";
import { AsistentePejota } from "../apps/asistente.mjs";

export class HojaPejota extends ConMemoria(ActorSheetV2) {
  static COMPACTO = { width: 540, height: 640 };
  static SCROLL_MEMORIA = [".am-cuerpo"];

  static DEFAULT_OPTIONS = {
    classes: ["mr-accion-mutante", "am-hoja", "am-hoja-pejota"],
    position: { width: 860, height: 840 },
    window: { resizable: true, icon: "fa-solid fa-skull-crossbones" }
  };

  tabGroups = { principal: "mutante" };

  get title() {
    const mote = this.document.system.mote ? ` «${this.document.system.mote}»` : "";
    return `${this.document.name}${mote}`;
  }

  async _renderHTML() {
    const actor = this.document;
    const sys = actor.system;
    const tab = this.tabGroups.principal || "mutante";
    const inv = sys.inventario ?? { encimaUsados: 0, encimaMax: 8, macutoUsados: 0, macutoMax: 15, tieneMacuto: false, penalizacionTorpeza: 0 };

    // Casillas de Salud con corazón
    const renderCasillasSalud = (tramo, max, actual, etiq) => {
      let cajas = "";
      for (let i = 1; i <= max; i++) {
        const marcada = i <= actual;
        cajas += `<button type="button" class="am-casilla-salud ${marcada ? "marcada" : ""}" data-accion="casilla-salud" data-tramo="${tramo}" data-valor="${i}" title="${etiq} (${i}/${max})">
          <i class="fa-solid ${marcada ? "fa-heart-crack" : "fa-heart"}" inert></i>
        </button>`;
      }
      return cajas;
    };

    // Bloque de las 4 Ineptitudes
    const ineptitudesHtml = ORDEN_INEPTITUDES.map(k => {
      const info = INEPTITUDES[k];
      const val = sys.ineptitudes[k] ?? 50;
      const invMarcada = Boolean(sys.marcasInvolucion?.[k]);
      const penMacuto = k === "torpeza" && inv.penalizacionTorpeza < 0
        ? `<span class="am-badge-alerta" title="Penalización por Macuto/Sobrecarga en Torpeza">${inv.penalizacionTorpeza} P</span>`
        : "";
      return `<div class="am-ineptitud-card">
        <div class="am-inep-top">
          <button type="button" class="am-btn-inep-tirar" data-accion="tirar-ineptitud" data-ineptitud="${k}" title="Hacer chequeo de ${info.nombre} (${ info.descripcion })">
            <i class="${info.icono}" inert></i> <span>${info.nombre}</span>
          </button>
          ${penMacuto}
        </div>
        <div class="am-inep-centro">
          <input type="number" name="system.ineptitudes.${k}" value="${val}" min="1" max="100" class="am-input-porcentaje">
          <span class="am-simbolo-porcentaje">%</span>
          <button type="button" class="am-btn-dado-rapido" data-accion="tirar-ineptitud" data-ineptitud="${k}" title="Tirar ${info.nombre}">
            <i class="fa-solid fa-dice-d10" inert></i>
          </button>
        </div>
        <label class="am-inep-involucion" title="Marca de involución al sacar un «Cero a la izquierda» (01 a 09)">
          <input type="checkbox" name="system.marcasInvolucion.${k}" ${invMarcada ? "checked" : ""}>
          <span>Cero a la izq.</span>
        </label>
      </div>`;
    }).join("");

    // Flipadas agrupadas por ineptitud
    const flipadasHtml = ORDEN_INEPTITUDES.map(k => {
      const info = INEPTITUDES[k];
      const lista = sys.flipadas?.[k] ?? [];
      const filas = lista.map((f, idx) => `
        <div class="am-chip-item am-chip-flipada">
          <button type="button" class="am-chip-usar" data-accion="usar-flipada" data-ineptitud="${k}" data-nombre="${esc(f)}" title="Anunciar y usar esta Flipada en el chat">
            <i class="fa-solid fa-bolt" inert></i> ${esc(f)}
          </button>
          <button type="button" class="am-chip-borrar" data-accion="borrar-flipada" data-ineptitud="${k}" data-idx="${idx}" title="Eliminar flipada">
            <i class="fa-solid fa-xmark" inert></i>
          </button>
        </div>`).join("");
      return `<div class="am-grupo-flipada">
        <div class="am-grupo-flipada-cab">
          <span><i class="${info.icono}" inert></i> ${info.nombre}</span>
          <button type="button" class="am-btn-mini" data-accion="anadir-flipada" data-ineptitud="${k}" title="Añadir flipada a ${info.nombre}">
            <i class="fa-solid fa-plus" inert></i>
          </button>
        </div>
        <div class="am-chips-wrap">${filas || `<span class="am-vacio">Sin flipadas</span>`}</div>
      </div>`;
    }).join("");

    // Taras permanentes y temporales
    const tarasPermHtml = (sys.tarasPermanentes ?? []).map((t, idx) => `
      <div class="am-chip-item am-chip-tara-perm">
        <span><i class="fa-solid fa-Biohazard" inert></i> ${esc(t)}</span>
        <button type="button" class="am-chip-borrar" data-accion="borrar-tara-perm" data-idx="${idx}" title="Eliminar tara permanente"><i class="fa-solid fa-xmark" inert></i></button>
      </div>`).join("");

    const tarasTempHtml = (sys.tarasTemporales ?? []).map((t, idx) => `
      <div class="am-chip-item am-chip-tara-temp">
        <span><i class="fa-solid fa-bandage" inert></i> ${esc(t)}</span>
        <button type="button" class="am-chip-borrar" data-accion="borrar-tara-temp" data-idx="${idx}" title="Curar / quitar tara temporal"><i class="fa-solid fa-xmark" inert></i></button>
      </div>`).join("");

    // Botones rápidos de Movidas
    const movidasRapidasHtml = MOVIDAS.filter(m => m.categoria !== "aventura").map(m => `
      <button type="button" class="am-btn-movida" data-accion="lanzar-movida" data-movida="${m.clave}" data-ineptitud="${m.ineptitud}" data-p="${m.precariedadBase}" title="${esc(m.descripcion)}">
        <b>${esc(m.nombre)}</b>
        <small>${INEPTITUDES[m.ineptitud]?.corto ?? "TOR"} · P${m.precariedadBase}</small>
      </button>`).join("");

    // Inventario y armas
    const items = actor.items.contents;
    const renderFilaItem = it => {
      const s = it.system;
      const esArma = it.type === "arma";
      const esExplosivo = it.type === "explosivo";
      const esArmadura = it.type === "armadura";
      const esDroga = it.type === "droga";
      const calEstrellas = "★".repeat(s.calidad || 2) + "☆".repeat(3 - (s.calidad || 2));
      return `<div class="am-item-fila" data-item-id="${it.id}">
        <div class="am-item-info">
          <strong class="am-item-nombre" data-accion="editar-item" data-item-id="${it.id}">${esc(it.name)}</strong>
          <span class="am-item-meta">
            <span class="am-calidad-badge" title="Calidad ${s.calidad} (clic para ciclar)" data-accion="ciclar-calidad" data-item-id="${it.id}">Cal. ${calEstrellas}</span>
            <span>${s.espacios === 0 ? "Minúsculo (0)" : `${s.espacios} hueco(s)`}</span>
            ${esArma ? `<span class="am-tag-dano">Daño ${s.dano}${s.subtipo === "cuerpo" ? " (+1 CaC)" : ""}</span>` : ""}
            ${esArma && s.recarga > 0 ? `<span class="am-tag-recarga">Munición: <b>${s.recargaActual}/${s.recarga}</b></span>` : ""}
            ${esExplosivo ? `<span class="am-tag-dano">Estab. ${s.estabilidad} · Daño ${s.danoParcial}/${s.danoTotal}</span>` : ""}
            ${esArmadura ? `<span class="am-tag-prot">Protección ${s.proteccion}/${s.proteccionMax}</span>` : ""}
            ${s.tara ? `<span class="am-tag-tara">Tara: ${esc(s.tara)}</span>` : ""}
          </span>
        </div>
        <div class="am-item-controles">
          ${esArma ? `<button type="button" class="am-btn-mini am-btn-atacar" data-accion="atacar-arma" data-item-id="${it.id}" title="Atacar con ${esc(it.name)}"><i class="fa-solid fa-crosshairs" inert></i> Atacar</button>` : ""}
          ${esArma && s.recarga > 0 ? `<button type="button" class="am-btn-mini" data-accion="recargar-arma" data-item-id="${it.id}" title="Recargar arma"><i class="fa-solid fa-rotate" inert></i></button>` : ""}
          ${esExplosivo ? `<button type="button" class="am-btn-mini am-btn-atacar" data-accion="usar-explosivo" data-item-id="${it.id}" title="Manipular o lanzar explosivo"><i class="fa-solid fa-bomb" inert></i> Usar</button>` : ""}
          ${esDroga ? `<button type="button" class="am-btn-mini am-btn-aviso" data-accion="consumir-droga" data-item-id="${it.id}" title="Consumir dosis"><i class="fa-solid fa-pills" inert></i></button>` : ""}
          <select class="am-sel-ubicacion" data-accion="cambiar-ubicacion" data-item-id="${it.id}" title="Dónde llevas guardado el objeto">
            <option value="encima" ${s.ubicacion === "encima" ? "selected" : ""}>Encima</option>
            <option value="macuto" ${s.ubicacion === "macuto" ? "selected" : ""}>Macuto</option>
            <option value="base" ${s.ubicacion === "base" ? "selected" : ""}>En la base</option>
          </select>
          <button type="button" class="am-btn-mini" data-accion="editar-item" data-item-id="${it.id}" title="Editar objeto"><i class="fa-solid fa-pen" inert></i></button>
          <button type="button" class="am-btn-mini am-btn-peligro" data-accion="borrar-item" data-item-id="${it.id}" title="Tirar objeto"><i class="fa-solid fa-trash" inert></i></button>
        </div>
      </div>`;
    };

    const barraHuecos = (usados, max, clase = "") => {
      let html = "";
      for (let i = 1; i <= max; i++) {
        html += `<span class="am-hueco-slot ${i <= usados ? "ocupado" : ""} ${clase}">${i}</span>`;
      }
      return html;
    };

    return `<div class="am-ficha-contenedor">
      <!-- Barra superior de herramientas de la ficha -->
      <div class="am-barra-herramientas">
        <div class="am-barra-izq">
          <span class="am-sello-sistema">ACCIÓN MUTANTE</span>
          ${sys.oportunidadUps ? `<span class="am-pildora am-pildora-exito"><i class="fa-solid fa-lightbulb" inert></i> Oportunidad activa (+2 P)</span>` : ""}
          ${sys.bonoACien3d10 ? `<span class="am-pildora am-pildora-exito"><i class="fa-solid fa-dice" inert></i> Bono ¡A cien! (3d10)</span>` : ""}
          ${sys.tieneCritico ? `<span class="am-pildora am-pildora-peligro"><i class="fa-solid fa-triangle-exclamation" inert></i> Daño Crítico (−2 P)</span>` : ""}
          ${sys.kaput ? `<span class="am-pildora am-pildora-kaput"><i class="fa-solid fa-skull" inert></i> ¡KAPUT!</span>` : ""}
        </div>
        <div class="am-barra-der">
          ${sys.puedeInvolucionar ? `<button type="button" class="am-btn am-btn-involucion" data-accion="involucionar"><i class="fa-solid fa-radiation" inert></i> ¡INVOLUCIONAR!</button>` : ""}
          <button type="button" class="am-btn-herramienta" data-accion="asistente" title="Abrir el asistente paso a paso de creación/edición"><i class="fa-solid fa-wand-magic-sparkles" inert></i> Asistente</button>
          <button type="button" class="am-btn-herramienta" data-accion="vista-oficial" title="Alternar entre estética Fanzine y diseño de Ficha Oficial del manual (pág. 210)"><i class="fa-solid fa-file-lines" inert></i> ${this.vistaOficial ? "Modo Fanzine" : "Ficha Oficial"}</button>
          <button type="button" class="am-btn-herramienta" data-accion="compacto" title="Alternar ficha resumida / compacta"><i class="fa-solid fa-compress" inert></i></button>
        </div>
      </div>

      <!-- Cabecera del Pejota -->
      <header class="am-cabecera-pejota">
        <div class="am-retrato-marco">
          <img src="${esc(actor.img)}" alt="${esc(actor.name)}" data-accion="cambiar-imagen" title="Haz clic para cambiar el retrato">
          <div class="am-puteo-flotante" title="Puntos de Puteo actuales / permanentes de inicio de sesión">
            <span class="am-puteo-etiq">PUTEO</span>
            <div class="am-puteo-controles">
              <button type="button" data-accion="puteo-menos" title="Gastar 1 Punto de Puteo">−</button>
              <input type="number" name="system.puteo.value" value="${sys.puteo.value}" min="0" max="20">
              <span>/</span>
              <input type="number" name="system.puteo.max" value="${sys.puteo.max}" min="1" max="10" title="Puteo permanente al inicio de cada sesión">
              <button type="button" data-accion="puteo-mas" title="Ganar 1 Punto de Puteo">+</button>
            </div>
          </div>
        </div>

        <div class="am-datos-cabecera">
          <div class="am-fila-identidad">
            <label class="am-campo am-campo-nombre">
              <span>Nombre y Mote</span>
              <div class="am-par-nombre">
                <input type="text" name="name" value="${esc(actor.name)}" placeholder="Nombre del mutante">
                <input type="text" name="system.mote" value="${esc(sys.mote)}" placeholder="«Mote»">
              </div>
            </label>
            <label class="am-campo am-campo-concepto">
              <span>Concepto <input type="checkbox" name="system.trasfondoUsado.concepto" ${sys.trasfondoUsado?.concepto ? "checked" : ""} title="Flipada de concepto usada en esta aventura"></span>
              <input type="text" name="system.concepto" value="${esc(sys.concepto)}" placeholder="Ej. Exconvicto vengativo">
            </label>
          </div>

          <div class="am-grid-trasfondo">
            <label class="am-campo">
              <span>Lugar de nacimiento <input type="checkbox" name="system.trasfondoUsado.lugarNacimiento" ${sys.trasfondoUsado?.lugarNacimiento ? "checked" : ""} title="Flipada usada en esta aventura"></span>
              <input type="text" name="system.lugarNacimiento" value="${esc(sys.lugarNacimiento)}" placeholder="Ej. Sestao / Axturias">
            </label>
            <label class="am-campo">
              <span>Residencia <input type="checkbox" name="system.trasfondoUsado.residencia" ${sys.trasfondoUsado?.residencia ? "checked" : ""} title="Flipada usada en esta aventura"></span>
              <input type="text" name="system.residencia" value="${esc(sys.residencia)}" placeholder="Ej. Tugurio en Rekalde">
            </label>
            <label class="am-campo">
              <span>¿A quién quieres cargarte? <input type="checkbox" name="system.trasfondoUsado.quieresCargarte" ${sys.trasfondoUsado?.quieresCargarte ? "checked" : ""} title="Flipada usada en esta aventura"></span>
              <input type="text" name="system.quieresCargarte" value="${esc(sys.quieresCargarte)}" placeholder="Opresor o enemigo jurado">
            </label>
            <label class="am-campo">
              <span>¿Por quién te jugarías el pellejo? <input type="checkbox" name="system.trasfondoUsado.jugariasPellejo" ${sys.trasfondoUsado?.jugariasPellejo ? "checked" : ""} title="Flipada usada en esta aventura"></span>
              <input type="text" name="system.jugariasPellejo" value="${esc(sys.jugariasPellejo)}" placeholder="Persona o causa sagrada">
            </label>
          </div>

          <label class="am-campo am-campo-cita">
            <span>Cita célebre <input type="checkbox" name="system.trasfondoUsado.cita" ${sys.trasfondoUsado?.cita ? "checked" : ""} title="Flipada de cita usada en esta aventura"></span>
            <input type="text" name="system.cita" value="${esc(sys.cita)}" placeholder="«¡A por ellos, que son muchos más y están totalmente mazados!»">
          </label>
        </div>
      </header>

      <!-- Banda central: las 4 Ineptitudes + Salud + Protección -->
      <section class="am-banda-vital">
        <div class="am-ineptitudes-grid">
          ${ineptitudesHtml}
        </div>

        <div class="am-salud-proteccion-panel">
          <div class="am-salud-caja">
            <div class="am-salud-titulo">
              <span><i class="fa-solid fa-heart-pulse" inert></i> SALUD</span>
              <div class="am-salud-acciones-mini">
                <button type="button" class="am-btn-mini" data-accion="descanso-breve" title="Breve descanso (unos minutos): limpia todo el daño Leve">Respiro</button>
                <button type="button" class="am-btn-mini" data-accion="dialogo-reposo" title="Reposo por horas o atención médica">Reposo / Curar</button>
              </div>
            </div>
            <div class="am-tramo-salud">
              <span class="am-tramo-etiq">Leve</span>
              <div class="am-casillas-fila">${renderCasillasSalud("leve", sys.salud.leve.max, sys.salud.leve.actual, "Daño Leve")}</div>
            </div>
            <div class="am-tramo-salud">
              <span class="am-tramo-etiq">Grave</span>
              <div class="am-casillas-fila">${renderCasillasSalud("grave", sys.salud.grave.max, sys.salud.grave.actual, "Daño Grave")}</div>
            </div>
            <div class="am-tramo-salud am-tramo-critico">
              <span class="am-tramo-etiq">Crítico <small>(−2 P)</small></span>
              <div class="am-casillas-fila">${renderCasillasSalud("critico", sys.salud.critico.max, sys.salud.critico.actual, "Daño Crítico")}</div>
            </div>
          </div>

          <div class="am-proteccion-caja">
            <div class="am-prot-fila">
              <span><i class="fa-solid fa-shield-halved" inert></i> Protección</span>
              <input type="number" name="system.proteccion.actual" value="${sys.proteccion.actual}" min="0" max="6" title="Protección actual de tu armadura">
              <span>/</span>
              <input type="number" name="system.proteccion.max" value="${sys.proteccion.max}" min="0" max="6" title="Protección máxima">
            </div>
            <div class="am-prot-acciones">
              <button type="button" class="am-btn-mini am-btn-puteo" data-accion="putear-pnj" title="Gastar 1 Punto de Puteo (que pasa al Dejota) para marcar una Tara en el Penejota objetivo (+2 a la P por la 1.ª, +1 por las siguientes)">
                <i class="fa-solid fa-hand-middle-finger" inert></i> Putear PNJ (+2/+1 P)
              </button>
              <button type="button" class="am-btn-mini" data-accion="putear-cola" title="Gastar 1 Punto de Puteo para intercambiar puesto de Iniciativa en el combate activo">
                <i class="fa-solid fa-arrow-down-up-across-line" inert></i> Putear la cola
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- Navegación de pestañas -->
      <nav class="am-tabs">
        <button type="button" class="am-tab ${tab === "mutante" ? "activa" : ""}" data-tab="mutante">
          <i class="fa-solid fa-bolt" inert></i> Flipadas, Taras y Movidas
        </button>
        <button type="button" class="am-tab ${tab === "inventario" ? "activa" : ""}" data-tab="inventario">
          <i class="fa-solid fa-sack-dollar" inert></i> Inventario y Arsenal (${sys.pasta} ecus)
        </button>
        <button type="button" class="am-tab ${tab === "biografia" ? "activa" : ""}" data-tab="biografia">
          <i class="fa-solid fa-id-card" inert></i> Comando y Notas
        </button>
      </nav>

      <!-- Cuerpo desplazable -->
      <div class="am-cuerpo">
        <!-- PESTAÑA 1: FLIPADAS, TARAS Y MOVIDAS -->
        <section class="am-seccion-tab ${tab === "mutante" ? "activa" : ""}" data-tab-content="mutante">
          <div class="am-dos-columnas">
            <div class="am-columna">
              <h3 class="am-titulo-bloque"><i class="fa-solid fa-bolt" inert></i> Flipadas por Ineptitud</h3>
              <div class="am-flipadas-lista">${flipadasHtml}</div>
            </div>

            <div class="am-columna">
              <div class="am-subbloque">
                <div class="am-titulo-bloque-flex">
                  <h3><i class="fa-solid fa-radiation" inert></i> Taras Permanentes (${(sys.tarasPermanentes ?? []).length}/4)</h3>
                  <button type="button" class="am-btn-mini" data-accion="anadir-tara-perm"><i class="fa-solid fa-plus" inert></i> Añadir</button>
                </div>
                <div class="am-chips-wrap">${tarasPermHtml || `<span class="am-vacio">Sin taras permanentes</span>`}</div>
              </div>

              <div class="am-subbloque">
                <div class="am-titulo-bloque-flex">
                  <h3><i class="fa-solid fa-bandage" inert></i> Taras Temporales (${(sys.tarasTemporales ?? []).length}/3)</h3>
                  <div style="display:flex;gap:4px">
                    <button type="button" class="am-btn-mini am-btn-aviso" data-accion="convalidar-rapido" title="Apuntarse 1 Tara temporal para absorber todo el daño de un ataque"><i class="fa-solid fa-shield-heart" inert></i> Convalidar daño</button>
                    <button type="button" class="am-btn-mini" data-accion="anadir-tara-temp"><i class="fa-solid fa-plus" inert></i></button>
                  </div>
                </div>
                <div class="am-chips-wrap">${tarasTempHtml || `<span class="am-vacio">Sin taras temporales</span>`}</div>
              </div>
            </div>
          </div>

          <details class="am-acordeon" data-memoria="movidas" open>
            <summary><i class="fa-solid fa-dice-d10" inert></i> Lanzador Rápido de Movidas (18 Movidas del Manual)</summary>
            <div class="am-movidas-grid">${movidasRapidasHtml}</div>
          </details>
        </section>

        <!-- PESTAÑA 2: INVENTARIO Y ARSENAL -->
        <section class="am-seccion-tab ${tab === "inventario" ? "activa" : ""}" data-tab-content="inventario">
          <div class="am-inventario-resumen">
            <div class="am-pasta-caja">
              <label>
                <span><i class="fa-solid fa-coins" inert></i> Pasta (Ecus)</span>
                <input type="number" name="system.pasta" value="${sys.pasta}" min="0" step="10">
              </label>
              <button type="button" class="am-btn am-btn-secundario" data-accion="abrir-tienda">
                <i class="fa-solid fa-cart-shopping" inert></i> Catálogo de Equipo y Arsenal
              </button>
            </div>

            <div class="am-huecos-visual">
              <div class="am-huecos-grupo">
                <span><b>Encima</b> (${inv.encimaUsados}/8 huecos · Sin penalización)</span>
                <div class="am-huecos-barra">${barraHuecos(inv.encimaUsados, 8)}</div>
              </div>
              <div class="am-huecos-grupo">
                <span><b>Macuto</b> (${inv.macutoUsados}/15 huecos · ${inv.tieneMacuto ? `<b class="am-texto-alerta">Activo: ${inv.penalizacionTorpeza} a P en Torpeza</b>` : "Vacío"})</span>
                <div class="am-huecos-barra">${barraHuecos(inv.macutoUsados, 15, "am-hueco-macuto")}</div>
              </div>
            </div>
          </div>

          <div class="am-items-cabecera">
            <h3>Equipo, Armas, Explosivos y Drogas</h3>
            <div class="am-items-botones-crear">
              <button type="button" class="am-btn-mini" data-accion="crear-item" data-tipo="arma">+ Arma</button>
              <button type="button" class="am-btn-mini" data-accion="crear-item" data-tipo="explosivo">+ Explosivo</button>
              <button type="button" class="am-btn-mini" data-accion="crear-item" data-tipo="armadura">+ Armadura</button>
              <button type="button" class="am-btn-mini" data-accion="crear-item" data-tipo="equipo">+ Útil</button>
              <button type="button" class="am-btn-mini" data-accion="crear-item" data-tipo="droga">+ Droga</button>
            </div>
          </div>

          <div class="am-items-lista">
            ${items.length ? items.map(renderFilaItem).join("") : `<p class="am-vacio">No llevas ni un triste abrecartas láser encima. Abre el Catálogo o añade equipo.</p>`}
          </div>
        </section>

        <!-- PESTAÑA 3: COMANDO Y BIOGRAFÍA -->
        <section class="am-seccion-tab ${tab === "biografia" ? "activa" : ""}" data-tab-content="biografia">
          <div class="am-grid-2">
            <label class="am-campo">
              <span>Función en el Comando</span>
              <input type="text" name="system.funcionComando" value="${esc(sys.funcionComando)}" placeholder="Ej. Líder indiscutible, Artificiero,Conductor, Médico…">
            </label>
            <label class="am-campo">
              <span>Extras de creación</span>
              <input type="text" value="${esc((sys.extras ?? []).join(", "))}" disabled>
            </label>
          </div>
          <label class="am-campo">
            <span>Historial delictivo y Biografía</span>
            <textarea name="system.biografia" rows="6" placeholder="Antecedentes penales, mutaciones, taras de nacimiento y fechorías…">${esc(sys.biografia)}</textarea>
          </label>
          <label class="am-campo">
            <span>Notas de partida</span>
            <textarea name="system.notas" rows="5" placeholder="Deudas, favores pendientes, contraseñas («JJJJJ»)…">${esc(sys.notas)}</textarea>
          </label>
        </section>
      </div>
    </div>`;
  }

  _replaceHTML(html, contenido) {
    contenido.innerHTML = html;
    const actor = this.document;

    // Cambio de pestañas
    contenido.querySelectorAll(".am-tab").forEach(b => b.addEventListener("click", () => {
      this.changeTab(b.dataset.tab, "principal");
      this.render();
    }));

    // Guardado directo de campos input/textarea
    contenido.querySelectorAll("input[name], textarea[name], select[name]").forEach(el => {
      el.addEventListener("change", async () => {
        const name = el.name;
        let val = el.type === "checkbox" ? el.checked : (el.type === "number" ? Number(el.value) : el.value);
        await actor.update({ [name]: val });
      });
    });

    // Acciones por delegación
    contenido.querySelectorAll("[data-accion]").forEach(el => {
      const evt = el.tagName === "SELECT" ? "change" : "click";
      el.addEventListener(evt, ev => {
        ev.preventDefault();
        this.#ejecutarAccion(el.dataset.accion, el);
      });
    });
  }

  async #ejecutarAccion(accion, el) {
    const actor = this.document;
    const sys = actor.system;

    if (accion === "compacto") return this.alternarCompacto();
    if (accion === "vista-oficial") return this.alternarVistaOficial();
    if (accion === "asistente") return AsistentePejota.abrir(actor);

    if (accion === "cambiar-imagen") {
      const fp = new (foundry.applications?.apps?.FilePicker?.implementation ?? FilePicker)({
        type: "image",
        current: actor.img,
        callback: path => actor.update({ img: path })
      });
      return fp.browse();
    }

    if (accion === "tirar-ineptitud") {
      return dialogoChequeo(actor, { ineptitud: el.dataset.ineptitud });
    }

    if (accion === "lanzar-movida") {
      return dialogoChequeo(actor, {
        movidaClave: el.dataset.movida,
        ineptitud: el.dataset.ineptitud,
        precariedadBase: Number(el.dataset.p) || 6
      });
    }

    if (accion === "casilla-salud") {
      const tramo = el.dataset.tramo;
      const valor = Number(el.dataset.valor);
      const actual = sys.salud[tramo]?.actual ?? 0;
      const nuevo = valor === actual ? valor - 1 : valor;
      await actor.update({ [`system.salud.${tramo}.actual`]: Math.max(0, nuevo) });
    }

    if (accion === "puteo-menos") {
      await actor.update({ "system.puteo.value": Math.max(0, (sys.puteo.value ?? 0) - 1) });
    }
    if (accion === "puteo-mas") {
      await actor.update({ "system.puteo.value": (sys.puteo.value ?? 0) + 1 });
    }

    if (accion === "putear-pnj") {
      if ((sys.puteo.value ?? 0) <= 0) return ui.notifications.warn("No te quedan Puntos de Puteo para putear al enemigo.");
      const target = game.user.targets.first()?.actor;
      if (!target || target.type !== "penejota") {
        return ui.notifications.warn("Selecciona primero el token del Penejota al que quieres marcarle una Tara.");
      }
      const nTaras = (target.system.tarasMarcadasTurno ?? 0) + 1;
      await actor.update({ "system.puteo.value": sys.puteo.value - 1 });
      await ajustarPuteoDejota(+1);
      if (target.isOwner || game.user.isGM) await target.update({ "system.tarasMarcadasTurno": nTaras });
      const bono = nTaras === 1 ? "+2" : "+1";
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor }),
        content: `<div class="mr-accion-mutante am-tarjeta-chat"><div class="am-chat-alerta-involucion"><i class="fa-solid fa-hand-middle-finger" inert></i> <b>¡TARA MARCADA EN ${esc(target.name.toUpperCase())}!</b><br>${esc(actor.name)} gasta 1 Punto de Puteo (que pasa al Dejota) para explotar una tara de <b>${esc(target.name)}</b>: <b>${bono} a la Precariedad</b> contra él hasta su próxima acción (Total acumuladas: ${nTaras}).</div></div>`
      });
    }

    if (accion === "putear-cola") {
      const combat = game.combat;
      if (!combat) return ui.notifications.warn("No hay ningún combate activo en el tracker.");
      if ((sys.puteo.value ?? 0) <= 0) return ui.notifications.warn("Necesitas 1 Punto de Puteo para putear la cola de iniciativa.");
      const miCombatiente = combat.combatants.find(c => c.actorId === actor.id);
      const otros = combat.combatants.filter(c => c.id !== miCombatiente?.id);
      if (!miCombatiente || !otros.length) return ui.notifications.warn("Debes estar en el combate junto a otros participantes.");
      const opts = otros.map(c => `<option value="${c.id}">${esc(c.name)} (Iniciativa ${c.initiative ?? "—"})</option>`).join("");
      const elegido = await DialogV2.prompt({
        window: { title: "Putear la cola de Iniciativa", icon: "fa-solid fa-arrow-down-up-across-line" },
        content: `<div class="mr-accion-mutante"><p>Gasta <b>1 Punto de Puteo</b> para intercambiar tu puesto en la cola de iniciativa (${miCombatiente.initiative ?? "—"}) con:</p><select name="objetivoId" style="width:100%">${opts}</select></div>`,
        ok: { label: "Intercambiar puesto", callback: (_e, b) => b.form.objetivoId.value },
        rejectClose: false
      });
      if (!elegido) return;
      await actor.update({ "system.puteo.value": sys.puteo.value - 1 });
      await ajustarPuteoDejota(+1);
      await combat.putearLaCola(miCombatiente.id, elegido);
    }

    if (accion === "descanso-breve") {
      const res = await actor.descansar({ tipo: "breve" });
      ui.notifications.info(res.resumen);
    }

    if (accion === "dialogo-reposo") {
      const resDialog = await DialogV2.prompt({
        window: { title: `Reposo y Curación · ${actor.name}`, icon: "fa-solid fa-bed-pulse" },
        content: `<div class="mr-accion-mutante">
          <p>Cada hora de reposo cura <b>1 casilla Grave</b> o <b>1 Tara temporal</b>. Al curarse la última casilla Grave se borra todo el daño Leve automáticamente.</p>
          <label class="am-campo"><span>Horas de reposo</span><input type="number" name="horas" value="2" min="1" max="48"></label>
          <label style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type="checkbox" name="medica"> Con atención médica (reduce el tiempo a la mitad y estabiliza daño Crítico)</label>
        </div>`,
        ok: {
          label: "Aplicar reposo",
          callback: (_e, b) => ({ horas: Number(b.form.horas.value) || 1, conAtencionMedica: b.form.medica.checked })
        },
        rejectClose: false
      });
      if (!resDialog) return;
      const res = await actor.descansar({ tipo: "horas", ...resDialog });
      ui.notifications.info(res.resumen);
    }

    if (accion === "involucionar") {
      const candidatas = ORDEN_INEPTITUDES.filter(k => (sys.ineptitudes[k] ?? 50) < 90);
      const optsInep = candidatas.map(k => `<option value="${k}">${INEPTITUDES[k].nombre} (${sys.ineptitudes[k]} % → ${sys.ineptitudes[k] + 5} %)</option>`).join("");
      const datos = await DialogV2.prompt({
        window: { title: `¡Involución Mutante! · ${actor.name}`, icon: "fa-solid fa-radiation" },
        content: `<div class="mr-accion-mutante">
          <p>Has marcado las 4 casillas de «Cero a la izquierda». Tu pejota se vuelve un <b>+5 % más inepto</b>, pero obtiene un beneficio evolutivo (pág. 36):</p>
          <label class="am-campo"><span>Ineptitud que sube +5 % (debe ser &lt; 90 %)</span><select name="ineptitud">${optsInep}</select></label>
          <label class="am-campo" style="margin-top:8px"><span>Nueva Flipada ganada (opcional)</span><input type="text" name="nuevaFlipada" placeholder="Escribe una nueva flipada si eliges ese beneficio…"></label>
        </div>`,
        ok: {
          label: "¡Involucionar!",
          callback: (_e, b) => ({ ineptitud: b.form.ineptitud.value, nuevaFlipada: b.form.nuevaFlipada.value.trim() })
        },
        rejectClose: false
      });
      if (!datos) return;
      const res = await actor.involucionar(datos.ineptitud);
      if (!res.ok) return ui.notifications.warn(res.error);
      if (datos.nuevaFlipada) {
        const lista = [...(actor.system.flipadas[datos.ineptitud] ?? []), datos.nuevaFlipada];
        await actor.update({ [`system.flipadas.${datos.ineptitud}`]: lista });
      }
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor }),
        content: `<div class="mr-accion-mutante am-tarjeta-chat"><div class="am-chat-resultado-banner am-res-acien">¡${esc(actor.name.toUpperCase())} HA INVOLUCIONADO!</div><p class="am-chat-texto-movida">Su <b>${INEPTITUDES[datos.ineptitud].nombre}</b> sube del ${res.valorAnterior} % al <b>${res.valorNuevo} %</b>${datos.nuevaFlipada ? ` y adquiere la flipada «<b>${esc(datos.nuevaFlipada)}</b>»` : ""}.</p></div>`
      });
    }

    if (accion === "anadir-flipada") {
      const k = el.dataset.ineptitud;
      const texto = await DialogV2.prompt({
        window: { title: `Añadir Flipada a ${INEPTITUDES[k].nombre}`, icon: "fa-solid fa-bolt" },
        content: `<div class="mr-accion-mutante"><input type="text" name="txt" placeholder="Ej. Disparar desde la cadera, Cabezazo vasco…" autofocus></div>`,
        ok: { label: "Añadir", callback: (_e, b) => b.form.txt.value.trim() },
        rejectClose: false
      });
      if (!texto) return;
      const lista = [...(sys.flipadas[k] ?? []), texto];
      await actor.update({ [`system.flipadas.${k}`]: lista });
    }

    if (accion === "borrar-flipada") {
      const k = el.dataset.ineptitud;
      const idx = Number(el.dataset.idx);
      const lista = [...(sys.flipadas[k] ?? [])];
      lista.splice(idx, 1);
      await actor.update({ [`system.flipadas.${k}`]: lista });
    }

    if (accion === "usar-flipada") {
      const nombre = el.dataset.nombre;
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor }),
        content: `<div class="mr-accion-mutante am-tarjeta-chat"><div class="am-chat-resultado-banner am-res-exito"><i class="fa-solid fa-bolt" inert></i> ¡FLIPADA: ${esc(nombre.toUpperCase())}!</div><p class="am-chat-texto-movida"><b>${esc(actor.name)}</b> invoca su flipada <b>«${esc(nombre)}»</b>: puede darle la vuelta a la tortilla, tirar un 3.er dado o repetir la tirada gratis en su tarjeta de chequeo.</p></div>`
      });
    }

    if (accion === "anadir-tara-perm" || accion === "anadir-tara-temp") {
      const esPerm = accion === "anadir-tara-perm";
      const texto = await DialogV2.prompt({
        window: { title: esPerm ? "Añadir Tara Permanente" : "Añadir Tara Temporal", icon: "fa-solid fa-bandage" },
        content: `<div class="mr-accion-mutante"><input type="text" name="txt" placeholder="Nombre de la tara…" autofocus></div>`,
        ok: { label: "Añadir", callback: (_e, b) => b.form.txt.value.trim() },
        rejectClose: false
      });
      if (!texto) return;
      const campo = esPerm ? "tarasPermanentes" : "tarasTemporales";
      await actor.update({ [`system.${campo}`]: [...(sys[campo] ?? []), texto] });
    }

    if (accion === "borrar-tara-perm" || accion === "borrar-tara-temp") {
      const campo = accion === "borrar-tara-perm" ? "tarasPermanentes" : "tarasTemporales";
      const lista = [...(sys[campo] ?? [])];
      lista.splice(Number(el.dataset.idx), 1);
      await actor.update({ [`system.${campo}`]: lista });
    }

    if (accion === "convalidar-rapido") {
      const texto = await DialogV2.prompt({
        window: { title: "Convalidar daño por Tara temporal", icon: "fa-solid fa-shield-heart" },
        content: `<div class="mr-accion-mutante"><p>Escribe la <b>Tara temporal</b> que te apuntas a cambio de absorber todo el daño del golpe:</p><input type="text" name="txt" value="Magullado" autofocus></div>`,
        ok: { label: "Convalidar", callback: (_e, b) => b.form.txt.value.trim() },
        rejectClose: false
      });
      if (!texto) return;
      const res = await actor.convalidarDano(texto);
      if (res) ui.notifications.info(res.mensaje);
    }

    // Acciones de Inventario e Ítems
    if (accion === "crear-item") {
      const tipo = el.dataset.tipo || "equipo";
      const nombres = { arma: "Arma nueva", explosivo: "Explosivo casero", armadura: "Chaleco remendado", equipo: "Cacharro útil", droga: "Dosis sospechosa" };
      const creado = await actor.createEmbeddedDocuments("Item", [{ name: nombres[tipo] ?? "Objeto", type: tipo }]);
      creado[0]?.sheet?.render({ force: true });
    }

    if (accion === "editar-item") {
      actor.items.get(el.dataset.itemId)?.sheet?.render({ force: true });
    }

    if (accion === "borrar-item") {
      await actor.deleteEmbeddedDocuments("Item", [el.dataset.itemId]);
    }

    if (accion === "cambiar-ubicacion") {
      const item = actor.items.get(el.dataset.itemId);
      if (item) await item.update({ "system.ubicacion": el.value });
    }

    if (accion === "ciclar-calidad") {
      const item = actor.items.get(el.dataset.itemId);
      if (item) {
        const sig = ((item.system.calidad || 2) % 3) + 1;
        await item.update({ "system.calidad": sig });
      }
    }

    if (accion === "atacar-arma") {
      const arma = actor.items.get(el.dataset.itemId);
      if (!arma) return;
      if (arma.system.recarga > 0 && arma.system.recargaActual <= 0) {
        return ui.notifications.warn(`¡${arma.name} no tiene munición! Recárgala antes de disparar.`);
      }
      return dialogoChequeo(actor, {
        movidaClave: "atacar",
        ineptitud: arma.system.subtipo === "cuerpo" ? "debilidad" : "torpeza",
        armaId: arma.id,
        esCuerpoACuerpo: arma.system.subtipo === "cuerpo"
      });
    }

    if (accion === "recargar-arma") {
      const arma = actor.items.get(el.dataset.itemId);
      if (!arma) return;
      await arma.update({ "system.recargaActual": arma.system.recarga });
      ui.notifications.info(`${arma.name} recargada al máximo (${arma.system.recarga}/${arma.system.recarga}).`);
    }

    if (accion === "usar-explosivo") {
      const exp = actor.items.get(el.dataset.itemId);
      if (!exp) return;
      return dialogoChequeo(actor, {
        movidaClave: "explosivos",
        ineptitud: "estupidez",
        precariedadBase: exp.system.estabilidad ?? 6,
        danoParcialFijo: exp.system.danoParcial ?? 3,
        danoTotalFijo: exp.system.danoTotal ?? 5
      });
    }

    if (accion === "consumir-droga") {
      const dr = actor.items.get(el.dataset.itemId);
      if (!dr) return;
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor }),
        content: `<div class="mr-accion-mutante am-tarjeta-chat"><div class="am-chat-resultado-banner am-res-casi"><i class="fa-solid fa-pills" inert></i> ¡SUBIDÓN: ${esc(dr.name.toUpperCase())}!</div><p class="am-chat-texto-movida">${esc(dr.system.efecto || dr.system.descripcion)}</p></div>`
      });
      if ((dr.system.cantidad ?? 1) > 1) await dr.update({ "system.cantidad": dr.system.cantidad - 1 });
      else await dr.delete();
    }

    if (accion === "abrir-tienda") {
      const todos = [
        ...CATALOGO_ARMAS.map(x => ({ ...x, tipoDoc: "arma", cat: "Arma" })),
        ...CATALOGO_EXPLOSIVOS.map(x => ({ ...x, tipoDoc: "explosivo", cat: "Explosivo" })),
        ...CATALOGO_ARMADURAS.map(x => ({ ...x, tipoDoc: "armadura", cat: "Armadura" })),
        ...CATALOGO_EQUIPO.map(x => ({ ...x, tipoDoc: "equipo", cat: "Útil" })),
        ...CATALOGO_MUNICION.map(x => ({ ...x, tipoDoc: "municion", cat: "Munición" })),
        ...CATALOGO_DROGAS.map(x => ({ ...x, tipoDoc: "droga", cat: "Droga" }))
      ];
      const filasTienda = todos.map((it, idx) => `
        <option value="${idx}">[${it.cat}] ${esc(it.nombre)} — ${it.precio} ecus (${it.espacios} huecos)</option>`).join("");
      const sel = await DialogV2.prompt({
        window: { title: `Catálogo Ranciapocalíptico (${sys.pasta} ecus disponibles)`, icon: "fa-solid fa-cart-shopping" },
        position: { width: 520 },
        content: `<div class="mr-accion-mutante">
          <label class="am-campo"><span>Artículo del manual</span><select name="idx" style="width:100%">${filasTienda}</select></label>
          <label class="am-campo" style="margin-top:8px"><span>Calidad</span>
            <select name="calidad">
              <option value="1">Calidad 1 · Viejo / Barato (Mitad de precio, con tara)</option>
              <option value="2" selected>Calidad 2 · Estándar (Precio de tabla)</option>
              <option value="3">Calidad 3 · Superior (Doble de precio, +1 P / ventaja)</option>
            </select>
          </label>
          <label style="display:flex;gap:8px;align-items:center;margin-top:8px">
            <input type="checkbox" name="cobrar" checked> Descontar coste en ecus de la pasta del Pejota
          </label>
        </div>`,
        ok: {
          label: "Añadir al inventario",
          callback: (_e, b) => ({ idx: Number(b.form.idx.value), calidad: Number(b.form.calidad.value), cobrar: b.form.cobrar.checked })
        },
        rejectClose: false
      });
      if (!sel) return;
      const base = todos[sel.idx];
      if (!base) return;
      const factor = sel.calidad === 1 ? 0.5 : (sel.calidad === 3 ? 2 : 1);
      const coste = Math.round((base.precio || 0) * factor);
      if (sel.cobrar && sys.pasta < coste) {
        return ui.notifications.warn(`No tienes suficientes ecus (cuesta ${coste} ecus y llevas ${sys.pasta}). ¡Te toca Regatear, Endeudarte o Robar!`);
      }
      if (sel.cobrar && coste > 0) await actor.update({ "system.pasta": sys.pasta - coste });
      await actor.createEmbeddedDocuments("Item", [{
        name: base.nombre,
        type: base.tipoDoc,
        system: {
          ...base,
          calidad: sel.calidad,
          precio: base.precio,
          recargaActual: base.recarga ?? 0
        }
      }]);
      ui.notifications.info(`${base.nombre} añadido al inventario${sel.cobrar ? ` (−${coste} ecus)` : ""}.`);
    }
  }
}
