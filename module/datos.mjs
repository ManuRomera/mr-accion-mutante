/**
 * Catálogos, tablas y datos oficiales de «Acción Mutante: El Juego de Rol» (Nosolorol).
 * Extraídos 100 % del manual oficial sin invenciones.
 * Módulo puro (sin dependencias de Foundry) para uso tanto en runtime como en `node --test` y `build_foundry.py`.
 */

export const INEPTITUDES = {
  torpeza: {
    clave: "torpeza",
    nombre: "Torpeza",
    corto: "TOR",
    icono: "fa-solid fa-person-falling-burst",
    descripcion: "Falta de coordinación, puntería, reflejos, sigilo, conducción, pilotaje y destreza manual (reparar cacharros, forzar cerraduras, robar carteras)."
  },
  debilidad: {
    clave: "debilidad",
    nombre: "Debilidad",
    corto: "DEB",
    icono: "fa-solid fa-dumbbell",
    descripcion: "Carencia de fuerza bruta, resistencia física, aguante al dolor, pelea cuerpo a cuerpo, atletismo de choque y capacidad para soportar venenos o globazos."
  },
  estupidez: {
    clave: "estupidez",
    nombre: "Estupidez",
    corto: "EST",
    icono: "fa-solid fa-brain",
    descripcion: "Limitación intelectual, falta de memoria, atención, conocimientos técnicos, medicina, informática, jaqueo de sistemas y manipulación de explosivos."
  },
  asocialidad: {
    clave: "asocialidad",
    nombre: "Asocialidad",
    corto: "ASO",
    icono: "fa-solid fa-comments-dollar",
    descripcion: "Incapacidad para relacionarse, empatizar, mentir, engatusar, intimidar, regatear precios, liderar o disimular ante controles policiales."
  }
};

export const ORDEN_INEPTITUDES = ["torpeza", "debilidad", "estupidez", "asocialidad"];

/** Tabla de Amenazas y Precariedad (pág. 20 y Chuleta pág. 204). */
export const TABLA_AMENAZAS = [
  { min: 9, max: 10, grado: "Insignificante", penejota: "Tirillas", parcial: 0, total: 1, saludPnj: 2, textoParcial: "Consecuencias narrativas (Daño 0)", textoTotal: "Daño 1" },
  { min: 7, max: 8, grado: "Ridícula", penejota: "Tiene madera", parcial: 1, total: 2, saludPnj: 4, textoParcial: "Daño 1", textoTotal: "Daño 2" },
  { min: 5, max: 6, grado: "Asumible", penejota: "Duro de pelar", parcial: 2, total: 4, saludPnj: 6, textoParcial: "Daño 2", textoTotal: "Daño 4" },
  { min: 3, max: 4, grado: "Peligrosa", penejota: "Puto amo", parcial: 3, total: 6, saludPnj: 8, textoParcial: "Daño 3", textoTotal: "Daño 6" },
  { min: 1, max: 2, grado: "Mortal", penejota: "Maquinón supremo", parcial: 4, total: 8, saludPnj: 10, textoParcial: "Daño 4", textoTotal: "Daño 8" }
];

/** Modificadores estándar de fluctuación de Precariedad (pág. 25 y Chuleta pág. 204). */
export const MODIFICADORES_PRECARIEDAD = [
  { clave: "macuto", etiqueta: "Cargar cosas en el macuto (solo en Torpeza)", valor: -1, soloIneptitud: "torpeza" },
  { clave: "critico", etiqueta: "Tener al menos 1 casilla de daño Crítico", valor: -2 },
  { clave: "reintento", etiqueta: "Repetir un chequeo ya fallado", valor: -2 },
  { clave: "defensaTotal", etiqueta: "Enemigo en defensa total", valor: -2 },
  { clave: "currarselo", etiqueta: "Currárselo mucho (preparación extra)", valor: +1 },
  { clave: "aliado", etiqueta: "Ayuda puntual de un aliado", valor: +1 },
  { clave: "oportunidadUps", etiqueta: "Aprovechar oportunidad de un «Ups» previo", valor: +2 }
];

