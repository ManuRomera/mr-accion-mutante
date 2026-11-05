<p align="center">
  <img src="docs/img/banner.webp" alt="MR- Acción Mutante: Sistema y Campaña Ranciapocalíptica para Foundry VTT" width="100%">
</p>

<p align="center">
  <a href="https://github.com/ManuRomera"><img alt="Manu Romera · Digital RPG Design" src="https://raw.githubusercontent.com/ManuRomera/ManuRomera/main/badges/mr-firma.svg" height="28"></a>
  <a href="https://github.com/ManuRomera/mr-accion-mutante/releases/latest"><img alt="Versión" src="https://img.shields.io/github/v/release/ManuRomera/mr-accion-mutante?style=for-the-badge&color=c41e24&label=release"></a>
  <img alt="Foundry VTT v13 | v14" src="https://img.shields.io/badge/Foundry%20VTT-v13%20%7C%20v14-57d8c8?style=for-the-badge">
  <a href="https://github.com/ManuRomera/mr-accion-mutante/releases"><img alt="Descargas" src="https://raw.githubusercontent.com/ManuRomera/ManuRomera/main/badges/descargas/mr-accion-mutante.svg"></a>
  <img alt="Nosolorol" src="https://img.shields.io/badge/Acci%C3%B3n%20Mutante-Nosolorol-111111?style=for-the-badge">
  <img alt="Idioma" src="https://img.shields.io/badge/idioma-castellano-750000?style=for-the-badge">
  <a href="LICENSE"><img alt="Licencia MIT" src="https://img.shields.io/badge/license-MIT-2b3245?style=for-the-badge"></a>
</p>

<h3 align="center">Sistema completo no oficial para Foundry VTT de <em>Acción Mutante: El Juego de Rol</em> (Nosolorol). Incluye automatización integral del motor 2d10 (Ineptitud & Precariedad), fichas con Vista Oficial, Asistente de creación, Panel del Dejota, compendios completos y las 3 aventuras oficiales integradas con <strong>MR- Dirección</strong>.</h3>

