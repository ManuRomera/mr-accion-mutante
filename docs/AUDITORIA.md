# Auditoría y rehecho · MR- Acción Mutante 2.0.0 (30-11-2026)

## Lo que estaba mal en la 1.0.0

| Área | Problema |
|---|---|
| Pregenerados | Inventados (Fidel, Jennifer López de Heredia, Higinio, Paqui y Paca, Sor Citroëna…), con números que no son los del libro. Los reales son Fidelkastro, Mantécora, HDemeí, Golum, Juliana y Güiliver (págs. 38-43). |
| Conceptos | Ninguno de los 18 del libro («Activista radical», «Artista incomprendido»… inventados). |
| Taras y flipadas | Catálogo inventado; el libro da categorías con ejemplos por ineptitud (págs. 30-35). |
| Equipo | 34 de 48 objetos inventados y daños de un solo número (el libro da parcial/total). |
| Penejotas y vehículos | 8 de 23 penejotas y 3 de 6 vehículos inventados; el libro tiene 68 penejotas y 21 vehículos y naves. |
| Tablas | Las cuatro tablas aleatorias eran inventadas («Generador de planetas», «Seguridad de la mansión»…). |
| Aventuras | Resúmenes inventados de 1 KB por aventura, no el texto del libro. |
| Mecánicas inventadas | «Factor ira» como contador 1-5 (en el libro es un consejo), «reloj de tiempo», flipadas «Canario chivato/Premonición» que adelantaban la iniciativa. |
| Reglas | Casi éxito con varios atacantes sumaba uno por atacante; cubrirse sin elección en casi éxito ni «Desorientado»; la cuarta tara temporal se apuntaba; el cero a la izquierda no forzaba el fallo; flipadas sin elegir cuál; solo el dejota podía marcar taras y siempre con tercer dado automático. Citas de página falsas en el código. |
| Arte | Retratos vacíos (solo textura), «escenas» que eran manchas negras o portadillas con texto, el «mapa del Sistema Lácteo» era la hoja de personaje, figuras con nombres inventados. |
| Interfaz | Ficha de formulario genérica, casillas sin explicar, ventana de bienvenida a lo ancho, README con capturas que no existían. |

## Cómo se rehízo

- `tools/libro/marcar.py` vuelca el PDF con su estilo (titular, negrita, cursiva, rotulador); `extraer.py` saca conceptos, taras, flipadas, penejotas, vehículos, movidas y pregenerados; `equipo.py` lleva las tablas de equipo transcritas de las páginas. `tools/compendios.py` genera los compendios y `module/libro.mjs`.
- Correcciones de extracción comprobadas mirando la página: el Sanxenxo Spyder (tabla a dos columnas), nombres de la Lechera y la Llamaja, la pasta del Granjero quemado y la ineptitud destacada de Iñaki (guion blando en el PDF), el desastre de curar (sacado de la chuleta).
- **Errata del libro**: en el ejemplo de HDemeí (pág. 50), un 27 contra P7 se da como desastre, pero con la regla («igual o inferior a la P» es bien) es un ups. El sistema sigue la regla; la prueba usa un 28.

## Comprobado

- 19 pruebas del motor (`npm test`), varias con los ejemplos literales del libro (HDemeí, Fidelkastro y la tortilla, la cola de Golum y Juliana, la caducidad del puteo, el daño de Juliana).
- `npm run check` sin errores (rutas de todas las imágenes, ids, packs).
- En Foundry 13.351: importación de un clic (97 actores, 130 objetos, 12 diarios, 15 escenas, 11 tablas, carpetas), fichas de los cuatro tipos de actor y de objeto, chequeo con flipada, daño con Protección y elección de convalidar, ups con oportunidad, desastre, panel del dejota, creador, diarios con fichas enlazadas, modo oscuro, texto al 150 %, iconos de cabecera con Font Awesome, dados de Dice So Nice.
- Pantallas emuladas 1280×650, 1366×657, 1536×730, 1920×950 y 2560×1300: todas las ventanas caben enteras y los botones principales (tirar, avanzar del creador) quedan a la vista. Se midió en Foundry real en lugar de con el arnés de `mr-pantallas`, que este sistema no tiene.

## Dirección y banda sonora (2.1.0)

- `tools/banda.py` masteriza desde `Trabajo AM/audio-fuentes`. La música es de Blue Wave Theory (guitarras reales) y Blue Dot Sessions (piano y cuerdas acústicas); ninguno de los dos se ha usado en otros productos.
  - Se descartó Freak Fandango Orchestra: `whisper` encontró voz cantada en todas las pistas.
  - Se descartó Kai Engel por los colchones de sintetizador.
- Los efectos de Freesound se filtraron por ficha técnica (`analiza.py`: recorte, ancho de banda, suelo de ruido).
  - Fuera: una explosión y un rugido saturados (más del 20 % de muestras recortadas), una alarma de nave sintética y un trueno y una escopeta apagados.
  - La bodega del carguero salta el aviso por megafonía de la grabación.
- `tools/compendios.py` genera las listas, enlaza la música de cada escena y escribe `content/direccion-es.json`. `npm run check` comprueba que cada referencia del paquete existe en los compendios.
- Ambientes: el sonido ambiental nativo de Foundry no se oye sin una ficha en el tablero, así que el sistema arranca el ambiente de la lista «Ambientes» al activar la escena (`flags.mr-accion-mutante.ambiente`).
- Probado en 13.351 con importación de un clic:
  - Música y ambiente cambian al activar escenas y se para el anterior.
  - Los efectos de escena suenan desde la barra.
  - Un motivo funde la música de la escena y deja el ambiente debajo.
  - Las 15 escenas abren su lectura.

## Pendiente

- **Foundry v14**: sin probar.
- Concepto: sin ilustración propia (usan el icono genérico).
- Derechos: el texto del manual y las figuras del libro van dentro; el repositorio debe seguir siendo privado salvo permiso de Nosolorol.