/** Los 18 Conceptos oficiales de creación de Pejotas (págs. 12–17). */
export const CONCEPTOS = [
  {
    clave: "activista-radical",
    nombre: "Activista radical",
    cita: "¡Muerte al capital y a los yogures desnatados!",
    ineptitudDestacada: "estupidez",
    pastaInicial: 1500,
    lugares: ["Neobilbao", "Neomadrid", "Sestao", "Planetazaragoza"],
    motes: ["Kombucha", "El Panfletos", "Barricada", "La Molotov", "Erreape"],
    tarasSugeridas: ["Bocachancla", "Conspiranoico", "Fanático de la causa", "Fobia a la higiene"],
    flipadasSugeridas: {
      torpeza: ["Lanzar adoquines", "Correr delante de los grises"],
      debilidad: ["Aguantar porrazos", "Gritar consignas"],
      estupidez: ["Fabricar explosivos caseros", "Memoria para las injusticias"],
      asocialidad: ["Arengar a las masas", "Debatir a gritos"]
    },
    extras: ["Colegas influyentes", "Material a elegir (1500 ecus en explosivos o útiles)"]
  },
  {
    clave: "artista-incomprendido",
    nombre: "Artista incomprendido",
    cita: "No es unzurullo con cables, es una crítica al poshumanismo.",
    ineptitudDestacada: "asocialidad",
    pastaInicial: 1000,
    lugares: ["Neobarcelona", "Neomadrid", "Salina Silver (Gamínedes)", "Eurovegas"],
    motes: ["Performance", "Dalí de Hojalata", "El Intenso", "Vanguardia", "Chatarro"],
    tarasSugeridas: ["Esnob insufrible", "Drogodependiente", "Alucinaciones", "Sensible de más"],
    flipadasSugeridas: {
      torpeza: ["Manitas para las esculturas", "Posar con estilo"],
      debilidad: ["Pasar hambre con dignidad", "Arrebato destructivo"],
      estupidez: ["Cultura basura enciclopédica", "Improvisar chapuzas"],
      asocialidad: ["Dar la chapa conceptual", "Fingir que eres importante"]
    },
    extras: ["Punto de puteo adicional", "Piso franco (taller cochambroso)"]
  },
  {
    clave: "basurero-espacial",
    nombre: "Basurero espacial",
    cita: "Lo que un pijo tira por la esclusa es el almuerzo de otro.",
    ineptitudDestacada: "torpeza",
    pastaInicial: 2000,
    lugares: ["Cinturón de chatarra orbital", "Sestao", "Gamínedes", "Axturias"],
    motes: ["Chatarra", "Óxido", "El Tuercas", "Diógenes", "Chispazo"],
    tarasSugeridas: ["Síndrome de Diógenes", "Olor a vertedero", "Tuerto", "Sordera selectiva"],
    flipadasSugeridas: {
      torpeza: ["Pilotar cafeteras espaciales", "Desguazar en gravedad cero"],
      debilidad: ["Cargar chatarra pesada", "Estómago de plomo"],
      estupidez: ["Tasar chatarra al vuelo", "Reciclar piezas rotas"],
      asocialidad: ["Regatear con chatarreros", "Cara de póquer"]
    },
    extras: ["Material a elegir (herramientas y traje espacial remendado)", "Reducir un 5 % una ineptitud"]
  },
  {
    clave: "cazarrecompensas-cutre",
    nombre: "Cazarrecompensas cutre",
    cita: "Vivo o muerto… bueno, mejor muerto, que ocupa menos en el maletero.",
    ineptitudDestacada: "debilidad",
    pastaInicial: 2500,
    lugares: ["Eurovegas", "Axturias", "Neobilbao", "Frontera de Burgus"],
    motes: ["El Perro", "Gatillo", "Cazarrecompensas", "Soga", "El Tuerto"],
    tarasSugeridas: ["Gatillo fácil", "Paranoico", "Cicatrices horribles", "Alcohólico"],
    flipadasSugeridas: {
      torpeza: ["Desenfundar rápido", "Seguir rastros por los bares"],
      debilidad: ["Placaje brutal", "Dormir con un ojo abierto"],
      estupidez: ["Recordar caras de buscados", "Trampas rudimentarias"],
      asocialidad: ["Mirada intimidante", "Interrogar a tortazos"]
    },
    extras: ["Material a elegir (arma de fuego y grilletes)", "Salud adicional (+1 casilla Grave)"]
  },
  {
    clave: "cientifico-chalado",
    nombre: "Científico chalado",
    cita: "¡Me llamaron loco en la universidad, pero este bicho ya tiene tres culos!",
    ineptitudDestacada: "estupidez",
    pastaInicial: 3000,
    lugares: ["Laboratorios DCD", "Neobilbao", "Carlsagan", "Neomadrid"],
    motes: ["Doctor Bacterio", "Probeta", "Frankenstein", "El Químicas", "Formol"],
    tarasSugeridas: ["Megalómano", "Tics nerviosos", "Quemaduras químicas", "Distraído"],
    flipadasSugeridas: {
      torpeza: ["Bisturí veloz", "Inyectar sin mirar"],
      debilidad: ["Inmunidad a sus propios venenos", "Nervios de acero quirúrgico"],
      estupidez: ["Cirugía de campaña", "Sintetizar drogas y ácidos"],
      asocialidad: ["Jerga científica intimidante", "Mentir con datos inventados"]
    },
    extras: ["Material a elegir (maletín médico y drogas)", "Reducir un 5 % Estupidez"]
  },
  {
    clave: "currito-explotado",
    nombre: "Currito explotado",
    cita: "Catorce horas al día apretando la misma tuerca… hasta que se la clavé al encargado.",
    ineptitudDestacada: "debilidad",
    pastaInicial: 1000,
    lugares: ["Altos Hornos de Sestao", "Minas de Axturias", "Polígono de Barakaldo", "Gamínedes"],
    motes: ["El Tuercas", "Andamio", "Sindicalista", "Fiambrera", "Lomo Partido"],
    tarasSugeridas: ["Hernia discal", "Tos del minero", "Resentido crónico", "Cojera"],
    flipadasSugeridas: {
      torpeza: ["Manejar maquinaria pesada", "Conducir furgonetas de reparto"],
      debilidad: ["Lomo curtido", "Soltar un buen llave-inglesazo"],
      estupidez: ["Sabotear máquinas de fábrica", "Conocer conductos de mantenimiento"],
      asocialidad: ["Pasar desapercibido con un mono", "Oler a pobre honrado"]
    },
    extras: ["Salud adicional (+1 casilla Grave)", "Flipada adicional"]
  },
  {
    clave: "delincuente-habitual",
    nombre: "Delincuente habitual",
    cita: "Yo no he sido, señor agente, esa cartera se me ha caído dentro del bolsillo.",
    ineptitudDestacada: "torpeza",
    pastaInicial: 2000,
    lugares: ["Rekalde", "Cárcel de Basauri", "Vallecas", "El Raval"],
    motes: ["El Vaquilla", "Navajita", "El Chori", "Ganzúa", "Dedo Rápido"],
    tarasSugeridas: ["Cleptómano", "Fichado por la madera", "Deudas de juego", "Navajero"],
    flipadasSugeridas: {
      torpeza: ["Forzar cerraduras y puentear coches", "Birlar carteras al descuido"],
      debilidad: ["Escurrirse de una llave policial", "Sprint callejero"],
      estupidez: ["Valorar botines a ojo", "Callejero de alcantarillas"],
      asocialidad: ["Jerga taleguera", "Timo de la estampita"]
    },
    extras: ["Material a elegir (ganzúas y navaja automática)", "Colegas influyentes (bajos fondos)"]
  },
  {
    clave: "despojo-subterraneo",
    nombre: "Despojo subterráneo",
    cita: "La luz del sol está sobrevalorada… ¡y las ratas saben a pollo si las fríes bien!",
    ineptitudDestacada: "debilidad",
    pastaInicial: 500,
    lugares: ["Cloacas de Neobilbao", "Subsuelo de Eurovegas", "Túneles del Metro", "Vertedero Sur"],
    motes: ["Alcantarilla", "Rata Blanca", "El Topo", "Costra", "Muñón"],
    tarasSugeridas: ["Fotofobia", "Peste inhumana", "Deformidad grotesca", "Caníbal ocasional"],
    flipadasSugeridas: {
      torpeza: ["Moverse a oscuras", "Escalar tuberías mugrientas"],
      debilidad: ["Digerir basura podrida", "Mordisco infeccioso"],
      estupidez: ["Orientación subterránea", "Trampas con chatarra"],
      asocialidad: ["Dar tanto asco que nadie te toca", "Gruñir como una bestia"]
    },
    extras: ["Salud adicional (+1 casilla Grave)", "Punto de puteo adicional"]
  },
  {
    clave: "exconvicto-vengativo",
    nombre: "Exconvicto vengativo",
    cita: "Diez años en Basauri dan para hacer muchas flexiones y apuntar muchos nombres.",
    ineptitudDestacada: "debilidad",
    pastaInicial: 1000,
    lugares: ["Penal de Basauri", "Cárcel orbital de Carabanchel II", "Axturias", "Neobilbao"],
    motes: ["Talego", "El Rencores", "Pincho", "Celda 4", "Presidiario"],
    tarasSugeridas: ["Obsesión vengativa", "Instinto homicida", "Tatuajes carcelarios", "Insomnio"],
    flipadasSugeridas: {
      torpeza: ["Ocultar armas en el cuerpo", "Lanzar cuchillos"],
      debilidad: ["Pelea sucia de patio de cárcel", "Músculos de presidio"],
      estupidez: ["Fabricar pinchos con cepillos", "Planificar fugas"],
      asocialidad: ["Mirada de psicópata", "Respeto entre expresidiarios"]
    },
    extras: ["Salud adicional (+1 casilla Grave)", "Reducir un 5 % Debilidad"]
  },
  {
    clave: "fanatico-religioso",
    nombre: "Fanático religioso",
    cita: "¡Arrepentíos, pecadores de gimnasio, que Yisus 2.0 os va a crujir el lomo!",
    ineptitudDestacada: "asocialidad",
    pastaInicial: 1000,
    lugares: ["Carlsagan", "Convento de Santa Teodosia", "Burgus", "Neosevilla"],
    motes: ["El Padre", "Crucifijo", "Apocalipsis", "Fray Hostias", "Santurrón"],
    tarasSugeridas: ["Delirios místicos", "Flagelante", "Intolerante", "Sermoneador pesado"],
    flipadasSugeridas: {
      torpeza: ["Esquivar por gracia divina", "Manejar el incensario como mangual"],
      debilidad: ["Fe inquebrantable ante el dolor", "Furia del Antiguo Testamento"],
      estupidez: ["Citar escrituras apócrifas", "Detectar herejías y mentiras"],
      asocialidad: ["Predicar el fin del mundo", "Absolver o condenar a gritos"]
    },
    extras: ["Punto de puteo adicional", "Flipada adicional"]
  },
  {
    clave: "gladiador-punki",
    nombre: "Gladiador punki",
    cita: "¡Bienvenidos a la Arena Sangrienta, hijos de la gran fruta!",
    ineptitudDestacada: "debilidad",
    pastaInicial: 2500,
    lugares: ["Arena Sangrienta de Neobilbao", "Eurovegas", "Benidorm Neo", "Axturias"],
    motes: ["Cresta Roja", "Motosierra", "Espartaco del Rastro", "Rompehuesos", "Látex"],
    tarasSugeridas: ["Adicto a la adrenalina", "Exhibicionista", "Rodilla de titanio barata", "Sordo de un oído"],
    flipadasSugeridas: {
      torpeza: ["Acrobacias de cuadrilátero", "Conducir motos trucadas"],
      debilidad: ["Mamporro de campeonato", "Aguantar de pie sangrando"],
      estupidez: ["Conocer puntos débiles de armaduras", "Trucos sucios de arena"],
      asocialidad: ["Calentar al público", "Vacilar al rival"]
    },
    extras: ["Material a elegir (armadura de gladiador y arma cuerpo a cuerpo)", "Salud adicional (+1 casilla Grave)"]
  },
  {
    clave: "jaquer-marginal",
    nombre: "Jáquer marginal",
    cita: "Tu cortafuegos de los Orujo tiene más agujeros que los calzoncillos de mi abuelo.",
    ineptitudDestacada: "estupidez",
    pastaInicial: 2500,
    lugares: ["Santutxu", "Neotokio de Lavapiés", "Salina Silver", "Neobilbao"],
    motes: [" Disquete", "404", "Cablepelao", "Modem", "Pantallazo"],
    tarasSugeridas: ["Agorafobia", "Miopía severa", "Adicto a las bebidas energéticas", "Físico lamentable"],
    flipadasSugeridas: {
      torpeza: ["Teclear a velocidad absurda", "Soldar microchips a pulso"],
      debilidad: ["Aguantar 72 horas sin dormir", "Esconderse bajo una mesa"],
      estupidez: ["Jaquear androides y cámaras", "Falsificar identidades en el ultranet"],
      asocialidad: ["Suplantar jefazos por interfono", "Chantajear con historiales porno"]
    },
    extras: ["Material a elegir (ordenador portátil trucado y kit electrónico)", "Reducir un 5 % Estupidez"]
  },
  {
    clave: "maton-de-barrio",
    nombre: "Matón de barrio",
    cita: "Dame los ecus del almuerzo o te doy la vuelta como a un calcetín.",
    ineptitudDestacada: "debilidad",
    pastaInicial: 1500,
    lugares: ["Barakaldo", "Rekalde", "Carabanchel", "Hospitalejo"],
    motes: ["El Bruto", "Cabezabuque", "Gorila", "Machete", "Dos Metros"],
    tarasSugeridas: ["Corto de luces", "Mal perder", "Manos como manojos de pollas", "Matón de barra"],
    flipadasSugeridas: {
      torpeza: ["Lanzar mobiliario de bar", "Atropellar con el buga"],
      debilidad: ["Cabezazo vasco", "Romper puertas a patadas"],
      estupidez: ["Olfato para las emboscadas", "Saber quién manda en el barrio"],
      asocialidad: ["Crujirse los nudillos amenazante", "Cobrar deudas por las malas"]
    },
    extras: ["Salud adicional (+1 casilla Grave)", "Material a elegir (puño americano y chupa reforzada)"]
  },
  {
    clave: "mercenario-venido-a-menos",
    nombre: "Mercenario venido a menos",
    cita: "En la guerra de las lunas de Júpiter perdí una pierna, la dignidad y el mechero.",
    ineptitudDestacada: "torpeza",
    pastaInicial: 3000,
    lugares: ["Lunas de Júpiter", "Axturias", "Neobilbao", "Cuartel de Zaragoza"],
    motes: ["Sargento Chusquero", "Metralla", "El Boina", "Napalm", "Rambo de Secano"],
    tarasSugeridas: ["Estrés postraumático", "Prótesis ruidosa", "Alcohólico", "Cínico redomado"],
    flipadasSugeridas: {
      torpeza: ["Ráfaga controlada", "Tirarse en plancha a cubierto"],
      debilidad: ["Combate con bayoneta", "Marchar cargado hasta las cejas"],
      estupidez: ["Tácticas de emboscada", "Mantenimiento de armamento pesado"],
      asocialidad: ["Ladrar órdenes de sargento", "Negociar contratos turbios"]
    },
    extras: ["Material a elegir (fusil de asalto o subfusil)", "Reducir un 5 % Torpeza"]
  },
  {
    clave: "pijo-renegado",
    nombre: "Pijo renegado",
    cita: "Papá me quitó la Visa Platino, así que ahora le voy a quemar el dúplex.",
    ineptitudDestacada: "asocialidad",
    pastaInicial: 5000,
    lugares: ["Abando (Neobilbao)", "Barrio de Salamanca", "Salina Silver", "Marbella Espacial"],
    motes: ["Cayetano", "El Marqués", "Pocholo", "Borjamari", "Orujito"],
    tarasSugeridas: ["Remilgado", "Complejo de culpa", "Buscado por su familia", "Inútil para el trabajo duro"],
    flipadasSugeridas: {
      torpeza: ["Conducir deportivos a toda pastilla", "Tiro al plato en el club"],
      debilidad: ["Resaca entrenada en mil fiestas", "Enfado de niño mimado"],
      estupidez: ["Conocer contraseñas y protocolos de pijos", "Educación de colegio de pago"],
      asocialidad: ["Colarse en fiestas VIP", "Hablar como un opresor"]
    },
    extras: ["Mucha pasta (+5000 ecus)", "Colegas influyentes (entre la alta sociedad)"]
  },
  {
    clave: "piloto-kamikaze",
    nombre: "Piloto kamikaze",
    cita: "¿Cinturón de asteroides? ¡Sujétame el cubata que meto tercera!",
    ineptitudDestacada: "torpeza",
    pastaInicial: 2500,
    lugares: ["Espaciopuerto La Paloma", "Circuito Undercósmico", "Axturias", "Gamínedes"],
    motes: ["Fitipaldi", "Chispas", "Rebufo", "G-Force", "Chatarra Voladora"],
    tarasSugeridas: ["Temerario suicida", "Vértigo en tierra firme", "Deudas con chatarreros", "Tuerto"],
    flipadasSugeridas: {
      torpeza: ["Maniobra evasiva imposible", "Aterrizar sin tren de aterrizaje"],
      debilidad: ["Soportar fuerzas G brutales", "Salir ileso de un siniestro total"],
      estupidez: ["Reparar el motor a patadas", "Rutas de contrabando undercósmico"],
      asocialidad: ["Fardar en bares de pilotos", "Engañar al control aduanero"]
    },
    extras: ["Vehículo terrestre propio o descuento en nave", "Reducir un 5 % Torpeza"]
  },
  {
    clave: "rata-de-alcantarilla",
    nombre: "Rata de alcantarilla",
    cita: "Yo sé quién vende, quién compra y quién amaneció flotando en la ría.",
    ineptitudDestacada: "asocialidad",
    pastaInicial: 2000,
    lugares: ["Casco Viejo de Neobilbao", "Sestao", "Puerto Espacial", "Lavapiés"],
    motes: ["El Chivato", "Comadreja", "Sombra", "Orejas", "Mercadillo"],
    tarasSugeridas: ["Cobarde patológico", "Avaro", "Traicionero", "Pinta de culpable"],
    flipadasSugeridas: {
      torpeza: ["Esconderse en un cubo de basura", "Escabullirse entre el gentío"],
      debilidad: ["Hacerse el muerto", "Aguantar la respiración en aguas fecales"],
      estupidez: ["Rumores y cotilleos de toda la ciudad", "Encontrar mercado negro"],
      asocialidad: ["Lloriquear para dar pena", "Sobornar maderos"]
    },
    extras: ["Colegas influyentes", "Punto de puteo adicional"]
  },
  {
    clave: "trapichero-de-barrio",
    nombre: "Trapichero de barrio",
    cita: "Tengo mandanga de primera, cassettes de El Fary y condensadores robados: ¿qué te pongo?",
    ineptitudDestacada: "asocialidad",
    pastaInicial: 3500,
    lugares: ["Vista Alegre", "Santutxu", "Sestao", "Eurovegas"],
    motes: ["El Camello", "Chollo", "Pájaro", "El Gitanillo", "Riñonera"],
    tarasSugeridas: ["Consumidor de su propio género", "Moroso", "Mentiroso compulsivo", "Ojo pipa"],
    flipadasSugeridas: {
      torpeza: ["Esconder género en los gallumbos", "Salir corriendo por los tejados"],
      debilidad: ["Probar la mercancía sin doblar", "Navajazo rastrero"],
      estupidez: ["Cortar droga con bicarbonato", "Calcular márgenes al céntimo"],
      asocialidad: ["Venderle hielo a un esquimal", "Regateo agresivo"]
    },
    extras: ["Mucha pasta (+5000 ecus)", "Material a elegir (drogas y pistola barata)"]
  }
];

