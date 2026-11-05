/**
 * Hoja universal de Ítems para MR- Acción Mutante:
 * Armas, Explosivos, Armaduras, Útiles, Munición, Drogas, Flipadas, Taras y Conceptos.
 */
import { ItemSheetV2, esc } from "../compat.mjs";
import { ConMemoria } from "../memoria.mjs";

export class HojaItem extends ConMemoria(ItemSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["mr-accion-mutante", "am-hoja", "am-hoja-item"],
    position: { width: 480, height: "auto" },
    window: { resizable: true, icon: "fa-solid fa-box-open" }
  };

  async _renderHTML() {
    const item = this.document;
    const sys = item.system;
    const t = item.type;

    let especificos = "";
    if (t === "arma") {
      especificos = `<div class="am-grid-3">
        <label class="am-campo"><span>Subtipo</span>
          <select name="system.subtipo">
            <option value="distancia" ${sys.subtipo === "distancia" ? "selected" : ""}>A distancia (Torpeza)</option>
            <option value="cuerpo" ${sys.subtipo === "cuerpo" ? "selected" : ""}>Cuerpo a cuerpo (Debilidad, +1 daño)</option>
          </select>
        </label>
        <label class="am-campo"><span>Daño</span><input type="number" name="system.dano" value="${sys.dano}" min="0" max="10"></label>
        <label class="am-campo"><span>Recarga (Actual / Máx)</span>
          <div style="display:flex;gap:4px">
            <input type="number" name="system.recargaActual" value="${sys.recargaActual}" min="0" max="10">
            <input type="number" name="system.recarga" value="${sys.recarga}" min="0" max="10">
          </div>
        </label>
      </div>`;
    } else if (t === "explosivo") {
      especificos = `<div class="am-grid-3">
        <label class="am-campo"><span>Estabilidad (P 1–10)</span><input type="number" name="system.estabilidad" value="${sys.estabilidad}" min="1" max="10"></label>
        <label class="am-campo"><span>Daño Parcial</span><input type="number" name="system.danoParcial" value="${sys.danoParcial}" min="0" max="15"></label>
        <label class="am-campo"><span>Daño Total</span><input type="number" name="system.danoTotal" value="${sys.danoTotal}" min="0" max="20"></label>
      </div>`;
    } else if (t === "armadura") {
      especificos = `<div class="am-grid-3">
        <label class="am-campo"><span>Protección actual</span><input type="number" name="system.proteccion" value="${sys.proteccion}" min="0" max="6"></label>
        <label class="am-campo"><span>Protección máx.</span><input type="number" name="system.proteccionMax" value="${sys.proteccionMax}" min="0" max="6"></label>
        <label class="am-campo"><span>Equipada</span><input type="checkbox" name="system.equipada" ${sys.equipada ? "checked" : ""}></label>
      </div>`;
    } else if (t === "droga") {
      especificos = `<label class="am-campo"><span>Efecto químico</span><input type="text" name="system.efecto" value="${esc(sys.efecto)}"></label>`;
    }

    const tieneInventario = ["arma", "explosivo", "armadura", "equipo", "municion", "droga"].includes(t);

    return `<div class="am-ficha-contenedor am-item-contenedor">
      <header class="am-cabecera-item">
        <img src="${esc(item.img)}" alt="${esc(item.name)}" class="am-item-icono" data-accion="cambiar-imagen">
        <div style="flex:1">
          <label class="am-campo"><span>Nombre</span><input type="text" name="name" value="${esc(item.name)}"></label>
        </div>
      </header>

      ${tieneInventario ? `<div class="am-grid-3">
        <label class="am-campo"><span>Calidad (1–3)</span>
          <select name="system.calidad">
            <option value="1" ${sys.calidad === 1 ? "selected" : ""}>1 · Baja (×0.5 precio)</option>
            <option value="2" ${sys.calidad === 2 ? "selected" : ""}>2 · Estándar (×1)</option>
            <option value="3" ${sys.calidad === 3 ? "selected" : ""}>3 · Superior (×2)</option>
          </select>
        </label>
        <label class="am-campo"><span>Huecos de inventario</span><input type="number" name="system.espacios" value="${sys.espacios}" min="0" max="20"></label>
        <label class="am-campo"><span>Precio base (Ecus)</span><input type="number" name="system.precio" value="${sys.precio}" min="0" step="10"></label>
      </div>
      <div class="am-grid-2">
        <label class="am-campo"><span>Tara del objeto (Calidad 1)</span><input type="text" name="system.tara" value="${esc(sys.tara)}"></label>
        <label class="am-campo"><span>Flipada del objeto (Calidad 3)</span><input type="text" name="system.flipada" value="${esc(sys.flipada)}"></label>
      </div>` : ""}

      ${especificos}

      <label class="am-campo">
        <span>Descripción y reglas</span>
        <textarea name="system.descripcion" rows="4">${esc(sys.descripcion)}</textarea>
      </label>
    </div>`;
  }

  _replaceHTML(html, contenido) {
    contenido.innerHTML = html;
    const item = this.document;
    contenido.querySelectorAll("input[name], textarea[name], select[name]").forEach(el => {
      el.addEventListener("change", () => {
        const val = el.type === "checkbox" ? el.checked : (el.type === "number" || el.name === "system.calidad" ? Number(el.value) : el.value);
        item.update({ [el.name]: val });
      });
    });
  }
}
