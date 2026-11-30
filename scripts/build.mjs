// Compila _data/<pack>.json a packs/<pack> (LevelDB para Foundry v13/v14) y genera dist/mr-accion-mutante.zip
import fs from "node:fs/promises";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { ClassicLevel } from "classic-level";

const PREFIJOS = {
  Adventure: "adventures",
  JournalEntry: "journal",
  Item: "items",
  Actor: "actors",
  RollTable: "tables",
  Scene: "scenes",
  Macro: "macros"
};

const SCENE_COLLECTIONS = ["drawings", "lights", "notes", "regions", "sounds", "templates", "tiles", "tokens", "walls"];

const manifest = JSON.parse(await fs.readFile("system.json", "utf8"));

// 1. Compilación de LevelDB packs
for (const pack of manifest.packs) {
  await fs.rm(pack.path, { recursive: true, force: true });
  const db = new ClassicLevel(pack.path, { valueEncoding: "json" });
  const docs = JSON.parse(await fs.readFile(`_data/${pack.name}.json`, "utf8"));
  const pref = PREFIJOS[pack.type] || "items";

  for (const raw of docs) {
    const d = structuredClone(raw);
    if (d._carpeta) {
      delete d._carpeta;
      await db.put(`!folders!${d._id}`, d);
      continue;
    }

    if (pack.type === "JournalEntry" && Array.isArray(d.pages)) {
      const pageIds = [];
      for (const p of d.pages) {
        pageIds.push(p._id);
        await db.put(`!journal.pages!${d._id}.${p._id}`, p);
      }
      d.pages = pageIds;
    } else if (pack.type === "Actor" && Array.isArray(d.items)) {
      const itemIds = [];
      for (const it of d.items) {
        itemIds.push(it._id);
        await db.put(`!actors.items!${d._id}.${it._id}`, it);
      }
      d.items = itemIds;
      d.effects ??= [];
    } else if (pack.type === "RollTable" && Array.isArray(d.results)) {
      const resIds = [];
      for (const r of d.results) {
        resIds.push(r._id);
        await db.put(`!tables.results!${d._id}.${r._id}`, r);
      }
      d.results = resIds;
    } else if (pack.type === "Scene") {
      for (const col of SCENE_COLLECTIONS) {
        if (Array.isArray(d[col])) {
          const ids = [];
          for (const sub of d[col]) {
            if (sub && typeof sub === "object" && sub._id) {
              ids.push(sub._id);
              await db.put(`!scenes.${col}!${d._id}.${sub._id}`, sub);
            }
          }
          d[col] = ids;
        } else {
          d[col] = [];
        }
      }
    }

    await db.put(`!${pref}!${d._id}`, d);
  }

  await db.close();
  console.log(`  [OK] Pack ${pack.name} (${pack.type}): ${docs.filter(d => !d._carpeta).length} documento(s)`);
}

// 2. Empaquetado en dist/mr-accion-mutante.zip y dist/system.json usando carpeta temporal
const dist = "dist";
const stage = join(dist, "mr-accion-mutante");
await fs.rm(dist, { recursive: true, force: true });
await fs.mkdir(stage, { recursive: true });

const INCLUIR = [
  "system.json",
  "mr-accion-mutante.mjs",
  "module",
  "styles",
  "templates",
  "lang",
  "packs",
  "assets",
  "content",
  "LICENSE",
  "NOTICE.md",
  "README.md",
  "CHANGELOG.md"
];

for (const p of INCLUIR) {
  try {
    await fs.cp(p, join(stage, p), { recursive: true });
  } catch {
    // ignorar
  }
}

await fs.copyFile("system.json", join(dist, "system.json"));

// Generar notas de versión desde CHANGELOG.md
const changelog = await fs.readFile("CHANGELOG.md", "utf8");
const section = changelog.split(/^## /m).find(s => s.startsWith(manifest.version) || s.startsWith(`[${manifest.version}]`));
await fs.writeFile(join(dist, "release-notes.md"), section ? `## ${section.trim()}\n` : `Versión ${manifest.version}\n`);

const zipRes = spawnSync("zip", ["-qrX", "mr-accion-mutante.zip", "mr-accion-mutante"], { cwd: dist, stdio: "inherit" });
if (zipRes.status !== 0) throw new Error("No se pudo crear mr-accion-mutante.zip");

await fs.rm(stage, { recursive: true, force: true });

console.log(`  [OK] Empaquetado dist/mr-accion-mutante.zip (${manifest.version}) y dist/system.json`);