/** Catálogo oficial de Extras iniciales (págs. 19 y 20). */
export const EXTRAS_INICIALES = [
  { clave: "reducir-ineptitud", nombre: "Reducir un 5 % una ineptitud", descripcion: "Resta un 5 % a una de tus ineptitudes (máximo dos veces sobre la misma ineptitud)." },
  { clave: "flipada-extra", nombre: "Flipada adicional", descripcion: "Añade una flipada extra a cualquiera de tus cuatro ineptitudes." },
  { clave: "puteo-extra", nombre: "Punto de puteo adicional", descripcion: "Aumenta en +1 tu puntuación inicial permanente de Puteo por sesión (de 1 a 2, o de 2 a 3)." },
  { clave: "salud-extra", nombre: "Salud adicional", descripcion: "Añade 1 casilla extra de daño Grave. Si eliges este extra por segunda vez, añade 1 casilla extra de daño Crítico." },
  { clave: "mucha-pasta", nombre: "Mucha pasta (+5000 ecus)", descripcion: "Suma 5000 ecus adicionales a tu pasta inicial (hasta +10 000 si lo eliges dos veces)." },
  { clave: "material-elegir", nombre: "Material a elegir", descripcion: "Comienzas con equipo, armas o explosivos por valor de hasta 2500 ecus sin gastar tu pasta inicial." },
  { clave: "vehiculo-propio", nombre: "Vehículo terrestre propio", descripcion: "Comienzas con una moto, utilitario o furgoneta del catálogo terrestre." },
  { clave: "piso-franco", nombre: "Piso franco o guarida", descripcion: "Dispones de un escondite discreto con espacio de almacenamiento seguro." },
  { clave: "colegas-influyentes", nombre: "Colegas influyentes", descripcion: "Tienes contactos útiles en los bajos fondos, sindicatos, policía o chatarreros." }
];

/** Catálogo oficial de Taras Permanentes y Temporales (págs. 29–33 y fichas). */
export const CATALOGO_TARAS = [
  // Permanentes clásicas y de los pregenerados
  { nombre: "Ciego de verdad", tipo: "permanente", descripcion: "No ve tres en un burro. Penaliza o complica cualquier acción que requiera vista." },
  { nombre: "Fantasioso", tipo: "permanente", descripcion: "Se monta películas en la cabeza y se cree sus propias trolas." },
  { nombre: "Enano", tipo: "permanente", descripcion: "Estatura reducida; le cuesta llegar a los pedales y estantes altos, aunque cabe por huecos pequeños." },
  { nombre: "Cortito", tipo: "permanente", descripcion: "Le cuesta pillar las indirectas, los planes complejos y las sumas con llevadas." },
  { nombre: " Cojo de solemnidad", tipo: "permanente", descripcion: "Una pierna chunga o arrastrada que le complica correr y saltar." },
  { nombre: "Jorobado", tipo: "permanente", descripcion: "Chepa prominente que dificulta llevar armaduras estándar o pasar desapercibido." },
  { nombre: "Tuerto", tipo: "permanente", descripcion: "Le falta un ojo; calcula fatal las distancias y el ángulo muerto." },
  { nombre: "Manco", tipo: "permanente", descripcion: "Solo tiene un brazo hábil (o un muñón/garfio cutre)." },
  { nombre: "Siameses mal avenidos", tipo: "permanente", descripcion: "Comparte cuerpo o cabeza parásita con un hermano con el que discute sin parar." },
  { nombre: "Bocachancla", tipo: "permanente", descripcion: "Incapaz de guardar un secreto o callarse cuando toca." },
  { nombre: "Gatillo fácil", tipo: "permanente", descripcion: "Dispara primero y pregunta cuando ya no queda nadie vivo." },
  { nombre: "Olor a vertedero", tipo: "permanente", descripcion: "Huele a cabra muerta y queso rancio a veinte metros contra el viento." },
  { nombre: "Drogodependiente", tipo: "permanente", descripcion: "Necesita meterse su dosis regularmente o le entra el mono." },
  { nombre: "Alcohólico", tipo: "permanente", descripcion: "No funciona a derechas sin un carajillo o un trago de orujo barato." },
  { nombre: "Cleptómano", tipo: "permanente", descripcion: "Se lleva todo lo que no esté atornillado al suelo." },
  { nombre: "Paranoico", tipo: "permanente", descripcion: "Cree que todo el mundo trabaja para los Orujo o la policía." },
  { nombre: "Deformidad grotesca", tipo: "permanente", descripcion: "Mutación facial o corporal que provoca espanto entre la gente bien." },
  { nombre: "Prótesis ruidosa", tipo: "permanente", descripcion: "Pierna o brazo mecánico que chirría y echa humo en el peor momento." },
  { nombre: "Incontinencia verbal", tipo: "permanente", descripcion: "No calla ni debajo del agua, arruinando emboscadas." },
  { nombre: "Sordo como una tapia", tipo: "permanente", descripcion: "¿Que qué? No oye alarmas, susurros ni avisos de granada." },
  // Temporales habituales (combate, desastres, globazos)
  { nombre: "Aturdido", tipo: "temporal", descripcion: "Ve pajaritos dando vueltas tras un buen mamporro." },
  { nombre: "Sangrando a chorros", tipo: "temporal", descripcion: "Pierde sangre y deja un rastro evidente." },
  { nombre: "Costilla fisurada", tipo: "temporal", descripcion: "Cada vez que respira hondo o hace fuerza ve las estrellas." },
  { nombre: "Tobillo torcido", tipo: "temporal", descripcion: "Camina a la pata coja hasta que repose." },
  { nombre: "Ojo morado", tipo: "temporal", descripcion: "Hinchazón tremenda que le tapa medio campo visual." },
  { nombre: "Hombro dislocado", tipo: "temporal", descripcion: "El brazo le cuelga como un trapo hasta que alguien se lo coloque." },
  { nombre: "Pitido en los oídos", tipo: "temporal", descripcion: "Secuela de una explosión cercana o un disparo junto a la oreja." },
  { nombre: "Cagaleras mutantes", tipo: "temporal", descripcion: "Retortijón traicionero por comer basura o beber garrafón." },
  { nombre: "Bajón químico", tipo: "temporal", descripcion: "Efecto rebote tras pasarse el subidón de un estimulante." },
  { nombre: "Resacón cósmico", tipo: "temporal", descripcion: "Dolor de tarro monumental tras un globazo de campeonato." },
  { nombre: "Apestados en Sestao", tipo: "temporal", descripcion: "Todo el barrio de los astilleros les tiene fichados por liarla en las tabernas." },
  { nombre: "Buscados por la madera", tipo: "temporal", descripcion: "Las patrullas policiales tienen su descripción tras una chapuza reciente." }
];

