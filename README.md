<p align="center">
  <img src="docs/img/banner.webp" alt="MR- Acción Mutante · sistema para Foundry VTT" width="100%">
</p>

<p align="center">
  <a href="https://github.com/ManuRomera"><img alt="Manu Romera · Digital RPG Design" src="https://raw.githubusercontent.com/ManuRomera/ManuRomera/main/badges/mr-firma.svg" height="28"></a>
  <img alt="Foundry VTT v13" src="https://img.shields.io/badge/Foundry%20VTT-v13-b3191f?style=for-the-badge">
  <img alt="Acción Mutante · Nosolorol" src="https://img.shields.io/badge/Acci%C3%B3n%20Mutante-Nosolorol-161212?style=for-the-badge">
  <img alt="Idioma" src="https://img.shields.io/badge/idioma-castellano-750000?style=for-the-badge">
</p>

<h3 align="center">Sistema no oficial para Foundry VTT de <em>Acción Mutante: El Juego de Rol</em> (Nosolorol). El manual entero, los seis pregenerados de <em>Los de Fidelkastro</em>, todos los penejotas, el equipo, las naves y las tres aventuras, con fichas que parecen la hoja del libro rellenada a rotulador.</h3>

---

## Así se ve

<p align="center"><img src="docs/img/ficha-pejota.webp" alt="Ficha de Mantécora" width="100%"></p>
<p align="center">
  <img src="docs/img/chequeo.webp" alt="Diálogo de chequeo y tarjetas del chat" width="49%">
  <img src="docs/img/aventura.webp" alt="Revelación Mariana y la ficha del Gran Gato" width="49%">
</p>

## Qué trae

| | |
|---|---|
| **Manual** | Diarios con el texto del libro, capítulo a capítulo: introducción, creación de pejotas, reglas, el mundo ranciapocalíptico, consejos para el dejota y la chuleta. Las tablas del libro (amenazas, penejotas, armas, explosivos, protecciones, útiles, drogas, tiempo y rutas) y cada resultado con su icono. |
| **Aventuras** | *Zirimiri*, *Mi Pequeño Poni de los Cojones* y *Revelación Mariana*, más las ideas para aventuras. Cada ficha de penejota del texto enlaza a su actor. |
| **Los de Fidelkastro** | Fidelkastro, Mantécora, HDemeí, Golum, Juliana y Güiliver con sus números, flipadas, taras, extras, aspecto, personalidad y trasfondo, y su comando. |
| **Penejotas** | Los 68 bloques de estadísticas del libro (opresores, oprimidos, el Espacio, el mundo mutante y las tres aventuras), con PF, PM, daño, taras, flipadas y Salud. |
| **Vehículos y naves** | Los 21 del libro y la Yegua de HDemeí. |
| **Equipo** | Útiles y herramientas, arsenal, munición, explosivos, protecciones y drogas, con los precios y valores de las tablas. |
| **Ideas** | Los 18 conceptos, las taras y flipadas de ejemplo por ineptitud y las taras temporales. Se arrastran a una ficha y se elige el ejemplo. |
| **Tablas** | Las puertas del zigurat, la reacción al globazo y tablas de ideas de taras y flipadas. |
| **Escenas** | Doce fondos propios para las aventuras (sin personajes) y los planos del libro: el zigurat, la trampa hidráulica y el Sistema Lácteo. |
| **Banda sonora** | Un tema por escena y ocho motivos con instrumentos reales (surf rock de Blue Wave Theory; piano y cuerdas de Blue Dot Sessions), ocho ambientes y 23 efectos grabados. |

## En la mesa

- **Chequeo**: el nombre de la ineptitud en la ficha abre el diálogo. Eliges movida y P (con los grados de amenaza a la vista); si hay un penejota fijado como objetivo, su PF o PM y su daño. Los dados se leen solos: decenas y unidades contra la ineptitud, unidades contra la P. Éxito, casi éxito, ups, desastre, ¡a cien! y cero a la izquierda (que marca la casilla de involución).
- **Después de tirar**, la tarjeta ofrece lo que el libro permite: activar flipadas (cada una una vez por chequeo, también los rasgos de trasfondo una vez por aventura) con sus tres efectos; marcar una tara del pejota pagando puteo, que pasa al puteado; el tercer dado eligiendo qué dado sustituye; decidir el casi éxito; elegir el premio de ¡a cien!; aplicar el daño (descontando la Protección) o convalidarlo con una tara temporal; el desastre con tara o Calidad.
- **Mamporros**: cola de iniciativa del libro (el que empieza va primero, el más bajo antes, los penejotas con su P y ganando los empates), «¡Ha empezado él!» y «Putear la cola» en el menú del combate.
- **Panel del dejota**: su reserva de puteo, los pejotas de un vistazo, las tablas de amenaza y el cierre de sesión con la caducidad del puteo (y el de aventura, que borra los rasgos usados).
- **Creador de pejotas** en seis pasos, como en el capítulo 2: concepto, trasfondo, 200 puntos, tara, flipadas y lo que da el concepto.
- **Dados propios** para Dice So Nice: decenas rojo, unidades negro, tercer dado ámbar, con el 0 en vez del 10.
- **Accesibilidad** en cada ventana (tamaño del texto, modo oscuro de papel quemado, alto contraste, letra legible, menos movimiento) y ventanas que se escalan para caber en cualquier pantalla.

- **MR- Dirección** (opcional): cada escena trae su lectura, su música, su ambiente y sus efectos en la barra; en la barra global, Disparo y Mamporro, más motivos e hitos de las aventuras. Sin Dirección, la música y el ambiente arrancan igual al activar la escena.

Al entrar como dejota en un mundo vacío, el sistema ofrece importarlo todo ordenado en carpetas.

## Instalación

Repositorio privado: instala desde la release con el manifiesto o descomprime el zip en `Data/systems/mr-accion-mutante/`.

## Desarrollo

```bash
npm run datos   # vuelve a sacar del PDF los datos (tools/libro) y genera _data y module/libro.mjs
npm test        # pruebas del motor con los ejemplos del manual
npm run check   # manifiesto, compendios e imágenes
npm run build   # packs LevelDB y dist/mr-accion-mutante.zip
```

El arte se procesa con `tools/arte.py` (figuras del libro, láminas propias y escenas), la interfaz con `tools/ui_assets.py` el banner con `tools/banner.py` y el audio con `tools/banda.py`. La auditoría está en [`docs/AUDITORIA.md`](docs/AUDITORIA.md).

## Créditos

- *Acción Mutante: El Juego de Rol*, de José Lomo con Manuel J. Sueiro, ilustrado por Esther Sanz y Xavi Tárrega Ratón, © Nosolorol Ediciones. Basado en la película de Álex de la Iglesia y Jorge Guerricaechevarría.
- Adaptación a Foundry: Manu Romera. Ver [`NOTICE.md`](NOTICE.md).

<p align="center"><sub>MR · Manu Romera · <a href="https://github.com/ManuRomera">github.com/ManuRomera</a></sub></p>
