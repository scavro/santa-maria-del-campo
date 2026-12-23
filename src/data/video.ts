import type { ConfiguracionDocumental } from './types';

/**
 * Configuración del reproductor de vídeo documental histórico.
 *
 * Para publicar el vídeo desde YouTube:
 * 1. Sube `public/video/santa-maria-del-campo-documental.mp4` y sus subtítulos
 *    `public/video/santa-maria-del-campo-documental.srt` a tu canal de YouTube.
 * 2. Pega el identificador de 11 caracteres del vídeo en `youtubeVideoId`
 *    (por ejemplo: `'dQw4w9WgXcQ'`).
 * Mientras `youtubeVideoId` esté vacío, la web muestra automáticamente el
 * reproductor HTML5 de respaldo local con subtítulos WebVTT para verificación previa.
 */
export const DOCUMENTAL_VIDEO: ConfiguracionDocumental = {
  titulo: 'Santa María del Campo, memoria viva de Castilla',
  subtitulo: 'Documental histórico narrado en español de España (01:50 · 7 escenas)',
  duracionTotalSeg: 110,
  duracionFormato: '01:50',
  palabrasEscritasTotal: 229,
  palabrasHabladasTotal: 247,
  youtubeVideoId: '',
  youtubeInstrucciones:
    'Introduce el ID de YouTube en `src/data/video.ts` (`DOCUMENTAL_VIDEO.youtubeVideoId`) tras subir la pieza; mientras permanezca vacío se reproduce el archivo local de verificación previa.',
  localMp4Path: 'video/santa-maria-del-campo-documental.mp4',
  captionsVttPath: 'video/santa-maria-del-campo-documental.vtt',
  captionsSrtPath: 'video/santa-maria-del-campo-documental.srt',
  posterPath: 'video/poster-documental.jpg',
  notaVeracidadVisual:
    'Las escenas 1 y 7 emplean cartografía y altimetría real (OpenStreetMap, IGN MDT5 y Copernicus DEM GLO-90). Las escenas 2 a 6 son ilustraciones históricas etiquetadas permanentemente en pantalla como «Recreación artística», respetando la cronología arquitectónica de cada época.',
  escenas: [
    {
      numero: 1,
      tiempoInicioSeg: 0,
      tiempoFinSeg: 15.2,
      codigoTiempo: '00:00–00:15',
      duracionSeg: 15.2,
      tituloCartela: 'Santa María del Campo (Burgos)',
      subtituloEpoca: 'Alfoz de Muñó · Repoblación altomedieval (siglos IX–XI)',
      epoca: 'alta-edad-media',
      tipoRecurso: 'mapa-cartografico-real',
      esRecreacionArtistica: false,
      vozEnOff:
        'En la llanura burgalesa del Arlanza, a ochocientos veintinueve metros, se alza Santa María del Campo. Sin fundador conocido ni carta puebla, nació de la repoblación altomedieval del alfoz de Muñó.',
      palabrasEscritas: 31,
      palabrasHabladas: 31,
      descripcionVisual:
        'Plano cartográfico real en movimiento suave de acercamiento desde Burgos y la cuenca del Arlanza hasta el promontorio urbano (42.131965° N, -3.975456° O), mostrando el desnivel real de 50 m (797–847 m).',
      imagenPreviewPath: 'assets/recreaciones/mapa-01-relieve-arlanza.jpg',
      atribucionesPantalla:
        '© OpenStreetMap contributors (ODbL 1.0) · Copernicus DEM GLO-90 vía Open-Meteo (CC BY 4.0) · IGN (MDT5 / Nomenclátor)',
      respaldoArchivistico: [
        'Altitud oficial de 829 m (IGN MDT5 en OSM node/278515365) y 827,0 m en Copernicus DEM sobre la iglesia.',
        'Repoblación anónima altomedieval en el alfoz de Muñó sin fundador nominal ni carta puebla (Gonzalo Martínez Díez, 1987; Ignacio Álvarez Borge).',
      ],
    },
    {
      numero: 2,
      tiempoInicioSeg: 15.2,
      tiempoFinSeg: 29.6,
      codigoTiempo: '00:15–00:30',
      duracionSeg: 14.4,
      tituloCartela: 'Merindad de Candemuñó',
      subtituloEpoca: 'Libro Becerro de las Behetrías · 1352',
      epoca: 'baja-edad-media',
      tipoRecurso: 'recreacion-artistica',
      esRecreacionArtistica: true,
      rotuloObligatorio: 'Recreación artística',
      vozEnOff:
        'En 1352, el Libro Becerro de las Behetrías ya la sitúa a la cabeza fiscal de su entorno: behetría libre que tributaba quinientos dos maravedís al rey y cuarenta cargas de pan a su señor.',
      palabrasEscritas: 35,
      palabrasHabladas: 39,
      descripcionVisual:
        'Recreación artística de un concejo castellano del siglo XIV en la plaza ante el templo gótico (sin la torre renacentista de 1527), con pesaje de grano de cebada y trigo y escribano registrando tributos.',
      imagenPreviewPath: 'assets/recreaciones/escena-02-behetrias-1352.jpg',
      atribucionesPantalla: 'Recreación artística · Libro Becerro de las Behetrías (ARChV, fol. 186)',
      respaldoArchivistico: [
        'Asiento íntegro de «Santa maria del canpo» en el Libro Becerro de las Behetrías (1352, fol. 186; ed. Fabián Hernández, 1866, pp. 175v–176r).',
        '502 maravedís anuales de martiniega al rey y 40 cargas de pan (30 cebada y 10 trigo) satisfechas colectivamente por el concejo a don Martín Gil.',
      ],
    },
    {
      numero: 3,
      tiempoInicioSeg: 29.6,
      tiempoFinSeg: 45.3,
      codigoTiempo: '00:30–00:45',
      duracionSeg: 15.7,
      tituloCartela: 'Cabeza de las Behetrías',
      subtituloEpoca: 'Privilegio de Juan II (1454) · Junta General (24 de junio de 1495)',
      epoca: 'baja-edad-media',
      tipoRecurso: 'recreacion-artistica',
      esRecreacionArtistica: true,
      rotuloObligatorio: 'Recreación artística',
      vozEnOff:
        'Amparada por el privilegio de Juan II, ejerció como Cabeza de las Behetrías. Cercada por muralla, acogió en 1495 la Junta General de la Santa Hermandad bajo los Reyes Católicos.',
      palabrasEscritas: 30,
      palabrasHabladas: 34,
      descripcionVisual:
        'Recreación artística de junio de 1495: llegada de procuradores por una puerta fortificada inspirada en el Arco de la Vega hacia la plaza concejil, con la cabecera tardogótica al fondo y sin torre renacentista.',
      imagenPreviewPath: 'assets/recreaciones/escena-03-junta-1495.jpg',
      atribucionesPantalla: 'Recreación artística · Privilegio de 1454 y Junta de la Santa Hermandad (1495)',
      respaldoArchivistico: [
        'Privilegio general de Juan II (22-IV-1454) y papel como «Cabeza de las Behetrías» (Carlos Estepa Díez, 2003; Primitivo Arroyo Gonzalo, 1954).',
        'Junta General de la Santa Hermandad convocada el 24 de junio de 1495 (encabezamiento de alcabalas y repartimiento de un peón por cada doce vecinos).',
      ],
    },
    {
      numero: 4,
      tiempoInicioSeg: 45.3,
      tiempoFinSeg: 61.2,
      codigoTiempo: '00:45–01:01',
      duracionSeg: 15.9,
      tituloCartela: 'La Corte itinerante de Juana I',
      subtituloEpoca: 'Septiembre–octubre de 1507 · Cabo de año (25 de septiembre)',
      epoca: 'siglo-xvi',
      tipoRecurso: 'recreacion-artistica',
      esRecreacionArtistica: true,
      rotuloObligatorio: 'Recreación artística',
      vozEnOff:
        'En septiembre de 1507 fue Corte itinerante de Castilla. Aquí coincidieron Juana I con el féretro de Felipe el Hermoso, Fernando el Católico y Cisneros, celebrando el cabo de año real el veinticinco.',
      palabrasEscritas: 33,
      palabrasHabladas: 35,
      descripcionVisual:
        'Recreación artística del cortejo fúnebre real al anochecer ante la portada tardogótica (sin la torre posterior de 1527), con Juana I de luto, Fernando el Católico y el cardenal Cisneros iluminados con antorchas.',
      imagenPreviewPath: 'assets/recreaciones/escena-04-corte-1507.jpg',
      atribucionesPantalla: 'Recreación artística · Jerónimo Zurita (Lib. VIII, caps. VII–X) y Pedro Mártir de Anglería',
      respaldoArchivistico: [
        'Llegada desde Tórtoles hacia el 4–5 de septiembre de 1507; epístola de Pedro Mártir de Anglería fechada el 5-IX en Santa María del Campo.',
        'Presencia de Cisneros (cartas del 20-IX; capelo en Mahamud el 23-IX) y celebración del cabo de año de Felipe I el 25-IX-1507 (Jerónimo Zurita, Lib. VIII, cap. VII).',
      ],
    },
    {
      numero: 5,
      tiempoInicioSeg: 61.2,
      tiempoFinSeg: 77.6,
      codigoTiempo: '01:01–01:18',
      duracionSeg: 16.4,
      tituloCartela: 'Iglesia de la Asunción, «La Buena Moza»',
      subtituloEpoca: 'Siglos XIII–XVIII · Contrato de Diego de Siloé (diciembre de 1527)',
      epoca: 'siglo-xvi',
      tipoRecurso: 'recreacion-artistica',
      esRecreacionArtistica: true,
      rotuloObligatorio: 'Recreación artística',
      vozEnOff:
        'Aquel esplendor engrandeció la Iglesia de la Asunción, «La Buena Moza». En 1527 Diego de Siloé trazó su torre, proseguida por Juan de Salas; dentro brillan tablas de Pedro Berruguete y tapices de Bruselas.',
      palabrasEscritas: 34,
      palabrasHabladas: 36,
      descripcionVisual:
        'Tríptico museístico compuesto por fotografía real de la torre plateresca de Diego de Siloé y Juan de Salas (Rowanwindwhistler, CC BY-SA 3.0), planta arquitectónica de Vicente Lampérez (1920, Dominio público) y trascoro con las tablas atribuidas a Pedro Berruguete (Zarateman, CC BY-SA 3.0 es).',
      imagenPreviewPath: 'assets/recreaciones/escena-05-buena-moza-1527.jpg',
      atribucionesPantalla:
        'Recreación artística · Torre (Rowanwindwhistler, CC BY-SA 3.0) · Planta (Vicente Lampérez, 1920, DP) · Trascoro (Zarateman, CC BY-SA 3.0 es)',
      respaldoArchivistico: [
        'Contrato con Diego de Siloé (2 y 17 de diciembre de 1527) y continuación documentada por Juan de Salas (sentencia de 7-II-1533 y acuerdo de 11-III-1534).',
        'Tablas de Pedro Berruguete (h. 1483–1485, Pilar Silva Maroto) y dos tapices de Bruselas del siglo XVI (Historia de Escipión el Africano).',
      ],
    },
    {
      numero: 6,
      tiempoInicioSeg: 77.6,
      tiempoFinSeg: 92.5,
      codigoTiempo: '01:18–01:33',
      duracionSeg: 14.9,
      tituloCartela: 'Resistencia y Guerra de la Independencia',
      subtituloEpoca: 'Duque de Lerma (1608) · Combate y parte del Cura Merino (1809–1811)',
      epoca: 'contemporanea',
      tipoRecurso: 'recreacion-artistica',
      esRecreacionArtistica: true,
      rotuloObligatorio: 'Recreación artística',
      vozEnOff:
        'En 1608 los vecinos rechazaron el señorío del duque de Lerma y picaron sus escudos. Dos siglos después, el Cura Merino combatió en la villa y fechó aquí un parte contra tropas napoleónicas.',
      palabrasEscritas: 33,
      palabrasHabladas: 35,
      descripcionVisual:
        'Recreación artística en el Arco de la Costana con el escudo ducal picado sobre el arco de medio punto y jinetes de la guerrilla del Cura Merino revisando un parte militar, con la torre y su linterna de 1759 al fondo.',
      imagenPreviewPath: 'assets/recreaciones/escena-06-resistencia-1608-1811.jpg',
      atribucionesPantalla: 'Recreación artística · AGS (1608), Tablas Martinien (1809) y Gazeta de la Regencia (1811)',
      respaldoArchivistico: [
        'Venta de once villas de behetría al I duque de Lerma (1607–1608), toma de posesión en marzo de 1608 y rechazo vecinal con picado de escudos.',
        'Combate del 10-X-1809 (Tablas Martinien, ANF LH/342/88) y parte de Jerónimo Merino fechado en Santa María del Campo el 25-IX-1811 (Gazeta de la Regencia n.º 155).',
      ],
    },
    {
      numero: 7,
      tiempoInicioSeg: 92.5,
      tiempoFinSeg: 110,
      codigoTiempo: '01:33–01:50',
      duracionSeg: 17.5,
      tituloCartela: 'Santa María del Campo hoy',
      subtituloEpoca: '489 hab. (INE, 2026) · D.O. Arlanza · BIC 1931 y 1949',
      epoca: 'contemporanea',
      tipoRecurso: 'mapa-cartografico-real',
      esRecreacionArtistica: false,
      vozEnOff:
        'Hoy, con cuatrocientos ochenta y nueve habitantes y viñedos de la Denominación de Origen Arlanza, Santa María del Campo guarda en sus tres arcos y su templo, monumento desde 1931, siglos de historia.',
      palabrasEscritas: 33,
      palabrasHabladas: 37,
      descripcionVisual:
        'Vista cartográfica real sobre la huella de los 1.690 edificios de OpenStreetMap destacando la Iglesia de la Asunción, la Plaza Mayor y los tres arcos medievales, abriéndose hacia el paisaje del Arlanza.',
      imagenPreviewPath: 'assets/recreaciones/mapa-07-trazado-actual.jpg',
      atribucionesPantalla:
        '© OpenStreetMap contributors (ODbL 1.0) · Copernicus DEM GLO-90 vía Open-Meteo (CC BY 4.0) · INE (Padrón 2026) · BOE (1931, 1949, 2008)',
      respaldoArchivistico: [
        'Población oficial a 1 de enero de 2026: 489 habitantes (270 H, 219 M), INE Tabla 2862.',
        'Inclusión en la D.O. «Arlanza» (BOE-A-2008-1323), BIC de la Iglesia de la Asunción (Decreto 3-VI-1931, RI-51-0000455) y protección de la muralla (Decreto 22-IV-1949, BOE-A-1949-4615).',
      ],
    },
  ],
};