/** Las 18 Movidas del Manual + 5 Movidas específicas de las aventuras (págs. 55–88 y cap. 6). */
export const MOVIDAS = [
  {
    clave: "basica",
    nombre: "Movida básica",
    categoria: "general",
    ineptitud: "torpeza",
    precariedadBase: 6,
    descripcion: "Superar un obstáculo o situación peligrosa cuando hay incertidumbre y consecuencias.",
    resultados: {
      exito: "El pejota consigue lo que pretendía sin sufrir consecuencias colaterales.",
      casi: "El jugador elige: asumir las consecuencias parciales (daño parcial o +1 Puteo para el Dejota) para lograr su objetivo, o echarse atrás sin daño.",
      ups: "Falla en su intención inicial, pero surge una oportunidad imprevista (o gana +2 a la P en el siguiente chequeo cambiando de enfoque).",
      desastre: "Falla estrepitosamente, sufre las consecuencias totales (daño total) y además recibe una tara temporal o pierde 1 punto de Calidad en el objeto usado."
    }
  },
  {
    clave: "oposicion",
    nombre: "Oposición o competición",
    categoria: "general",
    ineptitud: "debilidad",
    precariedadBase: 7,
    descripcion: "Enfrentamiento directo contra otro personaje (contra PF/PM de un penejota o P7 entre pejotas).",
    resultados: {
      exito: "Vence limpiamente en la oposición o competición.",
      casi: "Logra imponerse asumiendo el daño parcial del oponente, o se echa atrás.",
      ups: "Pierde el envite inicial, pero descubre una ventaja u oportunidad (+2 a la P en el siguiente intento).",
      desastre: "Pierde la oposición, sufre el daño total del rival y recibe una tara temporal o pierde 1 de Calidad."
    }
  },
  {
    clave: "colaborar",
    nombre: "Colaborar",
    categoria: "general",
    ineptitud: "torpeza",
    precariedadBase: 6,
    descripcion: "Varios pejotas actúan juntos: tira uno usando la Ineptitud MÁS ALTA del grupo, sumando +1 a la P por cada colaborador (las consecuencias afectan a todos).",
    resultados: {
      exito: "El equipo logra el objetivo conjuntamente sin percances.",
      casi: "Logran el objetivo pero TODOS los colaboradores sufren las consecuencias parciales, o se echan atrás.",
      ups: "El plan conjunto falla, pero aparece una vía alternativa (+2 a la P).",
      desastre: "Fracaso colectivo: todos los participantes sufren las consecuencias totales y tara temporal o pérdida de Calidad."
    }
  },
  {
    clave: "tiempo",
    nombre: "Luchar contra el tiempo",
    categoria: "general",
    ineptitud: "torpeza",
    precariedadBase: 6,
    descripcion: "Actuar bajo presión temporal: Tiempo escaso (P6) → Tiempo muy escaso (P4) → Tiempo al límite (P2).",
    resultados: {
      exito: "Completa la tarea a tiempo antes de que empeore la situación.",
      casi: "Lo logra por los pelos sufriendo las consecuencias parciales, o aborta.",
      ups: "No termina a tiempo y el reloj baja un escalón (de P6 a P4, o de P4 a P2; si ya estaba en P2, el tiempo se agota).",
      desastre: "El tiempo se agota o salta la alarma, sufriendo las consecuencias totales más tara temporal o −1 Calidad."
    }
  },
  {
    clave: "saber",
    nombre: "Saber o recordar",
    categoria: "general",
    ineptitud: "estupidez",
    precariedadBase: 7,
    descripcion: "Recordar un dato útil o técnico: Sencillo (P7), Complejo (P5) o Muy específico/secreto (P3).",
    resultados: {
      exito: "Recuerda o deduce datos precisos y verdaderos sobre el asunto.",
      casi: "Obtiene información incompleta o sesgada (+1 Puteo para el Dejota si la usa).",
      ups: "No recuerda el dato, pero sabe exactamente dónde o a quién preguntárselo (+2 a la P al buscarlo).",
      desastre: "Recuerda algo completamente falso o equivocado y recibe una tara temporal («Convencido de su trola»)."
    }
  },
  {
    clave: "atacar",
    nombre: "Atacar (Mamporros)",
    categoria: "combate",
    ineptitud: "torpeza",
    precariedadBase: 6,
    descripcion: "Atacar a distancia (Torpeza) o cuerpo a cuerpo (Debilidad, suma +1 al daño base) contra la PF del enemigo.",
    resultados: {
      exito: "Impacta de lleno: inflige el daño total de su arma (más +1 si es cuerpo a cuerpo) sin recibir daño.",
      casi: "Puede impactar e infligir su daño completo a cambio de sufrir el daño PARCIAL del enemigo, o echarse atrás.",
      ups: "Falla el ataque sin sufrir daño y genera una oportunidad táctica (+2 a la P en su próxima acción).",
      desastre: "Falla el ataque, sufre el daño PARCIAL del enemigo y recibe una tara temporal o su arma pierde 1 punto de Calidad (o se encasquilla)."
    }
  },
  {
    clave: "defenderse",
    nombre: "Defenderse",
    categoria: "combate",
    ineptitud: "debilidad",
    precariedadBase: 6,
    descripcion: "Evitar o resistir un ataque enemigo (contra la PF del atacante; si hay varios atacantes, contra la PF más baja).",
    resultados: {
      exito: "Esquiva o bloquea el ataque sin sufrir ningún daño.",
      casi: "Sufre solo el daño PARCIAL del enemigo (+1 por cada atacante adicional en cóctel de amenazas).",
      ups: "Sufre el daño TOTAL del enemigo (+1 por atacante adicional), pero gana una oportunidad (+2 a la P en su siguiente acción).",
      desastre: "Sufre el daño TOTAL del enemigo (+1 por atacante adicional), y además su armadura pierde 1 punto de Protección o recibe una tara temporal."
    }
  },
  {
    clave: "cubrirse",
    nombre: "Cubrirse",
    categoria: "combate",
    ineptitud: "torpeza",
    precariedadBase: 6,
    descripcion: "Lanzarse tras un parapeto ante disparos o explosiones (contra la PF del atacante o Estabilidad).",
    resultados: {
      exito: "Logra parapetarse: obtiene Protección 3 frente a disparos o inmunidad total frente a la onda expansiva de un explosivo.",
      casi: "Se cubre a medias: sufre el daño PARCIAL antes de ganar la cobertura.",
      ups: "Sufre el daño TOTAL al intentar llegar al parapeto, pero alcanza una posición ventajosa (+2 a la P).",
      desastre: "Queda vendido: sufre el daño TOTAL y recibe una tara temporal o pierde 1 de Calidad en su equipo."
    }
  },
  {
    clave: "moverse",
    nombre: "Moverse en combate / Huir",
    categoria: "combate",
    ineptitud: "torpeza",
    precariedadBase: 6,
    descripcion: "Cruzar una zona batida, zafarse del cuerpo a cuerpo o salir por patas (Torpeza o Debilidad contra PF enemiga).",
    resultados: {
      exito: "Alcanza la posición deseada o logra escapar sin sufrir daño.",
      casi: "Llega a su destino o escapa a cambio de sufrir el daño PARCIAL de la amenaza, o se queda donde estaba.",
      ups: "No logra desplazarse adonde quería, pero descubre otra salida o cobertura (+2 a la P).",
      desastre: "Es interceptado en seco: sufre el daño TOTAL y una tara temporal."
    }
  },
  {
    clave: "curar",
    nombre: "Curar / Primeros auxilios",
    categoria: "salud",
    ineptitud: "estupidez",
    precariedadBase: 5,
    descripcion: "Atender heridas con material médico: Leves (P7), Graves (P5) o Críticas (P3). Sin conocimientos médicos: Primeros auxilios a P3.",
    resultados: {
      exito: "Estabiliza el daño Crítico, reduce a la mitad las horas de reposo necesarias o cura inmediatamente 2 casillas Leves / 1 Grave.",
      casi: "Logra estabilizar o reducir el reposo, pero gasta todo el material médico (baja Calidad −1) o causa 1 daño Leve por el dolor.",
      ups: "La cura no surte efecto todavía, pero prepara la herida (+2 a la P en el siguiente intento con mejor material).",
      desastre: "Carnicería médica: el paciente sufre el daño parcial de la dificultad (1 a 3 puntos), gana una tara temporal («Infección» o «Puntos chapuceros») y se pierde el material."
    }
  },
  {
    clave: "regatear",
    nombre: "Regatear",
    categoria: "economia",
    ineptitud: "asocialidad",
    precariedadBase: 6,
    descripcion: "Negociar una rebaja al comprar o vender material (Asocialidad contra PM del vendedor, habitualmente PM6).",
    resultados: {
      exito: "Consigue un descuento del 30 % al 50 % sobre el precio de venta (o vende un 30 % más caro).",
      casi: "Consigue una rebaja menor (15 %–20 %) o el descuento completo pero llevándose el artículo con algún defecto (+1 Puteo al Dejota).",
      ups: "El vendedor no baja ni un ecu, pero le ofrece un trabajito o trueque para pagarlo.",
      desastre: "El vendedor se cabrea, sube el precio un 25 % o les echa del local con una tara temporal («Vetados en la tienda»)."
    }
  },
  {
    clave: "endeudarse",
    nombre: "Endeudarse",
    categoria: "economia",
    ineptitud: "estupidez",
    precariedadBase: 6,
    descripcion: "Pedir un préstamo a prestamistas o mafiosos locales (Estupidez contra PM6).",
    resultados: {
      exito: "Obtiene la pasta solicitada con una comisión razonable del +10 % a devolver al final de la aventura.",
      casi: "Obtiene la pasta, pero con una comisión usurera del +30 % o dejando una prenda valiosa en garantía.",
      ups: "No le sueltan la pasta en metálico, pero le ofrecen saldarlo haciendo un encargo turbio previo.",
      desastre: "Firma una letra ruinosa (+50 % de intereses) y gana la tara temporal «En el punto de mira de los matones»."
    }
  },
  {
    clave: "robar",
    nombre: "Robar / Birlar",
    categoria: "economia",
    ineptitud: "torpeza",
    precariedadBase: 6,
    descripcion: "Sustraer un objeto o cartera sin ser visto (Torpeza contra la PM de la víctima o P del sistema de vigilancia).",
    resultados: {
      exito: "Se hace con el objeto limpiamente sin levantar sospechas.",
      casi: "Consigue el objeto pero deja una pista o alguien le ve la cara (+1 Puteo al Dejota), o desiste a tiempo.",
      ups: "No alcanza a robarlo ahora mismo, pero localiza dónde lo guardan (+2 a la P en el siguiente intento).",
      desastre: "Le pillan con las manos en la masa: salta la alarma o comienza una pelea inmediata."
    }
  },
  {
    clave: "reparar",
    nombre: "Reparar objetos",
    categoria: "tecnica",
    ineptitud: "torpeza",
    precariedadBase: 6,
    descripcion: "Restaurar la Calidad o Protección de un objeto/vehículo con herramientas: Calidad 1 (P8), Calidad 2 (P6), Calidad 3 (P4), invirtiendo el 25 % de su coste en piezas.",
    resultados: {
      exito: "El objeto recupera 1 punto de Calidad o toda su Protección/Estructura.",
      casi: "Queda operativo pero con un apaño precario (consume el doble de piezas o +1 Puteo al Dejota).",
      ups: "Falta una pieza clave para terminar el arreglo (+2 a la P cuando la consiga).",
      desastre: "Lo escoña aún más: el objeto pierde otro punto de Calidad o las herramientas bajan 1 de Calidad."
    }
  },
  {
    clave: "jaquear",
    nombre: "Escoñar objetos o jaquear sistemas",
    categoria: "tecnica",
    ineptitud: "estupidez",
    precariedadBase: 6,
    descripcion: "Sabotear mecanismos, desactivar alarmas o jaquear ordenadores/androides: Sencillo (P8), Estándar (P6), Alta seguridad (P4).",
    resultados: {
      exito: "Toma el control del sistema, abre la cerradura electrónica o inutiliza el cacharro sin hacer ruido.",
      casi: "Lo logra pero salta un aviso secundario o chispazo (daño parcial o +1 Puteo al Dejota).",
      ups: "El sistema se bloquea temporalmente, pero descubre una puerta trasera (+2 a la P).",
      desastre: "Salta la alarma general, sufre un calambrazo (daño total) y su equipo informático pierde 1 de Calidad."
    }
  },
  {
    clave: "explosivos",
    nombre: "Manipular explosivos",
    categoria: "combate",
    ineptitud: "estupidez",
    precariedadBase: 6,
    descripcion: "Colocar, programar o desactivar una carga explosiva (Estupidez contra la Estabilidad del explosivo; lanzar una granada usa Torpeza).",
    resultados: {
      exito: "El explosivo detona exactamente cuando y donde debía (o queda desactivado con éxito).",
      casi: "Funciona, pero la onda expansiva o el retardo imperfecto alcanza parcialmente al artificiero (daño parcial del explosivo).",
      ups: "La mecha o el detonador falla y no explota todavía (o el reloj sigue corriendo con oportunidad +2 P).",
      desastre: "¡BUM EN LAS NARICES! El explosivo detona prematuramente causando su daño TOTAL al artificiero y una tara temporal."
    }
  },
  {
    clave: "viajar",
    nombre: "Viajar (Terrestre o Espacial)",
    categoria: "vehiculos",
    ineptitud: "torpeza",
    precariedadBase: 6,
    descripcion: "Completar un trayecto con percances (Torpeza contra la menor P entre el vehículo/nave y la ruta).",
    resultados: {
      exito: "El viaje transcurre sin incidentes graves hasta el destino.",
      casi: "Llegan al destino pero el vehículo sufre su Leñazo parcial en la Estructura (o gastan el doble de combustible).",
      ups: "Surgen desvíos, controles o averías menores que retrasan el viaje (+2 a la P tras resolver la parada).",
      desastre: "Accidente o avería gorda en ruta: el vehículo sufre su Leñazo TOTAL en la Estructura y los ocupantes sufren el daño parcial."
    }
  },
  {
    clave: "conduccion-riesgo",
    nombre: "Conducción de riesgo / Persecución / Mamporros vehiculares",
    categoria: "vehiculos",
    ineptitud: "torpeza",
    precariedadBase: 5,
    descripcion: "Maniobras temerarias, persecuciones o embestidas entre vehículos terrestres o naves espaciales (Torpeza contra P del vehículo/nave).",
    resultados: {
      exito: "Ejecuta la maniobra, gana ventaja en la persecución o inflige el Leñazo total de su vehículo al rival.",
      casi: "Logra la maniobra o el impacto a cambio de que su propio vehículo sufra su Leñazo parcial en la Estructura.",
      ups: "Pierde terreno en la maniobra, pero encuentra un atajo o cobertura (+2 a la P en el siguiente turno).",
      desastre: "Pierde el control y se estampa: su vehículo sufre su Leñazo TOTAL en la Estructura y todos los ocupantes sufren daño parcial + tara temporal."
    }
  },
  // Movidas específicas de las aventuras del Capítulo 6
  {
    clave: "aventura-planos-fuego",
    nombre: "Zirimiri · Recuperar los planos del fuego",
    categoria: "aventura",
    ineptitud: "torpeza",
    precariedadBase: 5,
    descripcion: "Rescatar los planos de la mansión Orujo del brasero antes de que ardan (Torpeza contra P5).",
    resultados: {
      exito: "Recupera los planos a tiempo sin quemarse ni perder detalles.",
      casi: "Los recupera a cambio de quemarse las manos (2 puntos de daño) o que se queme una esquina (solo permiten 1 repetición en la movida de la mansión Orujo).",
      ups: "No logra sacarlos a la primera y el fuego se aviva (+2 a la P si usa algún utensilio para sacarlos ya).",
      desastre: "Se quema (4 puntos de daño), recibe la tara temporal «Manos chamuscadas» y los planos quedan chamuscados."
    }
  },
  {
    clave: "aventura-mansion-orujo",
    nombre: "Mi Pequeño Poni · Violar la seguridad de la mansión Orujo",
    categoria: "aventura",
    ineptitud: "estupidez",
    precariedadBase: 7,
    descripcion: "Superar las medidas de seguridad de la mansión Orujo (P7 con planos; P4 sin planos; tras tirar 1d10 en la tabla de seguridad).",
    resultados: {
      exito: "Superan la medida de seguridad sin activar las alarmas ni sufrir daño.",
      casi: "Pasan la medida de seguridad asumiendo el daño parcial o activando una alerta menor (+1 Puteo al Dejota).",
      ups: "Quedan bloqueados ante el obstáculo, pero descubren un conducto o panel alternativo (+2 a la P).",
      desastre: "Salta la alarma de la mansión Orujo, sufren el daño total de la trampa y acuden los androides S-TIR-A2 y drones."
    }
  },
  {
    clave: "aventura-globazo",
    nombre: "Mi Pequeño Poni · Resistir globazo en la fiesta",
    categoria: "aventura",
    ineptitud: "debilidad",
    precariedadBase: 5,
    descripcion: "Aguantar el cóctel de drogas y alcohol en la fiesta pija de Cayetana (Debilidad contra P5).",
    resultados: {
      exito: "Aguanta el colocón como un campeón y mantiene el tipo entre los pijos.",
      casi: "Se mantiene en pie pero sufre 2 puntos de daño Leve o suelta alguna burrada (+1 Puteo al Dejota).",
      ups: "Le da un mareo tremendo y tiene que ir corriendo al baño, donde descubre algo útil (+2 a la P).",
      desastre: "Pilla un globazo monumental: tira 1d10 en la Tabla de Reacción al Globazo y recibe la tara temporal «Resacón cósmico»."
    }
  },
  {
    clave: "aventura-chatarrero",
    nombre: "Revelación Mariana · Encontrar a un chatarrero espacial decente",
    categoria: "aventura",
    ineptitud: "asocialidad",
    precariedadBase: 5,
    descripcion: "Buscar por las tabernas de La Naval de Sestao quién venda o alquile una nave hacia Axturias (Asocialidad contra P5).",
    resultados: {
      exito: "Confirman que la Lagañas es la mejor opción y obtienen la dirección de su oficina clandestina en Sestao.",
      casi: "Consiguen la dirección de la Lagañas, pero un poli de paisano reconoce a un pejota o la grúa se lleva su vehículo.",
      ups: "No dan con la Lagañas, pero un piloto de una fragata recreativa de viaje de fin de curso ofrece colarlos como polizones en la bodega por 1000 ecus por barba.",
      desastre: "Los trapicheros les toman por maderos de paisano: pelea tabernaria (3 puntos de daño a todos y tara temporal «Apestados en Sestao»)."
    }
  },
  {
    clave: "aventura-escapar-zigurat",
    nombre: "Revelación Mariana · Escapar del zigurat huyendo del Gran Gato",
    categoria: "aventura",
    ineptitud: "debilidad",
    precariedadBase: 3,
    descripcion: "Huir a la desesperada mientras el Templo del Gran Gato se desmorona (Debilidad contra P3).",
    resultados: {
      exito: "Logra salir al exterior y bajar por las pasarelas antes de que se derrumben sin recibir más daño.",
      casi: "Logra escapar del zigurat a cambio de recibir 3 puntos de daño por un zarpazo lateral o caída de cascotes.",
      ups: "No logra salir antes de que el Gran Gato le alcance, pero puede tomar de rehén a un bicho esmayao o el monstruo lo atrapa como juguete sin matarlo aún.",
      desastre: "Sufre el daño completo del Gran Gato (6 puntos), recibe una tara temporal o −1 Calidad en su arma y queda en combate directo con la bestia."
    }
  }
];

