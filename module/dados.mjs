/**
 * Dados de Acción Mutante para Dice So Nice. El libro pide dos d10 de colores distintos: el de decenas (rojo) y el
 * de unidades (negro); el tercer dado de flipadas, taras y ¡a cien!, ámbar. Las caras van del 1 al 9 y el 0.
 * Con el ajuste «Dados propios» apagado se tiran con la apariencia que tenga cada jugador.
 */
import { ID } from "./mesa.mjs";

const SISTEMA = "mr-accion-mutante";
const COLORES = {
  decenas: { foreground: "#ffffff", background: "#b3191f", outline: "#1a0606", edge: "#7a1014", material: "plastic", description: "Decenas" },
  unidades: { foreground: "#ffffff", background: "#161212", outline: "#000000", edge: "#3a3433", material: "plastic", description: "Unidades" },
  tercero: { foreground: "#161212", background: "#e0a526", outline: "#ffffff", edge: "#8a5a06", material: "metal", description: "Tercer dado" }
};
const propios = () => { try { return game.settings.get(ID, "dadosPropios"); } catch { return true; } };

/** Construye una tirada de n d10 separados para que cada uno lleve su color. */
export function tiradaD10(n, papeles = ["decenas", "unidades", "tercero"]) {
  const roll = new Roll(Array.from({ length: n }, () => "1d10").join(" + "));
  roll._amPapeles = papeles.slice(0, n);
  return roll;
}

/** Tras evaluar: pone a cada dado su color (si los dados propios están activos). */
export function colorear(roll) {
  if (!propios()) return roll;
  roll.dice.forEach((d, i) => { d.options.appearance = { system: SISTEMA, colorset: `am-${roll._amPapeles?.[i] ?? "unidades"}` }; });
  return roll;
}

export function registrarDados() {
  game.settings.register(ID, "dadosPropios", {
    name: "Dados propios (Dice So Nice)", hint: "Decenas en rojo, unidades en negro y tercer dado en ámbar, con el 0 en vez del 10. Ajuste de este navegador.",
    scope: "client", config: true, type: Boolean, default: true
  });
  Hooks.once("diceSoNiceReady", dice3d => {
    dice3d.addSystem({ id: SISTEMA, name: "Acción Mutante" }, "default");
    dice3d.addDicePreset({ type: "d10", system: SISTEMA, labels: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"], fontScale: 0.9 });
    // Dice So Nice solo precarga los presets al arrancar: el añadido después hay que cargarlo a mano (si no, el dado sale a medias).
    const cargar = async (intentos = 8) => {
      const p = dice3d.DiceFactory?.systems?.get(SISTEMA)?.dice?.get("d10");
      if (!p || p.modelLoaded) return;
      try { p.modelLoading = false; await p.loadTextures(); } catch { /* aún no está listo */ }
      if (!p.modelLoaded && intentos > 0) setTimeout(() => cargar(intentos - 1), 1500);
    };
    setTimeout(() => cargar(), 1000);
    for (const [k, c] of Object.entries(COLORES)) dice3d.addColorset({ name: `am-${k}`, category: "Acción Mutante", ...c }, "default");
  });
}
