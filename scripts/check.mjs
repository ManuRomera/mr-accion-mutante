// Validador integral de manifiesto, rutas, activos, compendios LevelDB y reglas CSS de MR- Acción Mutante
import fs from "node:fs/promises";
import path from "node:path";

let errores = 0;
const err = msg => {
  console.error(`  [ERROR] ${msg}`);
  errores++;
};
const ok = msg => console.log(`  [OK] ${msg}`);

const sys = JSON.parse(await fs.readFile("system.json", "utf8"));

// 1. Verificar archivos declarados en system.json
for (const m of sys.esmodules || []) {
  try {
    await fs.access(m);
    ok(`esmodule presente: ${m}`);
  } catch {
    err(`Falta esmodule: ${m}`);
  }
}
for (const s of sys.styles || []) {
  try {
    await fs.access(s);
    ok(`style presente: ${s}`);
  } catch {
    err(`Falta style: ${s}`);
  }
}
for (const l of sys.languages || []) {
  try {
    JSON.parse(await fs.readFile(l.path, "utf8"));
    ok(`Idioma JSON válido: ${l.path}`);
  } catch (e) {
    err(`Idioma inválido (${l.path}): ${e.message}`);
  }
}

// 2. Verificar CSS (prohibido tocar font-family global en button, i, .window-header o *)
const css = await fs.readFile("styles/mr-accion-mutante.css", "utf8");
if (/(^|\}|\n)\s*(button|i|\.window-header|\*)\s*\{[^}]*font-family/i.test(css)) {
  err("CSS contiene selector global prohibido que altera font-family en button, i, .window-header o *");
} else {
  ok("CSS respeta las reglas de protección de iconos Font Awesome");
}

// 3. Verificar paquete de dirección
// Paquete de MR- Dirección (lo genera tools/compendios.py): cada referencia por clave tiene que existir en los compendios
try {
  const dirPack = JSON.parse(await fs.readFile("content/direccion-es.json", "utf8"));
  const claves = new Set();
  const recoger = o => {
    if (!o || typeof o !== "object") return;
    if (o.flags?.["mr-accion-mutante"]?.clave) claves.add(o.flags["mr-accion-mutante"].clave);
    for (const v of Object.values(o)) recoger(v);
  };
  for (const f of await fs.readdir("_data")) recoger(JSON.parse(await fs.readFile(path.join("_data", f), "utf8")));
  const refs = [];
  const buscar = o => {
    if (!o || typeof o !== "object") return;
    if (Array.isArray(o.flag)) refs.push(o.flag[2]);
    for (const v of Object.values(o)) buscar(v);
  };
  buscar(dirPack);
  for (const r of refs) if (!claves.has(r)) err(`content/direccion-es.json apunta a una clave que no existe: ${r}`);
  ok(`Paquete content/direccion-es.json verificado (${dirPack.scenes?.length ?? 0} escenas, ${refs.length} referencias)`);
} catch (e) {
  err(`content/direccion-es.json: ${e.message}`);
}

// 4. Verificar compendios _data/*.json, imágenes referenciadas y packs/*
const RE_ID = /^[A-Za-z0-9]{16}$/;
const assetsVerificados = new Set();

async function verificarRutasImagen(obj, origen) {
  if (!obj || typeof obj !== "object") return;
  for (const [k, v] of Object.entries(obj)) {
    if (typeof v === "string" && v.startsWith("systems/mr-accion-mutante/")) {
      const rel = v.replace(/^systems\/mr-accion-mutante\//, "");
      if (!assetsVerificados.has(rel)) {
        try {
          await fs.access(rel);
          assetsVerificados.add(rel);
        } catch {
          err(`Activo referenciado no existe (${origen} -> ${k}): ${rel}`);
        }
      }
    } else if (typeof v === "object") {
      await verificarRutasImagen(v, origen);
    }
  }
}

for (const pack of sys.packs || []) {
  const dataPath = path.join("_data", `${pack.name}.json`);
  try {
    const docs = JSON.parse(await fs.readFile(dataPath, "utf8"));
    const ids = new Set();
    for (const d of docs) {
      if (!RE_ID.test(d._id)) err(`ID inválido en ${pack.name}: ${d._id}`);
      if (ids.has(d._id)) err(`ID duplicado en ${pack.name}: ${d._id}`);
      ids.add(d._id);
      if (pack.type === "Adventure") {
        for (const m of d.macros || []) {
          if (!m.author) err(`Macro sin author en Adventure (${m.name})`);
        }
      }
      await verificarRutasImagen(d, `${pack.name}:${d.name}`);
    }
    await fs.access(path.join(pack.path, "CURRENT"));
    ok(`Compendio ${pack.name}: ${docs.length} docs y base LevelDB compilada`);
  } catch (e) {
    err(`Fallo verificando pack ${pack.name}: ${e.message}`);
  }
}

ok(`Total de activos gráficos únicos verificados en disco: ${assetsVerificados.size}`);

if (errores > 0) {
  console.error(`\nSe encontraron ${errores} errores.`);
  process.exit(1);
} else {
  console.log("\nVerificación completada con 0 errores.");
}