/** Opciones de la ficha de Comando (pág. 38 y ficha oficial pág. 211). */
export const COMANDO_BASES_IDEOLOGICAS = [
  "Anarquismo de chigre y kalimotxo",
  "Supremacismo mutante y orgullo tarado",
  "Marxismo-Yarritismo ortodoxo",
  "Nihilismo ranciapocalíptico («Que arda todo»)",
  "Ecologismo de vertedero y chatarra",
  "Satanismo de mercadillo y heavy metal",
  "Culto apócrifo a Yisus 2.0",
  "Sindicalismo de la llave inglesa en los dientes",
  "Venganza personal contra las familias pijas",
  "Redistribución violenta de los ecus ajenos",
  "Antigimnasios, antibisturí y anticremitas",
  "Libertad absoluta para ser feos, gordos y guarros"
];

export const COMANDO_GENTUZA_CONOCIDA = [
  "Álex Abadíe y Patricia Pecado (Comando Agapimú)",
  "Eloise Durango (Las Hijas de Taigeto)",
  "Chicho Terremoto (Los Pequeños Cabrones)",
  "Sor Teodosia (Las Esclavas de la Santa Pupa)",
  "La Lagañas (chatarrera espacial de Sestao)",
  "Tekale (dueña del bar Mamotreto en Santutxu)",
  "Donato el Mekes (Los Trapis de Vista Alegre)",
  "Un madero corrupto de la comisaría de Rekalde",
  "Un médico clandestino expulsado del DCD",
  "Un traficante de armas del puerto espacial La Paloma",
  "Un jáquer paranoico del ultranet de Neobilbao",
  "Un topo infiltrado entre el servicio de los Orujo"
];