> [!IMPORTANT]
> Este sistema es compatible tanto con **Foundry VTT v13** como con **Foundry VTT v14**. Se integra de forma nativa con [**MR- Dirección**](https://github.com/ManuRomera/mr-direccion) (escenas ilustradas a pantalla completa, relojes en tiempo real y figuras de cuerpo entero escaladas por perspectiva).

<p align="center">
  <a href="https://github.com/ManuRomera/mr-accion-mutante/releases/latest/download/mr-accion-mutante.zip"><strong>⬇️ Descargar última versión</strong></a>
  ·
  <a href="#-instalación"><strong>⚡ Instalar</strong></a>
  ·
  <a href="#-qué-trae-el-sistema"><strong>📦 Contenido</strong></a>
  ·
  <a href="#-automatización-y-mecánicas"><strong>🎯 Mecánicas</strong></a>
</p>

---

## 🎯 Así se ve

<p align="center">
  <img src="docs/img/foundry-ficha-pejota.webp" alt="Ficha interactiva de Pejota con Vista Oficial" width="49%">
  <img src="docs/img/foundry-ficha-comando.webp" alt="Ficha del Comando con Vista Oficial" width="49%">
</p>
<p align="center">
  <img src="docs/img/foundry-portada.webp" alt="Escena de portada" width="32%">
  <img src="docs/img/foundry-bar.webp" alt="Bar de Rekalde en Zirimiri" width="32%">
  <img src="docs/img/foundry-zigurat.webp" alt="Plano táctico del Zigurat" width="32%">
</p>

---

## ⚡ Se instala solo

Al crear un mundo con **MR- Acción Mutante** y entrar como Dejota (GM), el sistema detecta si el mundo está vacío y te ofrece la elección:
- **«Importar todo al mundo»**: Despliega inmediatamente en tu barra de directorios todas las carpetas organizadas por categorías (Personajes, Enemigos, Vehículos, Escenas, Diarios, Tablas y Macros) y te asigna las macros esenciales directamente en la barra rápida.
- **«Dejar solo en los compendios»**: Mantiene el mundo limpio para importar únicamente lo que necesites en cada sesión.

Puedes volver a importar o restaurar contenidos en cualquier momento desde **Configuración del mundo → MR- Acción Mutante**.

---

## 🎲 Automatización y mecánicas

- **Motor puro 2d10 (Ineptitud & Precariedad):**
  - Chequeos con lectura simultánea del d100 contra la **Ineptitud** elegida (`> %`) y del dado de unidades contra la **Precariedad** (`<= P`, considerando el `0` en unidades como `10` y `00` como `100 %`).
  - Detección automática de **«¡A cien!»** (éxito crítico) y de **«Cero a la izquierda»** (`01` a `09`), marcando la casilla de Involución correspondiente.
  - Resolución con los 5 desenlaces del manual: **¡A cien!**, **Éxito**, **Casi éxito** (con selector de asumir daño o echarse atrás), **Ups** (concesión de oportunidad de `+2 P`) y **Desastre** (degradación de protección o tara temporal y `+1 Puteo` al bote del DJ).
- **Manipulación de dados en el chat:**
  - Botones interactivos con sincronización por socket para **Dar la vuelta a la tortilla** (intercambiar decenas y unidades), **Tirar un 3.er dado** (sustitución por la mejor o peor combinación) o **Repetir los 2d10**.
- **Salud y Convalidación por Taras temporales:**
  - 3 tramos de salud: Leve, Grave y Crítico.
  - Descuento automático de Protección.
  - Convalidación de cualquier impacto por una **Tara temporal**, convirtiendo automáticamente una en permanente si se alcanza una 4.ª tara.
  - Reposo breve y reposo por horas con o sin atención médica (al curar la última casilla Grave se borran automáticamente todas las Leves).
- **Iniciativa de Acción Mutante:**
  - Tirada de `1d10` con orden inverso (**el valor más bajo actúa antes**; `0` de emboscada va primero).
  - Desempate automático a favor de Penejotas y después por menor `%` de Torpeza.
  - Acción de **«Putear la cola»** para el Dejota (paga 1 pt de Puteo para adelantar a un enemigo al principio del asalto).

---

## 📦 Qué trae el sistema

| Recurso | Detalle |
|---|---|
| **Aventuras Oficiales (`aventuras`)** | Documento `Adventure` con la campaña completa y las 3 aventuras oficiales: *Zirimiri*, *Mi Pequeño Poni de los Cojones* y *Revelación Mariana*. |
| **Pejotas y Comando (`pejotas`)** | Los 6 pregenerados oficiales de **Los de Fidelkastro** (*Fidelkastro*, *Riki*, *La Txurri*, *Pimiento*, *Krakem* y *el Profesor*) con equipo, armas y movidas embebidas, figuras de cuerpo entero y la ficha del Comando. |
| **Penejotas y Bichos (`penejotas-y-bichos`)** | 23 fichas completas de antagonistas, bandas y fauna salvaje del manual y las aventuras (*Cayetana Orujo*, *Androides Orujo*, *el Mekes*, *Comando Agapimú*, *Minero Mecánico*, *Tiburón del Desierto*, *Ciervo Alado de Axturias*, *Mariano R.*, *el Gran Gato*, etc.). |
| **Arsenal, Equipo y Drogas (`equipo-y-arsenal`)** | 48 objetos detallados: armas de fuego, armas cuerpo a cuerpo, explosivos, armaduras con RD, munición, drogas ranciapocalípticas y equipo vario. |
| **Taras y Flipadas (`taras-y-flipadas`)** | 24 ítems: los 18 Conceptos del manual, las Taras de creación y las Flipadas. |
| **Escenas y Planos (`escenas`)** | 9 escenas ilustradas y planos tácticos limpios de maqueta (*El Zigurat*, *La Trampa Hidráulica*, *El Sistema Lácteo*, etc.) con notas de mapa enlazadas a los diarios. |
| **Herramientas de Mesa (`macros`)** | Asistente de creación de PJ en 6 pasos, Panel del Dejota (reloj de tiempo, reserva de puteo, factor ira y cierre de sesión con caducidad), selector de Movidas y oráculos. |

---

## ⚡ Instalación

### Desde Foundry VTT (Recomendado)

1. En la pantalla principal de Foundry VTT, ve a la pestaña **Sistemas de juego** (*Game Systems*).
2. Pulsa en **Instalar sistema** (*Install System*).
3. En el campo **URL del manifiesto**, pega el siguiente enlace:
   ```text
   https://github.com/ManuRomera/mr-accion-mutante/releases/latest/download/system.json
   ```
4. Pulsa **Instalar**. Crea tu mundo seleccionando el sistema **MR- Acción Mutante**.

### Instalación manual

Descarga el archivo [`mr-accion-mutante.zip`](https://github.com/ManuRomera/mr-accion-mutante/releases/latest/download/mr-accion-mutante.zip) de la última release y descomprime su contenido dentro de la carpeta `Data/systems/mr-accion-mutante/` de tu instalación de Foundry VTT.

---

## 🔧 Desarrollo y verificación

```bash
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
npm test          # Pruebas unitarias completas del motor puro (node --test)
node scripts/check.mjs   # Auditoría de manifiesto, rutas de arte, compendios y CSS
node scripts/build.mjs   # Compilación de _data/*.json a LevelDB y generación de dist/
```

---

## 📜 Créditos y aviso

- **Obra original:** *Acción Mutante: El Juego de Rol*, escrito por **José Lomo** con **Manuel J. Sueiro**, ilustrado por **Esther Sanz** y **Xavi Tárrega Ratón** (© Nosolorol Ediciones).
- **Basado en la película homónima de:** **Álex de la Iglesia** y **Jorge Guerricaechevarría** (© 1993 El Deseo / Iberoamericana Films).
- **Diseño, programación y adaptación a Foundry VTT:** **Manu Romera** (MR · Digital RPG Design).
- **Licencia:** Licencia MIT para el código del sistema. Consulta [`NOTICE.md`](NOTICE.md) y [`LICENSE`](LICENSE).

<p align="center">
  <sub>MR- · Manu Romera · <a href="https://github.com/ManuRomera">github.com/ManuRomera</a></sub>
</p>