export const COMANDO_ACCIONES_Y_OBJETIVOS = [
  "Secuestrar a un pijo o heredero para pedir rescate",
  "Reventar una clínica estética o gimnasio de lujo",
  "Sabotear un laboratorio de los trillizos Gordobil (DCD)",
  "Asaltar un furgón blindado o sucursal bancaria",
  "Dar un golpe en la mansión de la familia Orujo",
  "Liberar a camaradas presos en el penal de Basauri",
  "Boicotear un evento mediático o concierto pijo",
  "Robar armamento o tecnología a las fuerzas del orden",
  "Conseguir una nave espacial para salir de la Tierra",
  "Ajustar cuentas con un comando rival o traidor",
  "Desmantelar el gran plan secreto del Club Gilderberg",
  "Forrarse de ecus y retirarse a un tugurio en Axturias"
];

/** Catálogo oficial de Útiles y Herramientas (págs. 76–77). */
export const CATALOGO_EQUIPO = [
  { clave: "abrecartas-laser", nombre: "Abrecartas láser", precio: 50, espacios: 0, calidad: 2, descripcion: "Objeto minúsculo. Ideal para abrir sobres o quemarle las pestañas a un despistado." },
  { clave: "botiquin-basico", nombre: "Botiquín básico", precio: 200, espacios: 1, calidad: 2, usos: 3, descripcion: "Vendas sucias, mercromina caducada y esparadrapo. Permite realizar la movida de Curar." },
  { clave: "maletin-medico", nombre: "Maletín médico profesional", precio: 800, espacios: 2, calidad: 2, usos: 5, bonificadorP: 1, descripcion: "Instrumental quirúrgico y suturas (+1 a la P en chequeos de Curar)." },
  { clave: "caja-herramientas", nombre: "Caja de herramientas", precio: 300, espacios: 2, calidad: 2, descripcion: "Llaves inglesas, destornilladores y cinta americana. Necesaria para Reparar objetos." },
  { clave: "taller-portatil", nombre: "Taller mecánico portátil", precio: 1200, espacios: 4, calidad: 2, bonificadorP: 1, descripcion: "Soldador de plasma y recambios (+1 a la P al Reparar vehículos o cacharros)." },
  { clave: "ganzuas", nombre: "Juego de ganzúas", precio: 150, espacios: 0, calidad: 2, descripcion: "Objeto minúsculo. Para forzar cerraduras mecánicas de toda la vida." },
  { clave: "ordenador-portatil", nombre: "Ordenador portátil", precio: 1000, espacios: 1, calidad: 2, descripcion: "Cacharro informático necesario para conectarse al ultranet y Jaquear sistemas." },
  { clave: "kit-jaqueo", nombre: "Kit de jaqueo clandestino", precio: 2500, espacios: 1, calidad: 3, bonificadorP: 1, descripcion: "Decodificadores y pinzas de puenteo (+1 a la P al Jaquear sistemas o androides)." },
  { clave: "linterna-dinamo", nombre: "Linterna de dinamo", precio: 40, espacios: 1, calidad: 2, descripcion: "Hace un ruido de mil demonios al darle a la manivela, pero alumbra sin pilas." },
  { clave: "gafas-vision-nocturna", nombre: "Gafas de visión nocturna", precio: 900, espacios: 1, calidad: 2, bonificadorP: 1, descripcion: "Permiten ver en la oscuridad de las cloacas con un bonito tono verde tóxico." },
  { clave: "mascara-antigas", nombre: "Máscara antigás", precio: 250, espacios: 1, calidad: 2, descripcion: "Filtra humos tóxicos, gases lacrimógenos y el hedor de los despojos." },
  { clave: "traje-espacial-cutre", nombre: "Traje espacial de segunda mano", precio: 1800, espacios: 3, calidad: 1, tara: "Parches con cinta aislante", descripcion: "Mantiene el aire dentro (casi siempre) durante paseos espaciales o en planetas sin atmósfera." },
  { clave: "traje-espacial-estandar", nombre: "Traje espacial estándar", precio: 3600, espacios: 3, calidad: 2, descripcion: "Escafandra reglamentaria con 6 horas de oxígeno y botas magnéticas." },
  { clave: "walkie-talkie", nombre: "Pareja de walkie-talkies", precio: 120, espacios: 1, calidad: 2, descripcion: "Alcance de un par de kilómetros con interferencias de radio taxi." },
  { clave: "cuerda-garfio", nombre: "Cuerda con garfio (15 m)", precio: 100, espacios: 2, calidad: 2, descripcion: "Para trepar muros o atar a un pijo secuestrado en el maletero." },
  { clave: "grilletes-acero", nombre: "Grilletes de acero", precio: 80, espacios: 0, calidad: 2, descripcion: "Objeto minúsculo. Esposas policiales (P4 para zafarse sin la llave)." },
  { clave: "detector-movimiento", nombre: "Detector de movimiento casero", precio: 600, espacios: 1, calidad: 2, descripcion: "Pita cuando algo más grande que una rata se mueve en 15 metros." },
  { clave: "soplete-bolsillo", nombre: "Soplete de bolsillo", precio: 180, espacios: 1, calidad: 2, descripcion: "Corta candados, rejas delgadas o sirve para encenderse un puro con estilo." }
];

/** Catálogo oficial de Armas Cuerpo a Cuerpo y a Distancia (págs. 78–79). */
export const CATALOGO_ARMAS = [
  // Cuerpo a cuerpo (usan Debilidad y suman +1 al daño por regla de Atacar cuerpo a cuerpo)
  { clave: "manos-desnudas", nombre: "A hostia limpia (Desarmado)", subtipo: "cuerpo", ineptitud: "debilidad", dano: 0, recarga: 0, espacios: 0, precio: 0, calidad: 2, descripcion: "Puñetazos, patadas y cabezazos. Causa el daño base del ataque cuerpo a cuerpo (+1)." },
  { clave: "navaja-muelle", nombre: "Navaja de muelle / Pincho", subtipo: "cuerpo", ineptitud: "debilidad", dano: 1, recarga: 0, espacios: 0, precio: 50, calidad: 2, descripcion: "Objeto minúsculo fácil de esconder. Daño +1 (total 2 en cuerpo a cuerpo)." },
  { clave: "puno-americano", nombre: "Puño americano / Porra", subtipo: "cuerpo", ineptitud: "debilidad", dano: 1, recarga: 0, espacios: 1, precio: 80, calidad: 2, descripcion: "Ideal para dejar la dentadura del prójimo en el bordillo. Daño +1 (total 2 en CaC)." },
  { clave: "llave-inglesa-tocha", nombre: "Llave inglesa tocha / Tubería", subtipo: "cuerpo", ineptitud: "debilidad", dano: 2, recarga: 0, espacios: 2, precio: 100, calidad: 2, descripcion: "Herramienta contundente de proletario cabreado. Daño +2 (total 3 en CaC)." },
  { clave: "machete-hacha", nombre: "Machete / Hacha de carnicero", subtipo: "cuerpo", ineptitud: "debilidad", dano: 2, recarga: 0, espacios: 2, precio: 200, calidad: 2, descripcion: "Corta miembros y filetes con la misma alegría. Daño +2 (total 3 en CaC)." },
  { clave: "motosierra", nombre: "Motosierra oxidada", subtipo: "cuerpo", ineptitud: "debilidad", dano: 3, recarga: 3, espacios: 4, precio: 600, calidad: 2, tara: "Ruidosa de cojones", descripcion: "Consume combustible (Recarga 3). Daño +3 (total 4 en CaC)." },
  { clave: "porra-electrica", nombre: "Porra eléctrica antidisturbios", subtipo: "cuerpo", ineptitud: "debilidad", dano: 2, recarga: 4, espacios: 1, precio: 450, calidad: 2, descripcion: "Descarga táser reglamentaria de la madera. Daño +2 (total 3 en CaC)." },
  // Armas a distancia (usan Torpeza)
  { clave: "pistola-precaria", nombre: "Pistola precaria / Pipeta casera", subtipo: "distancia", ineptitud: "torpeza", dano: 1, recarga: 2, espacios: 1, precio: 150, calidad: 1, tara: "Se encasquilla al mirarla", descripcion: "Hierro barato de fabricación callejera. Daño 1, Recarga 2." },
  { clave: "pistola-estandar", nombre: "Pistola semiautomática", subtipo: "distancia", ineptitud: "torpeza", dano: 2, recarga: 3, espacios: 1, precio: 400, calidad: 2, descripcion: "Arma corta fiable de 9 mm. Daño 2, Recarga 3." },
  { clave: "revolver-tocho", nombre: "Revólver tocho (.44 Magnum)", subtipo: "distancia", ineptitud: "torpeza", dano: 3, recarga: 2, espacios: 1, precio: 750, calidad: 2, descripcion: "Hace agujeros por los que se ve el gres del suelo. Daño 3, Recarga 2." },
  { clave: "escopeta-recortada", nombre: "Escopeta recortada", subtipo: "distancia", ineptitud: "torpeza", dano: 3, recarga: 1, espacios: 2, precio: 500, calidad: 2, descripcion: "Devastadora a bocajarro (Daño 3, +1 a quemarropa), pero hay que recargar casi tras cada tiro (Recarga 1)." },
  { clave: "escopeta-corredera", nombre: "Escopeta de corredera", subtipo: "distancia", ineptitud: "torpeza", dano: 3, recarga: 2, espacios: 3, precio: 700, calidad: 2, descripcion: "Clásica pajillera policial. Daño 3, Recarga 2." },
  { clave: "subfusil", nombre: "Subfusil (Metralleta)", subtipo: "distancia", ineptitud: "torpeza", dano: 2, recarga: 3, espacios: 2, precio: 900, calidad: 2, flipada: "Ráfaga (puede atacar a dos objetivos cercanos gastando 2 de recarga)", descripcion: "Escupe plomo a lo loco. Daño 2, Recarga 3." },
  { clave: "fusil-asalto", nombre: "Fusil de asalto", subtipo: "distancia", ineptitud: "torpeza", dano: 3, recarga: 3, espacios: 3, precio: 1500, calidad: 2, flipada: "Fuego automático", descripcion: "Armamento militar serio. Daño 3, Recarga 3." },
  { clave: "rifle-francotirador", nombre: "Rifle de francotirador", subtipo: "distancia", ineptitud: "torpeza", dano: 4, recarga: 1, espacios: 4, precio: 2200, calidad: 2, flipada: "Mira telescópica (+1 a la P si apunta un turno entero)", descripcion: "Para volar cabecitas desde la azotea de enfrente. Daño 4, Recarga 1." },
  { clave: "pistola-laser", nombre: "Pistola láser corporativa", subtipo: "distancia", ineptitud: "torpeza", dano: 2, recarga: 4, espacios: 1, precio: 1800, calidad: 3, descripcion: "Juguete de alta tecnología de la seguridad privada pija. Daño 2, Recarga 4." },
  { clave: "canon-laser-latitatun", nombre: "Cañón láser de Latitatún", subtipo: "distancia", ineptitud: "torpeza", dano: 5, recarga: 2, espacios: 6, precio: 6000, calidad: 2, tara: "Tiro torcido", descripcion: "Cañón industrial extirpado de la armadura de Latitatún (daño 3 parcial / 5 total, Recarga 2)." },
  { clave: "lanzallamas", nombre: "Lanzallamas casero", subtipo: "distancia", ineptitud: "torpeza", dano: 4, recarga: 2, espacios: 4, precio: 1400, calidad: 1, tara: "Depósito volátil", descripcion: "Baña en gasolina ardiente a todo un grupo pequeño. Daño 4, Recarga 2." }
];

/** Catálogo oficial de Munición (pág. 79). */
export const CATALOGO_MUNICION = [
  { clave: "municion-ligera", nombre: "Cargador de munición ligera (Pistola / Subfusil)", precio: 40, espacios: 1, usos: 3, calidad: 2, descripcion: "Permite 3 recargas completas de pistola o subfusil." },
  { clave: "cartuchos-escopeta", nombre: "Caja de cartuchos de posta (Escopeta)", precio: 50, espacios: 1, usos: 3, calidad: 2, descripcion: "Permite 3 recargas completas de escopeta." },
  { clave: "municion-pesada", nombre: "Cargador de munición pesada (Fusil / Magnum)", precio: 80, espacios: 1, usos: 3, calidad: 2, descripcion: "Permite 3 recargas completas de fusil de asalto, rifle o revólver tocho." },
  { clave: "bateria-laser", nombre: "Batería de células energéticas (Láser)", precio: 150, espacios: 1, usos: 3, calidad: 2, descripcion: "Permite 3 recargas de armamento láser o porra eléctrica." },
  { clave: "bombona-combustible", nombre: "Bombona de combustible (Motosierra / Lanzallamas)", precio: 60, espacios: 2, usos: 2, calidad: 2, descripcion: "Da para 2 recargas de lanzallamas o motosierra." }
];

/** Catálogo oficial de Explosivos (pág. 80 y Chuleta pág. 206). */
export const CATALOGO_EXPLOSIVOS = [
  { clave: "petardo-casero", nombre: "Cóctel molotov / Petardo casero (Explosivo ligero)", potencia: "ligero", estabilidad: 7, danoParcial: 1, danoTotal: 2, espacios: 1, precio: 50, calidad: 1, descripcion: "Botella con gasolina y trapo o petardo de feria vitaminado. Estabilidad 7, Daño 1/2." },
  { clave: "granada-fragmentacion", nombre: "Granada de mano / Cartucho de dinamita (Explosivo medio)", potencia: "medio", estabilidad: 6, danoParcial: 3, danoTotal: 5, espacios: 1, precio: 250, calidad: 2, descripcion: "Granada militar o cartucho de goma-2 minera. Estabilidad 6, Daño 3/5 a todos los cercanos." },
  { clave: "carga-amonal", nombre: "Carga de amonal / C4 (Explosivo pesado)", potencia: "pesado", estabilidad: 5, danoParcial: 4, danoTotal: 8, espacios: 2, precio: 600, calidad: 2, descripcion: "Nitrato amónico, TNT y aluminio listos para volar un furgón o una pared maestra. Estabilidad 5, Daño 4/8." },
  { clave: "bomba-termobarica", nombre: "Bomba industrial / Mina antipersona (Explosivo muy pesado)", potencia: "muy-pesado", estabilidad: 4, danoParcial: 6, danoTotal: 10, espacios: 4, precio: 1500, calidad: 2, descripcion: "Capaz de demoler un edificio pequeño o partir una nave en dos. Estabilidad 4, Daño 6/10." }
];

/** Catálogo oficial de Armaduras y Protecciones (pág. 81). */
export const CATALOGO_ARMADURAS = [
  { clave: "chupa-cuero", nombre: "Chupa de cuero con tachuelas (Ligera)", proteccion: 1, proteccionMax: 1, espacios: 1, precio: 200, calidad: 2, descripcion: "Queda macarra y quita el frío y algún navajazo. Protección 1." },
  { clave: "chaleco-antibalas", nombre: "Chaleco antibalas / Armadura de gladiador (Media)", proteccion: 2, proteccionMax: 2, espacios: 2, precio: 600, calidad: 2, descripcion: "Kevlar sobado o placas de neumático y chapa de la Arena Sangrienta. Protección 2." },
  { clave: "armadura-antidisturbios", nombre: "Armadura pesada antidisturbios (Pesada)", proteccion: 3, proteccionMax: 3, espacios: 4, precio: 1400, calidad: 2, tara: "Aparatosa (−1 a la P en Torpeza para correr o escabullirse)", descripcion: "Coraza completa de los maderos de élite. Protección 3." },
  { clave: "exoesqueleto-blindado", nombre: "Blindaje militar / Exoesqueleto acorazado (Muy pesada)", proteccion: 4, proteccionMax: 4, espacios: 6, precio: 3500, calidad: 2, tara: "Lenta y cantosa (−2 a la P en Torpeza)", descripcion: "Tanque con patas. Protección 4." }
];

/** Catálogo oficial de Drogas, Estimulantes y Bebercio (pág. 81–82). */
export const CATALOGO_DROGAS = [
  { clave: "kalimotxo-garrafon", nombre: "Litro de kalimotxo de garrafón", precio: 5, espacios: 1, calidad: 1, efecto: "Quita la sed y da +1 a la P en el primer chequeo de Debilidad por envalentonamiento; luego exige chequeo de globazo si bebes más.", descripcion: "Vino peleón en tetrabrik con refresco de cola desventado." },
  { clave: "orujo-axturiano", nombre: "Botella de Orujo Axturiano 70º", precio: 20, espacios: 1, calidad: 2, efecto: "Ignora la penalización de −2 P por daño Crítico durante una escena; sirve también como líquido inflamable.", descripcion: "Destilado minero capaz de arrancar un tractor diésel." },
  { clave: "espid-mutante", nombre: "Papelina de Espid Mutante", precio: 100, espacios: 0, calidad: 2, efecto: "Otorga +2 a la P en chequeos de Torpeza e Iniciativa durante una escena. Al terminar, causa la tara temporal «Bajón químico».", descripcion: "Anfetamina cortada con raticida y polvos pica-pica." },
  { clave: "furia-de-taigeto", nombre: "Inhalador de «Furia de Taigeto»", precio: 250, espacios: 0, calidad: 2, efecto: "Suma +2 a la P en Debilidad y +1 al daño cuerpo a cuerpo durante un combate. Al acabar, sufre 2 puntos de daño Leve.", descripcion: "Cóctel de esteroides y adrenalina sintética muy popular en la Arena Sangrienta." },
  { clave: "neurona-express", nombre: "Pastillas «Neurona Express»", precio: 180, espacios: 0, calidad: 2, efecto: "Otorga +2 a la P en chequeos de Estupidez durante una hora. Después provoca una jaqueca espantosa (tara temporal).", descripcion: "Nootrópico ilegal robado de los laboratorios DCD." },
  { clave: "lengua-de-plata", nombre: "Spray bucal «Lengua de Plata»", precio: 150, espacios: 0, calidad: 2, efecto: "Feromonas baratas y menta fuerte: +2 a la P en el próximo chequeo de Asocialidad.", descripcion: "Disimula el aliento a alcantarilla durante diez minutos cruciales." }
];

/** Catálogo oficial de Vehículos Terrestres y Naves Espaciales (págs. 83–87 y 120–122). */
export const CATALOGO_VEHICULOS = [
  {
    clave: "llamaja-rd500",
    nombre: "Llamaja voladora RD500",
    subtipo: "terrestre",
    precariedad: 5,
    lenazoParcial: 2,
    lenazoTotal: 4,
    estructuraMax: 7,
    ocupantes: "1–2",
    precio: 4500,
    calidad: 2,
    flipadas: ["Volar a ras", "Giros precisos"],
    taras: ["Remendada", "Humo tóxico"],
    descripcion: "Moto aerodeslizante muy popular entre bandas callejeras y gladiadores punkis."
  },
  {
    clave: "utilitario-rozao",
    nombre: "Utilitario rozao (Seat Panda 2025)",
    subtipo: "terrestre",
    precariedad: 6,
    lenazoParcial: 2,
    lenazoTotal: 4,
    estructuraMax: 8,
    ocupantes: "1–5",
    precio: 3000,
    calidad: 1,
    flipadas: ["Pasa desapercibido en cualquier barrio obrero"],
    taras: ["Pierde aceite", "La tercera marcha rasca"],
    descripcion: "Turismo abollado con pegatinas de discotecas cerradas hace veinte años."
  },
  {
    clave: "furgoneta-comando",
    nombre: "Furgoneta de reparto / Ambulancia robada",
    subtipo: "terrestre",
    precariedad: 5,
    lenazoParcial: 3,
    lenazoTotal: 5,
    estructuraMax: 10,
    ocupantes: "1–8",
    precio: 6000,
    calidad: 2,
    flipadas: ["Amplio maletero para secuestros y bultos", "Chasis duro"],
    taras: ["Lenta en las curvas"],
    descripcion: "El vehículo estrella de cualquier comando mutante para ir de misión todos juntos."
  },
  {
    clave: "deportivo-pijo",
    nombre: "Deportivo pijo aerodinámico",
    subtipo: "terrestre",
    precariedad: 4,
    lenazoParcial: 3,
    lenazoTotal: 6,
    estructuraMax: 8,
    ocupantes: "1–2",
    precio: 25000,
    calidad: 3,
    flipadas: ["Turbo brutal (+2 a la P en persecuciones)", "Asientos de piel de mutante"],
    taras: ["Imán para envidiosos y controles"],
    descripcion: "Buga de lujo de los niños bien de Abando y Eurovegas."
  },
  {
    clave: "lechera-policial",
    nombre: "Lechera blindada de la Madera",
    subtipo: "terrestre",
    precariedad: 4,
    lenazoParcial: 3,
    lenazoTotal: 6,
    estructuraMax: 12,
    ocupantes: "1–10",
    precio: 18000,
    calidad: 2,
    flipadas: ["Blindaje antidisturbios (Protección 2)", "Sirena aturdidora"],
    taras: ["Radio conectada a la central"],
    descripcion: "Furgón policial acorazado para cargar maderos o trasladar presos a Basauri."
  },
  // Naves espaciales (págs. 120–122)
  {
    clave: "fitipaldi-iv",
    nombre: "Carguero ligero «Fitipaldi IV»",
    subtipo: "espacial",
    precariedad: 5,
    lenazoParcial: 2,
    lenazoTotal: 4,
    estructuraMax: 10,
    ocupantes: "1–8",
    precio: 300000,
    calidad: 2,
    flipadas: ["Remolque diésel acoplado", "Bodega frigorífica amplia", "Cañoncito defensivo oxidado (daño +1)"],
    taras: ["Olor perpetuo a tocino rancio", "Condensador de refractancia temperamental"],
    descripcion: "Carguero ligero de segunda mano que transportaba carne sintética entre la Tierra y Gamínedes. Vendido o alquilado por la Lagañas en Sestao."
  },
  {
    clave: "virgen-del-carmen",
    nombre: "Carguero frigorífico «Virgen del Carmen»",
    subtipo: "espacial",
    precariedad: 5,
    lenazoParcial: 3,
    lenazoTotal: 6,
    estructuraMax: 14,
    ocupantes: "1–12",
    precio: 450000,
    calidad: 1,
    flipadas: ["Ordenador central con mal carácter", "Bodega de pescadilla ultracongelada"],
    taras: ["Estrellada en Axturias desde 2012", "Mandos duros"],
    descripcion: "La mítica nave base del comando original de Ramón Yarritu."
  },
  {
    clave: "caza-espacial",
    nombre: "Caza espacial interceptor",
    subtipo: "espacial",
    precariedad: 3,
    lenazoParcial: 3,
    lenazoTotal: 6,
    estructuraMax: 8,
    ocupantes: "1–2",
    precio: 500000,
    calidad: 2,
    flipadas: ["Cañones láser gemelos (daño +2)", "Propulsores de combate"],
    taras: ["Sin espacio de carga"],
    descripcion: "Nave rápida empleada por patrullas aduaneras, piratas del circuito undercósmico y mercenarios."
  },
  {
    clave: "fragata-recreativa",
    nombre: "Lanzadera / Fragata recreativa turística",
    subtipo: "espacial",
    precariedad: 6,
    lenazoParcial: 2,
    lenazoTotal: 4,
    estructuraMax: 12,
    ocupantes: "2–40",
    precio: 600000,
    calidad: 2,
    flipadas: ["Hilo musical de karaoke", "Bodega donde colarse de polizón"],
    taras: ["Desarmada", "Repleta de adolescentes de viaje de fin de curso"],
    descripcion: "Transporte comercial de pasajeros para rutas regulares como Tierra–Axturias."
  }
];

/** Tablas oficiales del manual y aventuras (1d10). */
export const TABLAS_MANUAL = {
  seguridadMansionOrujo: {
    nombre: "Seguridad de la Mansión Orujo (1d10)",
    formula: "1d10",
    origen: "Capítulo 6 · Mi Pequeño Poni de los Cojones (pág. 180)",
    filas: [
      [1, 2, "<b>Patrulla de drones de combate:</b> Un par de drones sobrevuelan el jardín con focos infrarrojos (PF 6, Salud 2)."],
      [3, 4, "<b>Láseres de movimiento en el pasillo:</b> Red de haces invisibles conectada a una torreta aturdidora (daño 2/4)."],
      [5, 6, "<b>Androide S-TIR-A2 de guardia:</b> Un androide con bandeja de canapés y táser integrado vigila el acceso (PF 7, PM 8)."],
      [7, 8, "<b>Cerradura biométrica de alta gama:</b> Exige huella o contraseña familiar Orujo (o jaquear a P5)."],
      [9, 10, "<b>Perros dóberman cibernéticos:</b> Dos chuchos con mandíbulas de titanio sueltos por la planta baja (PF 5, daño 2/4, Salud 4)."]
    ]
  },
  reaccionGlobazo: {
    nombre: "Reacción al Globazo en la Fiesta (1d10)",
    formula: "1d10",
    origen: "Capítulo 6 · Mi Pequeño Poni de los Cojones (pág. 182)",
    filas: [
      [1, 2, "<b>Potada monumental:</b> Vomita encima del vestido de diseño de una marquesa pija. Todo el salón se gira a mirarle."],
      [3, 4, "<b>Exaltación de la amistad (y del terrorismo):</b> Se sube a la mesa del bufé a cantar el himno de Acción Mutante a pleno pulmón."],
      [5, 6, "<b>Paranoia aguda:</b> Cree que los camareros morenitos son reptiles alienígenas e intenta placar al más cercano."],
      [7, 8, "<b>Amor a primera vista:</b> Se enamora perdidamente de un androide S-TIR-A2 y trata de morrearlo en mitad de la pista."],
      [9, 10, "<b>Coma etílico selectivo:</b> Se desploma tieso debajo de la mesa de los canapés durante media hora (queda oculto pero inconsciente)."]
    ]
  },
  puertasZigurat: {
    nombre: "Puertas de la Trampa Hidráulica del Zigurat (1d10)",
    formula: "1d10",
    origen: "Capítulo 6 · Revelación Mariana (pág. 197)",
    filas: [
      [1, 2, "<b>Se abre la Puerta 1 (Norte) y se cierra la 3:</b> El flujo de chatarra hidráulica empuja hacia el pasillo exterior."],
      [3, 4, "<b>Se abre la Puerta 2 (Este) y se cierra la 4:</b> Queda despejado el acceso hacia el nivel intermedio de las celdas."],
      [5, 6, "<b>Se abren las Puertas 3 y 5 simultáneamente:</b> Sale un bicho esmayao hambriento del conducto lateral."],
      [7, 8, "<b>Se abre la Puerta 4 (Oeste) hacia la rampa superior:</b> Los pistones sueltan un chorro de vapor hirviente (P6 o 1 punto de daño)."],
      [9, 10, "<b>Cortocircuito hidráulico:</b> Todas las compuertas del anillo actual se bloquean medio abiertas durante un turno (permite escurrirse con Torpeza P7)."]
    ]
  },
  generadorPlanetas: {
    nombre: "Generador Ranciapocalíptico de Planetas y Colonias (1d10)",
    formula: "1d10",
    origen: "Capítulo 4 · El Sistema Lácteo (págs. 128–137)",
    filas: [
      [1, 1, "<b>Planeta minero desértico (estilo Axturias):</b> Polvo rojo, galerías abandonadas, cero mujeres y mineros desquiciados con escopetas."],
      [2, 2, "<b>Colonia balneario para megarricos (estilo Salina Silver):</b> Cúpulas de cristal, casinos flotantes, clínicas de células hurtadas y seguridad privada letal."],
      [3, 3, "<b>Mundo santuario teocrático (estilo Carlsagan):</b> Catedrales parabólicas, monjes fanáticos de la Orden y prohibición total de ser feo."],
      [4, 4, "<b>Vertedero orbital industrial:</b> Montañas de chatarra espacial, lluvia ácida y clanes de basureros caníbales."],
      [5, 5, "<b>Colonia agrícola de carne sintética:</b> Granjas de cubas clónicas con olor a tocino rancio y capataces con látigo láser."],
      [6, 6, "<b>Prisión planetaria de máxima seguridad:</b> Cantera helada donde los gobiernos terrícolas mandan a los mutantes más chungos."],
      [7, 7, "<b>Estación de peaje y aduanas (estilo Enlace Burgus):</b> Burocracia infinita, camioneros espaciales puestos de espid y contrabando en cada hangar."],
      [8, 8, "<b>Paraíso fiscal y narcocolonia:</b> Rascacielos de neón barato gobernados por cárteles y banquetes del Club Gilderberg."],
      [9, 9, "<b>Planeta jungla mutágeno:</b> Flora carnívora radiactiva, bichos gigantes y un laboratorio secreto del DCD en ruinas."],
      [10, 10, "<b>Asteroide taberna del Circuito Undercósmico:</b> Refugio de piratas espaciales, peleas de gladiadores en gravedad baja y alcohol de quemar."]
    ]
  }
};
