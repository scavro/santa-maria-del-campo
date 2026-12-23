import type {
  CapituloHistoria,
  ComparativaBehetrias1352,
  EpocaMeta,
  HitoCronologico,
  LagunaDocumental,
  ResumenVilla,
  SerieDemografica,
} from './types';

export const EPOCAS_HISTORIA: readonly EpocaMeta[] = [
  {
    id: 'alta-edad-media',
    nombre: 'Alta Edad Media y Repoblación',
    nombreCorto: 'ss. IX–XIII',
    rangoAnios: 'Siglos IX–XIII',
    descripcion:
      'Repoblación anónima en el alfoz de Muñó, despoblados arlantinos y primer templo protogótico de la Asunción.',
    colorHex: '#8A6D3B',
  },
  {
    id: 'baja-edad-media',
    nombre: 'Behetría y Cabeza de las Behetrías',
    nombreCorto: 'ss. XIV–XV',
    rangoAnios: '1352–1499',
    descripcion:
      'Liderazgo fiscal en el Becerro de las Behetrías (1352), cerca amurallada, privilegio de Juan II (1454) y Junta de la Santa Hermandad (1495).',
    colorHex: '#9C4A2D',
  },
  {
    id: 'siglo-xvi',
    nombre: 'Corte de 1507 y Siglo de Oro artístico',
    nombreCorto: 'Siglo XVI',
    rangoAnios: '1507–1599',
    descripcion:
      'Corte itinerante de Juana I, Fernando el Católico y Cisneros (1507); torre plateresca de Diego de Siloé y Juan de Salas, tablas de Pedro Berruguete y tapices de Bruselas.',
    colorHex: '#B88933',
  },
  {
    id: 'edad-moderna',
    nombre: 'Edad Moderna: Lerma, Barroco y Censos',
    nombreCorto: 'ss. XVII–XVIII',
    rangoAnios: '1607–1799',
    descripcion:
      'Resistencia vecinal al señorío del duque de Lerma (1608), retablo mayor barroco (1717), laguna del Catastro de Ensenada (c. 1752) y nueva linterna de la torre (1759).',
    colorHex: '#5C6F56',
  },
  {
    id: 'contemporanea',
    nombre: 'Época Contemporánea',
    nombreCorto: 'ss. XIX–XXI',
    rangoAnios: '1808–2026',
    descripcion:
      'Combates y parte del Cura Merino (1809–1811), retrato de Madoz (1846), declaraciones BIC (1931 y 1949), transformación agraria, D.O. Arlanza y padrón de 2026.',
    colorHex: '#4A5D73',
  },
] as const;

export const RESUMEN_VILLA: ResumenVilla = {
  nombreOficial: 'Santa María del Campo',
  comunidadAutonoma: 'Castilla y León',
  provincia: 'Burgos',
  comarca: 'Arlanza',
  ambitoHistorico: 'Campo de Muñó (antigua Merindad de Candemuñó)',
  partidoJudicial: 'Lerma',
  distanciaBurgosKm: 36,
  pedania: {
    nombre: 'Escuderos',
    distanciaKm: 5.36,
    distanciaBurgosKm: 42,
    nota: 'Histórico lugar a orillas del río Arlanza, a 5,36 km al sur-suroeste del casco urbano; alberga la Ermita de Nuestra Señora de los Escuderos (antiguo conjunto conventual de 1491–1520).',
  },
  codigoIne: '09350',
  wikidataMunicipio: 'Q1641301',
  wikidataLocalidad: 'Q24010363',
  osmRelationId: 343388,
  osmNodeId: 278515365,
  superficieKm2: 60.32,
  altitudIgnMdt5M: 829,
  altitudDemIglesiaM: 827.0,
  altitudMediaMunicipalM: 815,
  rangoRelieveEntornoM: {
    minM: 797.0,
    maxM: 847.0,
    mediaM: 819.3,
    amplitudM: 50.0,
  },
  coordenadasIglesia: {
    lat: 42.131652,
    lon: -3.975466,
  },
  coordenadasPlazaMayor: {
    lat: 42.131965,
    lon: -3.975456,
  },
  poblacionIne2026: {
    total: 489,
    hombres: 270,
    mujeres: 219,
    porcentajeHombres: 55.2,
    porcentajeMujeres: 44.8,
    fechaReferencia: '1 de enero de 2026',
    fuente: 'INE — Padrón municipal continuo (Tabla 2862)',
  },
  denominacionOrigen: {
    nombre: 'Denominación de Origen «Arlanza»',
    variedadPrincipal: 'Tempranillo (Tinta del País)',
    normativaAutonomica: 'Orden AYG/781/2007, de 24 de abril (BOCyL n.º 83, 27-IV-2007)',
    normativaEstatal: 'Orden APA/4099/2007, de 21 de diciembre (BOE n.º 21, 24-I-2008, BOE-A-2008-1323)',
  },
  proteccionesBic: [
    {
      bien: 'Iglesia de Nuestra Señora de la Asunción («La Buena Moza»)',
      decreto: 'Decreto de 3 de junio de 1931 (Monumento Histórico-Artístico / BIC)',
      referenciaOficial: 'Gaceta de Madrid n.º 155, 4 de junio de 1931, págs. 1181–1185',
      codigoBic: 'RI-51-0000455',
      fichaJcyl: '3319',
    },
    {
      bien: 'Muralla medieval y sus tres arcos conservados (Fuente, Costana y Vega)',
      decreto: 'Decreto de 22 de abril de 1949 (protección genérica de castillos y recintos fortificados / BIC por Ley 16/1985)',
      referenciaOficial: 'BOE n.º 125, 5 de mayo de 1949 (BOE-A-1949-4615)',
    },
  ],
  lemaHistorico: 'Cabeza de las Behetrías de Castilla',
  descripcionBreve:
    'Villa castellana del Campo de Muñó (Burgos), nacida en la repoblación altomedieval, cabeza fiscal de su entorno en el Libro Becerro de las Behetrías (1352), Corte itinerante de Juana I y Fernando el Católico en 1507 y sede de la iglesia de la Asunción («La Buena Moza») con torre de Diego de Siloé y tablas de Pedro Berruguete.',
};

export const CAPITULOS_HISTORIA: readonly CapituloHistoria[] = [
  {
    id: 'territorio-origen-fundacion',
    numero: 1,
    epoca: 'alta-edad-media',
    titulo: 'Territorio, origen y la cuestión fundacional',
    subtitulo: 'De la repoblación anónima en el alfoz de Muñó a la revisión crítica del Becerro Galicano',
    periodo: 'Edad del Hierro · Siglos IX–XIII',
    resumen:
      'Asentada sobre un promontorio suave a 827–829 metros entre los ríos Arlanzón y Arlanza, la villa carece de fundador nominal y de carta puebla. Surgió en la repoblación altomedieval del alfoz de Muñó, rodeada de antiguos núcleos hoy despoblados.',
    secciones: [
      {
        subtitulo: 'Emplazamiento geográfico y topografía histórica',
        parrafos: [
          'La villa de Santa María del Campo se asienta en la llanura cerealista de la comarca burgalesa del Arlanza —en el ámbito histórico del Campo de Muñó—, a 36 kilómetros al suroeste de Burgos y dentro del partido judicial de Lerma. Su término municipal abarca 60,32 km² e integra el histórico lugar de Escuderos, situado a 5,36 kilómetros al sur-suroeste del casco urbano.',
          'Lejos de ocupar una llanura plana, la altimetría verificada mediante IGN MDT5 y Copernicus DEM GLO-90 revela la implantación castellana clásica sobre una loma: el centro histórico coronado por la Iglesia de la Asunción y la Plaza Mayor alcanza los 827–829 metros, mientras el entorno inmediato oscila entre los 847 m del noroeste y los 797 m de la vega meridional. Este desnivel de 50 metros explica el descenso radial de las calles hacia las tres puertas medievales (811–819 m) y los barrios de bodegas tradicionales excavadas en ladera.',
          'El río Arlanza no atraviesa el casco urbano —que cuenta en su borde suroeste con un arroyo menor alimentado desde Fuentemingo y fuentes como la Arquilla o los Tres Pilones—, sino que discurre por el sector meridional del término municipal, donde se ubican los pasos históricos de Escuderos y Torremoronta.',
        ],
      },
      {
        subtitulo: 'Poblamiento antiguo y ausencia documentada de fundador nominal',
        parrafos: [
          'Los indicios arqueológicos recogidos por la Diputación de Burgos sitúan la presencia humana en el entorno desde la Primera Edad del Hierro (hace unos 2.700 años), enlazando con el periodo romano y la Alta Edad Media en torno a centros defensivos de altura como el castillo de Muñó.',
          'No existe ningún fundador nominal documentado ni se conserva carta puebla o diploma fundacional de Santa María del Campo. Conforme a la hipótesis historiográfica de Gonzalo Martínez Díez e Ignacio Álvarez Borge, la localidad nació de forma gradual y anónima durante la repoblación castellana altomedieval (siglos IX–XI) dentro del alfoz de Muñó, con una vocación primordialmente agropecuaria.',
          'Aunque la tradición local atribuye la consolidación de la villa a la concentración de vecinos procedentes de aldeas vecinas sin que ningún diploma pruebe un sinecismo formal, varios antiguos enclaves del término sí tienen respaldo documental: Bustillo (donado el 28 de abril de 1076 en el Cartulario de San Pedro de Arlanza y cedido al Cabildo de Burgos en 1419), Madrigal, Torremoronta (cuyas parroquias de Santa María y Santiago se agregaron en el siglo XVI y cuya espadaña figura hoy en la Lista Roja de Hispania Nostra), Escuderos y Negrillos.',
        ],
      },
      {
        subtitulo: 'Revisión crítica del Becerro Galicano (1078 y 1086) y primeras evidencias verificadas',
        parrafos: [
          'El cotejo directo de la edición electrónica del Becerro Galicano de San Millán de la Cogolla (UPV/EHU) invalida dar por probada la atribución tradicional de los documentos 466 y 469 (30 de abril de 1078) y 427 (1086) a la villa del Arlanza: los topónimos acompañantes sitúan aquel «Campo» en La Bureba y el corredor de Pancorbo y Oña, mientras que las búsquedas de Santa María del Campo, Candemuñó, Mahamud o Escuderos devuelven cero resultados.',
          'Depurada esa confusión, la primera evidencia material conservada corresponde a los tramos protogóticos del cuerpo occidental de la Iglesia de Nuestra Señora de la Asunción (siglo XIII), y la primera mención documental extensa e inequívoca verificada en fuente primaria digitalizada es el Libro Becerro de las Behetrías de 1352.',
        ],
        destacado:
          'La identificación del topónimo «Campo» de 1078 y 1086 en el Becerro Galicano con Santa María del Campo (Burgos) debe calificarse como hipótesis toponímica tradicional cuestionada, no como hecho documental verificado.',
      },
    ],
    hechosClave: [
      'Emplazamiento sobre loma a 827–829 m (desnivel de 50 m en el entorno inmediato).',
      'Repoblación altomedieval anónima (ss. IX–XI) en el alfoz de Muñó, sin fundador nominal ni carta puebla.',
      'Donación de Bustillo «junto al río Arlanza» el 28 de abril de 1076 (Cartulario de San Pedro de Arlanza).',
      'Primera evidencia material conservada en el templo parroquial datada en el siglo XIII.',
    ],
    notaCritica:
      'Queda declarada como laguna documental la localización del primer diploma inequívoco de los siglos XII–XIII con la grafía completa «Sancta Maria de Campo», pendiente de compulsa en colecciones catedralicias impresas (como el Libro de Préstamos del Obispado de Burgos, c. 1250).',
    fuentes: [
      'Cartulario de San Pedro de Arlanza (ed. Luciano Serrano, 1925, docs. LX y LXXX)',
      'Edición electrónica del Becerro Galicano de San Millán de la Cogolla (UPV/EHU)',
      'Gonzalo Martínez Díez (1987) e Ignacio Álvarez Borge',
      'Catálogo de Bienes Protegidos de la Junta de Castilla y León (ficha 3319)',
      'IGN MDT5, OpenStreetMap y Copernicus DEM GLO-90',
    ],
  },
  {
    id: 'behetria-baja-edad-media',
    numero: 2,
    epoca: 'baja-edad-media',
    titulo: 'La Villa en la Edad Media: Behetría y «Cabeza de las Behetrías»',
    subtitulo: 'Pujanza fiscal en 1352, privilegio de Juan II, muralla bajomedieval y Junta de la Santa Hermandad',
    periodo: '1352–1499',
    resumen:
      'En 1352 Santa María del Campo encabezaba la recaudación fiscal de la Merindad de Candemuñó. Su estatuto de behetría libre, protegido por el privilegio general de Juan II (1454), y su recinto amurallado la convirtieron en sede de la Junta General de la Santa Hermandad en 1495.',
    secciones: [
      {
        subtitulo: 'El Libro Becerro de las Behetrías (1352)',
        parrafos: [
          'La pesquisa ordenada por Pedro I de Castilla tras las Cortes de Valladolid de 1351 (Archivo de la Real Chancillería de Valladolid, fol. 186) presenta a «Santa maria del canpo», dentro de la Merindad de Candemuñó, como behetría de linaje con derecho a elegir señor entre catorce titulares o grupos de diviseros pertenecientes a las grandes casas castellanas (Lara, Haro, Trastámara, Manrique, Aza, Baeza, Rocafull, Guevara, Sandoval, Villalobos y Velasco).',
          'En 1352 el lugar estaba por don Martín Gil, hijo de don Juan Alfonso de Alburquerque. El concejo tributaba 502 maravedís anuales de martiniega al rey (incluidos derechos), 40 cargas de pan anuales de infurción al señor —30 de cebada y 10 de trigo— satisfechas colectivamente por todo el concejo, y 6 maravedís anuales por San Juan a cada divisero. El cotejo con las localidades vecinas de Candemuñó demuestra que ocupaba la primera posición fiscal de su entorno inmediato.',
        ],
      },
      {
        subtitulo: '«Cabeza de las Behetrías de Castilla» y el privilegio de Juan II (1454)',
        parrafos: [
          'Durante el siglo XV la villa fue reconocida como «Cabeza de las Behetrías de Castilla», actuando como centro rector y sede de reuniones de procuradores para coordinar repartimientos fiscales y defender sus exenciones frente a la ofensiva señorializadora de la alta nobleza, un protagonismo compartido con núcleos palentinos como Becerril de Campos.',
          'El 22 de abril de 1454, Juan II de Castilla expidió en Valladolid un privilegio general para todas las behetrías castellanas que prohibía a caballeros, escuderos e hidalgos residir o poseer heredades en ellas bajo pena de confiscación en favor de los concejos. Conviene matizar que no fue una concesión exclusiva para Santa María del Campo ni se ha localizado en abierto un fuero propio o diploma singular que otorgue el título en fecha puntual.',
        ],
      },
      {
        subtitulo: 'Muralla, puertas bajomedievales y Junta General de la Santa Hermandad (1495)',
        parrafos: [
          'En los siglos XIV y XV el caserío rectangular se protegió con una cerca de mampostería y tapial con puertas de sillería de finalidad principalmente fiscal, administrativa, sanitaria y ganadera. Subsisten tres arcos: el Arco de la Vega o Puerta de Negrillos (al suroeste, el mayor, donde la tradición sitúa el archivo de las Behetrías), el Arco de la Costana (al oeste) y el Arco de la Fuente (al noreste, antiguo control hacia Burgos y cárcel de la villa).',
          'El 24 de junio de 1495, bajo los Reyes Católicos, Santa María del Campo acogió una Junta General de la Santa Hermandad que impulsó el sistema de encabezamiento de alcabalas y tercias y aprobó un repartimiento militar de un peón armado por cada doce vecinos (suspendido el 29 de junio de 1498 ante la oposición concejil). En esos mismos años (1491–1520) se erigió el conjunto conventual de Escuderos bajo patronazgo de los Almirantes de Castilla.',
        ],
      },
    ],
    hechosClave: [
      '502 maravedís de martiniega y 40 cargas de pan colectivas en el Libro Becerro de las Behetrías (1352).',
      '14 titulares o grupos de diviseros y señorío efectivo de don Martín Gil de Alburquerque.',
      'Privilegio general de Juan II de 22 de abril de 1454 protegiendo a las behetrías frente a la nobleza.',
      'Junta General de la Santa Hermandad convocada el 24 de junio de 1495.',
    ],
    notaCritica:
      'No consta en fuentes abiertas la fecha documental exacta de edificación de la muralla, un fuero municipal propio ni el diploma regio literal de «Cabeza de las Behetrías».',
    fuentes: [
      'Libro Becerro de las Behetrías (1352, ARChV fol. 186; ed. Fabián Hernández, 1866)',
      'Carlos Estepa Díez (2003), Gonzalo Martínez Díez (1981) e Ignacio Álvarez Borge',
      'Primitivo Arroyo Gonzalo (1954)',
      'Estudios académicos sobre la Junta de la Santa Hermandad de 1495 (Dialnet, US, UCM, UNED)',
    ],
  },
  {
    id: 'corte-itinerante-1507',
    numero: 3,
    epoca: 'siglo-xvi',
    titulo: '1507: La Corte itinerante de Juana I, Fernando el Católico y Cisneros',
    subtitulo: 'Un mes como capital política de la Corona de Castilla en el corazón del Campo de Muñó',
    periodo: 'Septiembre–octubre de 1507',
    resumen:
      'Tras el reencuentro de Tórtoles de Esgueva, la reina Juana I —con el féretro de Felipe el Hermoso y la infanta Catalina—, Fernando el Católico y el cardenal Cisneros instalaron la Corte en Santa María del Campo durante más de un mes.',
    secciones: [
      {
        subtitulo: 'El itinerario fúnebre desde Burgos hasta el Campo de Muñó',
        parrafos: [
          'Muerto Felipe I el Hermoso en Burgos el 25 de septiembre de 1506, Juana I abandonó la ciudad en diciembre con el féretro real rumbo a Granada. En Torquemada dio a luz a la infanta Catalina de Austria el 14 de enero de 1507; la peste la llevó el 19 de abril a Hornillos de Cerrato, donde aguardó el regreso de Fernando el Católico desde Nápoles.',
          'Padre e hija se reencontraron en Tórtoles de Esgueva entre la noche del sábado 28 de agosto (Jerónimo Zurita) y las entrevistas del domingo 29 (Pedro Mártir de Anglería). Tras siete días en Tórtoles, aldea demasiado pequeña para alojar ambos séquitos, la Corte y el cortejo fúnebre se trasladaron juntos a Santa María del Campo.',
        ],
      },
      {
        subtitulo: 'Cronología verificada de la estancia regia en Santa María del Campo',
        parrafos: [
          'Hacia el 4–5 de septiembre de 1507 llegaron ambos monarcas; el 5 de septiembre Pedro Mártir de Anglería ya fechaba en la villa su célebre carta al conde de Tendilla. El 15 de septiembre, Fernando el Católico escuchó a los procuradores de Córdoba, Granada y Toledo y la denuncia de Gonzalo de Ayora contra los abusos del inquisidor Diego Rodríguez Lucero.',
          'El 20 de septiembre Cisneros suscribió ya correspondencia oficial desde la villa como cardenal, y el 23 de septiembre recibió la imposición solemne del capelo cardenalicio en la iglesia de la vecina Mahamud para respetar el estricto luto de doña Juana en Santa María del Campo. Dos días después, el 25 de septiembre de 1507, se celebraron en la villa el cabo de año y las solemnes honras fúnebres por Felipe I.',
          'Durante esas semanas se despacharon asuntos de Estado decisivos —recuperación del castillo de Burgos, revocación de mercedes y despedida oficial del embajador imperial Andrea del Burgo— antes de que la Corte partiese en la primera mitad de octubre hacia Arcos de la Llana (donde Fernando ya despachaba el 23 de octubre).',
        ],
      },
      {
        subtitulo: 'La Casa del Cordón: tradición local frente a evidencia documental',
        parrafos: [
          'En el casco urbano subsiste la Casa del Cordón, casona del siglo XVI perteneciente al matrimonio hidalgo de don Francisco de Barahona y doña María de Herrera, señores de Torremoronta, distinta del Palacio de los Condestables de Burgos.',
          'La tradición local —recogida también en reseñas municipales— vincula esta casa al alojamiento de Juana I o al de Fernando el Católico y Cisneros. Sin embargo, ni Zurita ni Anglería identifican la vivienda concreta de 1507 y no existe documento primario en acceso abierto que acredite su uso como posada regia, por lo que debe presentarse con rigor como tradición histórico-local no probada documentalmente.',
        ],
        destacado:
          'Ni Jerónimo Zurita ni Pedro Mártir de Anglería identifican el inmueble concreto que sirvió de aposento regio en 1507; la adscripción a la Casa del Cordón es una tradición local arraigada pendiente de verificación en cuentas de la Casa Real (AGS).',
      },
    ],
    hechosClave: [
      'Llegada hacia el 4–5 de septiembre de 1507; carta de Pedro Mártir de Anglería fechada el 5 de septiembre.',
      '15 de septiembre: audiencia de Fernando el Católico y denuncia de Gonzalo de Ayora contra el inquisidor Lucero.',
      '23 de septiembre: imposición del capelo cardenalicio a Cisneros en la vecina Mahamud por el luto regio.',
      '25 de septiembre de 1507: celebración en Santa María del Campo del cabo de año y honras de Felipe I.',
    ],
    notaCritica:
      'Falta verificar en el Archivo General de Simancas (Cuentas de la Casa Real y aposentamiento de 1507) qué casas concretas de la villa albergaron a la reina, al rey católico y al cardenal Cisneros.',
    fuentes: [
      'Jerónimo Zurita (1580), Historia del Rey Don Fernando el Católico, Libros VII y VIII (IFC-CSIC)',
      'Pedro Mártir de Anglería, Opus Epistolarum (epístola del 5-IX-1507)',
      'Real Academia de Bellas Artes y Ciencias Históricas de Toledo',
      'Estudios académicos sobre la denuncia contra Lucero (15-IX-1507)',
    ],
  },
  {
    id: 'siglo-de-oro-patrimonio',
    numero: 4,
    epoca: 'siglo-xvi',
    titulo: 'Siglo de Oro artístico: «La Buena Moza» y el patrimonio de la villa',
    subtitulo: 'Diego de Siloé, Juan de Salas, Pedro Berruguete, tapices de Bruselas y platería del Quinientos',
    periodo: 'Siglos XIII–XVIII (esplendor en el XVI)',
    resumen:
      'La prosperidad de los siglos XV y XVI financió la gran fábrica de la Iglesia de Nuestra Señora de la Asunción («La Buena Moza»), cuya torre plateresca trazó Diego de Siloé en 1527 y cuyo interior atesora tablas de Pedro Berruguete, tapices flamencos y orfebrería de Francisco de Soria.',
    secciones: [
      {
        subtitulo: 'Seis siglos constructivos en la Iglesia de la Asunción',
        parrafos: [
          'Aunque a menudo se la denomina popularmente «colegiata» por la entidad de su antiguo cabildo parroquial, su estatuto canónico histórico ha sido el de iglesia parroquial (sin relación alguna con la Colegiata de A Coruña). Su cuerpo occidental de tres naves data de los siglos XIII–XIV; en el siglo XV se levantó el claustro gótico y, hacia 1491, la gran cabecera tardogótica con bóvedas estrelladas y la portada norte flamígera vinculada al círculo de Simón de Colonia.',
          'Ante los pies del templo se alza su obra cumbre: la torre renacentista-plateresca concebida como arco triunfal porticado. Tras rescindir un contrato con Fernando Aguado, el 2 de diciembre de 1527 Diego de Siloé firmó en Burgos el contrato de traza y obra (ratificado en la villa el 17 de diciembre), defendió sus derechos frente al pleito de Felipe Bigarny y, al marchar a Granada en 1528, confió la ejecución de los cuerpos superiores a su discípulo Juan de Salas (sentencia episcopal de 7 de febrero de 1533 y acuerdo de 11 de marzo de 1534). Tras los daños del terremoto de Lisboa de 1755, Domingo de Ondategui trazó y reconstruyó la actual linterna ochavada en 1759.',
        ],
      },
      {
        subtitulo: 'Tesoro interior: Berruguete, tapices de Bruselas, retablo barroco y platería',
        parrafos: [
          'El retablo del trascoro conserva dos tablas capitales atribuidas unánimemente a la etapa castellana de Pedro Berruguete (h. 1483–1485) —El Bautismo de Cristo y La Degollación de San Juan Bautista—, acompañadas de otras pinturas vinculadas a Juan Sánchez. Completan el interior la sillería coral tardogótica (trasladada a la nave central en 1757), el púlpito gótico-mudéjar en yesería, el sepulcro renacentista de Francisco de Barahona y María de Herrera (h. 1513–1515, círculo de Felipe Bigarny) y el retablo mayor barroco de 19 metros iniciado hacia 1717 por José Valdán sobre dictámenes de fray Pedro Martínez y culminado por Joaquín de Villandiego.',
          'La parroquia custodia además dos tapices renacentistas tejidos en Bruselas (siglo XVI) de la serie de la Historia de Escipión el Africano, piezas sobresalientes de platería como la custodia y la cruz procesional vinculadas por Aurelio Barrón García al maestro Francisco de Soria (h. 1530–1550), una cajonería renacentista de nogal atribuida localmente al taller de Simón de Bueras y la imagen de Nuestra Señora de los Escuderos.',
        ],
      },
      {
        subtitulo: 'Ermitas, caserío blasonado y bodegas subterráneas',
        parrafos: [
          'Fuera del núcleo, a orillas del Arlanza, la Ermita de Nuestra Señora de los Escuderos conserva la iglesia y dos capillas del convento fundado entre 1491 y 1520 por los Almirantes de Castilla. En el casco urbano perduran las ermitas de la Vera Cruz y San Miguel, casonas como la Casa del Cordón, la Casa del Inquisidor, la Casa del Beneficiado Aguado y la Antigua Tercia, junto a los barrios de bodegas tradicionales de Marichica, la Fuente y Hoyos. A diferencia de villas vecinas, Santa María del Campo no conserva rollo jurisdiccional ni picota.',
        ],
      },
    ],
    hechosClave: [
      'Contrato con Diego de Siloé para la torre plateresca (2 y 17 de diciembre de 1527); continuación por Juan de Salas (1528–1534).',
      'Tablas de Pedro Berruguete (h. 1483–1485) y dos tapices de Bruselas de la serie de Escipión el Africano (s. XVI).',
      'Orfebrería vinculada a Francisco de Soria y retablo mayor barroco de José Valdán y Joaquín de Villandiego (desde 1717).',
      'Reconstrucción de la linterna de la torre por Domingo de Ondategui en 1759 tras el terremoto de Lisboa (1755).',
    ],
    notaCritica:
      'No se conservan en fuentes abiertas los contratos notariales de las tablas de Berruguete, la sillería coral, el púlpito mudéjar ni los títulos exactos y marcas de taller de los dos tapices de Bruselas.',
    fuentes: [
      'Vicente Lampérez y Romea (1920) y Luciano Huidobro y Serna (1923)',
      'Miguel Ángel Zalama Rodríguez (BSAA, 1990)',
      'Pilar Silva Maroto, René-Jesús Payo Hernanz y Aurelio Barrón García',
      'Catálogo de Bienes Protegidos de la Junta de Castilla y León (ficha 3319)',
    ],
  },
  {
    id: 'edad-moderna-lerma-catastro',
    numero: 5,
    epoca: 'edad-moderna',
    titulo: 'Edad Moderna: señorío efímero del Duque de Lerma, censos y Catastro de Ensenada',
    subtitulo: 'Pujanza vecinal en los censos, rechazo antiseñorial en 1608 y transparencia sobre el Catastro de 1752',
    periodo: '1528–1799',
    resumen:
      'Con más de medio millar de vecinos entre los siglos XVI y XVII, la villa resistió la venta señorial de Felipe III al duque de Lerma en 1607–1608 picando sus escudos en las puertas. La documentación de 1752 permanece pendiente de consulta directa en PARES y el AHPBu.',
    secciones: [
      {
        subtitulo: 'Demografía preestadística de los siglos XVI y XVII',
        parrafos: [
          'Los recuentos fiscales y eclesiásticos de la Edad Moderna muestran una población muy relevante para la meseta burgalesa: 496 vecinos pecheros en el Censo de Pecheros de 1528 (excluyendo clero e hidalgos), 500 vecinos y una pila bautismal en el Censo de los Obispos de 1587 (ed. Tomás González, 1829), alrededor de 430 vecinos en el Censo de los Millones de 1591 y 585 vecinos y medio en la averiguación realizada para la venta al duque de Lerma en 1607–1608.',
        ],
      },
      {
        subtitulo: 'La venta de Felipe III y el rechazo vecinal al Duque de Lerma (1607–1608)',
        parrafos: [
          'En 1607, Felipe III vendió a su valido Francisco Gómez de Sandoval y Rojas, I duque de Lerma, un lote de once villas de behetría que incluía Torquemada, Santa María del Campo, Mahamud y Presencio. Las averiguaciones dirigidas por Martín Ruiz de Chávarri a comienzos de 1608 cifraron la localidad en 585,5 vecinos, la segunda más populosa del lote tras Torquemada.',
          'En marzo de 1608, el duque acudió personalmente a tomar posesión jurisdiccional y ordenó labrar sus armas en los tres arcos de la muralla. El concejo y el vecindario, apegados a su tradición de behetría, respondieron con abierta resistencia antiseñorial y picaron los escudos ducales, huella todavía perceptible en el Arco de la Costana. Tras la muerte del duque en 1625, las obras secundarias discrepan sobre si la villa regresó al realengo o permaneció vinculada al mayorazgo de Lerma y a la Casa de Medinaceli.',
        ],
      },
      {
        subtitulo: 'Transparencia sobre el Catastro de Ensenada (c. 1752) y Floridablanca (1787)',
        parrafos: [
          'Las Respuestas Generales del Catastro del Marqués de la Ensenada se custodian en el Archivo General de Simancas (accesibles interactivamente en PARES) y sus libros provinciales en el Archivo Histórico Provincial de Burgos. Al permanecer bloqueado el acceso automatizado a PARES y no existir transcripción académica fiable publicada en abierto para la villa burgalesa, se declara expresamente como laguna documental todo su contenido interno de c. 1752.',
          'En consecuencia, no se consignan cifras sin verificar sobre oficios, molinos, rentas o jurisdicción de 1752, y se descarta expresamente el error de trasladar a 1752 la cifra de 585,5 vecinos, que corresponde a la pesquisa de 1607–1608. Igual cautela rige para la cifra exacta del Censo de Floridablanca (1787).',
        ],
        destacado:
          'Se descarta atribuir al Catastro de Ensenada (c. 1752) la cifra de 585,5 vecinos, que pertenece en realidad a la averiguación de venta al duque de Lerma (1607–1608).',
      },
    ],
    hechosClave: [
      '496 vecinos pecheros (1528), 500 vecinos (1587) y 585,5 vecinos en la pesquisa de 1607–1608.',
      'Toma de posesión del I duque de Lerma en marzo de 1608 y picado vecinal de sus escudos en las puertas.',
      'Laguna documental explícita sobre el contenido interno del Catastro de Ensenada (c. 1752) y el estatus tras 1625.',
    ],
    notaCritica:
      'También carecen de respaldo en fuentes primarias verificadas en abierto supuestos episodios divulgativos como una visita de los Reyes Católicos en 1501, una venta jurisdiccional en 1584 o combates comuneros en 1520–1521.',
    fuentes: [
      'Censo de Pecheros (1528, fondo histórico INE) y Tomás González (1829, Censo de 1587)',
      'Estudios sobre la venta al duque de Lerma basados en el AGS (Dialnet)',
      'PARES — Catastro de Ensenada (AGS) y Archivo Histórico Provincial de Burgos',
    ],
  },
  {
    id: 'siglos-xix-xxi-contemporanea',
    numero: 6,
    epoca: 'contemporanea',
    titulo: 'Siglos XIX al XXI: Guerra de la Independencia, Madoz y evolución contemporánea',
    subtitulo: 'El Cura Merino, la radiografía de 1846, el éxodo rural, la D.O. Arlanza y la protección BIC',
    periodo: '1808–2026',
    resumen:
      'Escenario de operaciones del Cura Merino en 1809 y 1811 y retratada en 1846 por Pascual Madoz, la villa alcanzó su techo censal en 1930–1940 antes del éxodo rural. Hoy combina la protección BIC de 1931 y 1949 con la viticultura de la D.O. Arlanza y 489 habitantes en 2026.',
    secciones: [
      {
        subtitulo: 'La Guerra de la Independencia (1808–1814)',
        parrafos: [
          'Situada en el eje estratégico entre Burgos, Valladolid y el Arlanza, Santa María del Campo fue escenario acreditado de las operaciones de la guerrilla del coronel Jerónimo Merino («el Cura Merino»). Las Tablas Martinien (Archives Nationales de France, dossier LH/342/88) registran el combate librado en la villa el 10 de octubre de 1809 contra el 118.º Regimiento de Infantería de Línea francés, donde resultó herido de dos disparos el capitán François Bouvier.',
          'Dos años después, la Gazeta de la Regencia de España e Indias (n.º 155, 28 de noviembre de 1811) publicó un parte militar encabezado literalmente en «Santa María del Campo y setiembre 25 de 1811», en el que Merino comunicaba a la Junta Provincial de Burgos sus acciones sobre Palenzuela, Quintana de la Puente y Villodrigo.',
        ],
      },
      {
        subtitulo: 'El retrato de Pascual Madoz (1846) y la evolución demográfica INE (1842–2026)',
        parrafos: [
          'El facsímil original del Tomo V del Diccionario de Pascual Madoz (1846, págs. 367–368) describe una villa de 300 casas, 250 vecinos y 991 almas —corrigiendo erratas secundarias de 901—, dotada de una cátedra de latinidad (80–100 escolares), escuelas de niños y niñas, un hospital con más de 2.000 reales de renta anual, 4 obras pías, 10 beneficiados parroquiales, 2 molinos harineros y monte de robles en Carnos.',
          'Las series del INE muestran estabilidad entre 1.150 y 1.454 habitantes de 1857 a 1960 (con máximos de 1.363 habitantes de hecho en 1930 y 1.454 de derecho en 1940), seguida de una caída del 37,8 % entre 1960 y 1981 por el éxodo rural, hasta situarse en 489 habitantes a 1 de enero de 2026 (270 hombres y 219 mujeres).',
        ],
      },
      {
        subtitulo: 'Transformación agraria, D.O. Arlanza y protección BIC (1931 y 1949)',
        parrafos: [
          'La mecanización cerealista de la segunda mitad del siglo XX —simbolizada en el Silo de nueve plantas— convivió con el retroceso del viñedo tradicional, compensado en el siglo XXI por la inclusión oficial de Santa María del Campo y Escuderos en la Denominación de Origen «Arlanza» (2007–2008).',
          'En materia patrimonial, el Decreto de 3 de junio de 1931 declaró Monumento Histórico-Artístico (BIC RI-51-0000455) la Iglesia de Nuestra Señora de la Asunción, y el Decreto de 22 de abril de 1949 protegió genéricamente la muralla medieval y sus tres arcos. No consta declaración de Conjunto Histórico en el BOE para el casco urbano.',
        ],
      },
    ],
    hechosClave: [
      'Combate del 10 de octubre de 1809 (Tablas Martinien) y parte militar de Merino fechado el 25 de septiembre de 1811 (Gazeta).',
      'Retrato de Pascual Madoz (1846): 300 casas, 250 vecinos, 991 almas, cátedra de latinidad y hospital con >2.000 reales de renta.',
      'Declaración BIC de la Iglesia de la Asunción (3 de junio de 1931) y protección de la muralla (22 de abril de 1949).',
      'Máximo censal de derecho en 1940 (1.454 hab.); inclusión en la D.O. Arlanza (2007–2008); 489 hab. en el Padrón INE 2026.',
    ],
    notaCritica:
      'En las Guerras Carlistas del siglo XIX no constan hechos de armas verificados dentro del casco urbano burgalés (las acciones de 1874 de la facción de José Valiente corresponden a Santa María del Campo Rus, en Cuenca).',
    fuentes: [
      'Tablas Martinien (Archives Nationales de France, LH/342/88) y Gazeta de la Regencia (28-XI-1811)',
      'Pascual Madoz (1846), Diccionario geográfico-estadístico-histórico, Tomo V, págs. 367–368',
      'INE — Censos históricos (1842–2021) y Padrón municipal Tabla 2862 (2021–2026)',
      'Gaceta de Madrid (1931) y BOE (1949 y 2008)',
    ],
  },
] as const;

export const CRONOLOGIA: readonly HitoCronologico[] = [
  {
    id: 'repoblacion-ix-xi',
    anioOrden: 950,
    fechaMostrar: 'ss. IX–XI',
    titulo: 'Repoblación altomedieval en el alfoz de Muñó',
    descripcion:
      'Nacimiento gradual y anónimo de la villa dentro del alfoz de Muñó durante la repoblación castellana del interfluvio Arlanzón–Arlanza. No existe fundador nominal ni carta puebla conservada.',
    epoca: 'alta-edad-media',
    tipoEvidencia: 'hipotesis-academica',
    fuente: 'Gonzalo Martínez Díez (1987); Ignacio Álvarez Borge',
  },
  {
    id: 'bustillo-1076',
    anioOrden: 1076,
    fechaMostrar: '28 abr. 1076',
    titulo: 'Donación del monasterio de Bustillo junto al Arlanza',
    descripcion:
      'Gonzalo González dona su monasterio en la antigua villa de Bustillo —en término de Santa María del Campo y lindante con Escuderos—; primer hito diplomático verificado en el entorno inmediato del término municipal.',
    epoca: 'alta-edad-media',
    tipoEvidencia: 'verificado',
    fuente: 'Cartulario de San Pedro de Arlanza (ed. Luciano Serrano, 1925, doc. LXXX)',
  },
  {
    id: 'iglesia-siglo-xiii',
    anioOrden: 1250,
    fechaMostrar: 'Siglo XIII',
    titulo: 'Tramos protogóticos de la Iglesia de la Asunción',
    descripcion:
      'Primera evidencia material conservada en la villa: el cuerpo occidental de tres naves de la Iglesia de Nuestra Señora de la Asunción acredita una comunidad consolidada al menos desde el siglo XIII.',
    epoca: 'alta-edad-media',
    tipoEvidencia: 'verificado',
    fuente: 'Junta de Castilla y León (ficha 3319); Vicente Lampérez (1920)',
    monumentoRelacionadoId: 'iglesia-asuncion',
  },
  {
    id: 'becerro-behetrias-1352',
    anioOrden: 1352,
    fechaMostrar: '1352',
    titulo: 'Liderazgo fiscal en el Libro Becerro de las Behetrías',
    descripcion:
      'Primera mención extensa e inequívoca verificada en fuente primaria digitalizada. «Santa maria del canpo» (Merindad de Candemuñó) es behetría con 14 diviseros, encabezando la contribución de su entorno: 502 maravedís al rey y 40 cargas de pan colectivas al señor don Martín Gil.',
    epoca: 'baja-edad-media',
    tipoEvidencia: 'verificado',
    fuente: 'Libro Becerro de las Behetrías (ARChV, fol. 186; ed. Fabián Hernández, 1866)',
    destacado: true,
  },
  {
    id: 'muralla-bajomedieval',
    anioOrden: 1400,
    fechaMostrar: 'ss. XIV–XV',
    titulo: 'Cerca amurallada y puertas de la villa',
    descripcion:
      'Construcción de la cerca de mampostería y tapial con puertas reforzadas en sillería (Arcos de la Vega, la Costana y la Fuente) de función fiscal, sanitaria y ganadera. Fecha documental exacta de obra no conservada en abierto.',
    epoca: 'baja-edad-media',
    tipoEvidencia: 'verificado',
    fuente: 'Ayuntamiento de Santa María del Campo; Decreto 22-IV-1949',
    monumentoRelacionadoId: 'arco-vega',
  },
  {
    id: 'privilegio-juan-ii-1454',
    anioOrden: 1454,
    fechaMostrar: '22 abr. 1454',
    titulo: 'Privilegio general de Juan II a las behetrías',
    descripcion:
      'Expedido en Valladolid para el conjunto de las behetrías castellanas, prohíbe a caballeros e hidalgos residir o poseer heredades en ellas. Blindaje clave para la autonomía concejil de la «Cabeza de las Behetrías».',
    epoca: 'baja-edad-media',
    tipoEvidencia: 'verificado',
    fuente: 'Carlos Estepa Díez (2003); Primitivo Arroyo Gonzalo (1954)',
    destacado: true,
  },
  {
    id: 'berruguete-1484',
    anioOrden: 1484,
    fechaMostrar: 'h. 1483–1485',
    titulo: 'Tablas de San Juan Bautista atribuidas a Pedro Berruguete',
    descripcion:
      'Datación historiográfica unánime de las dos tablas del trascoro —El Bautismo de Cristo y La Degollación de San Juan Bautista—, obras capitales del retorno castellano de Pedro Berruguete desde Urbino.',
    epoca: 'baja-edad-media',
    tipoEvidencia: 'verificado',
    fuente: 'Pilar Silva Maroto (Museo Nacional del Prado / JCYL)',
    monumentoRelacionadoId: 'iglesia-asuncion',
  },
  {
    id: 'cabecera-escuderos-1491',
    anioOrden: 1491,
    fechaMostrar: 'h. 1491',
    titulo: 'Ampliación tardogótica de la cabecera y convento de Escuderos',
    descripcion:
      'Gran renovación oriental de la Iglesia de la Asunción con crucero elevado y bóvedas estrelladas. Entre 1491 y 1520 se levanta también el conjunto conventual de Escuderos bajo patronazgo de los Almirantes de Castilla.',
    epoca: 'baja-edad-media',
    tipoEvidencia: 'verificado',
    fuente: 'Junta de Castilla y León (ficha 3319); Ayuntamiento de Santa María del Campo',
    monumentoRelacionadoId: 'ermita-virgen-escuderos',
  },
  {
    id: 'junta-santa-hermandad-1495',
    anioOrden: 1495,
    fechaMostrar: '24 jun. 1495',
    titulo: 'Junta General de la Santa Hermandad en Santa María del Campo',
    descripcion:
      'Convocada bajo los Reyes Católicos, impulsa el encabezamiento de alcabalas y tercias y aprueba el repartimiento de un peón armado por cada doce vecinos (suspendido en junio de 1498).',
    epoca: 'baja-edad-media',
    tipoEvidencia: 'verificado',
    fuente: 'Estudios académicos sobre la Santa Hermandad (Dialnet, US, UCM, UNED)',
    destacado: true,
  },
  {
    id: 'corte-itinerante-1507',
    anioOrden: 1507,
    fechaMostrar: 'sep.–oct. 1507',
    titulo: 'Corte itinerante de Juana I, Fernando el Católico y Cisneros',
    descripcion:
      'Llegada desde Tórtoles hacia el 4–5 de septiembre (carta de Anglería el 5-IX). Audiencia contra el inquisidor Lucero el 15-IX (Gonzalo de Ayora), capelo de Cisneros en la vecina Mahamud el 23-IX y cabo de año de Felipe I en la villa el 25-IX. Partida hacia Arcos en la primera mitad de octubre.',
    epoca: 'siglo-xvi',
    tipoEvidencia: 'verificado',
    fuente: 'Jerónimo Zurita (1580, Lib. VIII, caps. VII–X); Pedro Mártir de Anglería',
    destacado: true,
    monumentoRelacionadoId: 'iglesia-asuncion',
  },
  {
    id: 'sepulcro-barahona-1514',
    anioOrden: 1514,
    fechaMostrar: 'h. 1513–1515',
    titulo: 'Sepulcro renacentista de Francisco de Barahona y María de Herrera',
    descripcion:
      'Realización del sepulcro de los señores de Torremoronta y propietarios de la Casa del Cordón local en el interior de la Iglesia de la Asunción, atribuido al círculo de Felipe Bigarny.',
    epoca: 'siglo-xvi',
    tipoEvidencia: 'verificado',
    fuente: 'Junta de Castilla y León (ficha 3319); historiografía artística burgalesa',
    monumentoRelacionadoId: 'iglesia-asuncion',
  },
  {
    id: 'contrato-siloe-1527',
    anioOrden: 1527,
    fechaMostrar: '2 y 17 dic. 1527',
    titulo: 'Contrato de Diego de Siloé para la torre de «La Buena Moza»',
    descripcion:
      'Tras rescindir un contrato previo con Fernando Aguado, Diego de Siloé contrata en Burgos (2-XII) y ratifica en la villa (17-XII) la traza y obra de la torre renacentista-plateresca, imponiéndose en pleito a Felipe Bigarny.',
    epoca: 'siglo-xvi',
    tipoEvidencia: 'verificado',
    fuente: 'Luciano Huidobro (1923); Miguel Ángel Zalama (BSAA, 1990)',
    destacado: true,
    monumentoRelacionadoId: 'torre-asuncion',
  },
  {
    id: 'censo-pecheros-1528',
    anioOrden: 1528,
    fechaMostrar: '1528',
    titulo: 'Censo de Pecheros de Carlos I: 496 vecinos pecheros',
    descripcion:
      'Primer recuento fiscal de la Edad Moderna verificado para la villa: registra 496 vecinos pecheros (sin computar clero ni hidalgos).',
    epoca: 'siglo-xvi',
    tipoEvidencia: 'verificado',
    fuente: 'Censo de Pecheros. Carlos I 1528 (fondo histórico INE)',
  },
  {
    id: 'juan-de-salas-1533-1534',
    anioOrden: 1533,
    fechaMostrar: '1533–1534',
    titulo: 'Juan de Salas culmina los cuerpos superiores de la torre',
    descripcion:
      'Tras la marcha de Siloé a Granada en 1528, su discípulo Juan de Salas dirige las obras. La sentencia episcopal de 7 de febrero de 1533 y el acuerdo de 11 de marzo de 1534 fijan la reforma y realce del tercer cuerpo ochavado.',
    epoca: 'siglo-xvi',
    tipoEvidencia: 'verificado',
    fuente: 'Luciano Huidobro (1923); Miguel Ángel Zalama (BSAA, 1990)',
    monumentoRelacionadoId: 'torre-asuncion',
  },
  {
    id: 'censo-obispos-1587',
    anioOrden: 1587,
    fechaMostrar: '1587',
    titulo: 'Censo de los Obispos: 500 vecinos',
    descripcion:
      'En el Arzobispado de Burgos (Arciprestazgo de Villahoz), la villa registra una pila bautismal y quinientos vecinos.',
    epoca: 'siglo-xvi',
    tipoEvidencia: 'verificado',
    fuente: 'Tomás González (1829), Censo de Población de la Corona de Castilla en el siglo XVI',
  },
  {
    id: 'duque-lerma-1607-1608',
    anioOrden: 1608,
    fechaMostrar: '1607–1608',
    titulo: 'Venta al I duque de Lerma y rechazo antiseñorial vecinal',
    descripcion:
      'Felipe III vende once villas de behetría al duque de Lerma; la pesquisa de Martín Ruiz de Chávarri contabiliza 585,5 vecinos. En marzo de 1608 el duque toma posesión y labra sus armas en las tres puertas, que los vecinos rechazan y pican.',
    epoca: 'edad-moderna',
    tipoEvidencia: 'verificado',
    fuente: 'Averiguación en AGS citada en Dialnet; Arco de la Costana',
    destacado: true,
    monumentoRelacionadoId: 'arco-costana',
  },
  {
    id: 'retablo-mayor-1717',
    anioOrden: 1717,
    fechaMostrar: 'h. 1717',
    titulo: 'Inicio del retablo mayor barroco de la Iglesia de la Asunción',
    descripcion:
      'El arquitecto José Valdán inicia el gran retablo mayor de 19 metros a partir de diseños de fray Pedro Martínez; lo culminará en su mayor parte el maestro retablista Joaquín de Villandiego.',
    epoca: 'edad-moderna',
    tipoEvidencia: 'verificado',
    fuente: 'René-Jesús Payo Hernanz (protocolos notariales burgaleses)',
    monumentoRelacionadoId: 'iglesia-asuncion',
  },
  {
    id: 'catastro-ensenada-1752',
    anioOrden: 1752,
    fechaMostrar: 'c. 1752',
    titulo: 'Catastro de Ensenada (laguna documental declarada)',
    descripcion:
      'Las Respuestas Generales (AGS / PARES) y los libros provinciales (AHPBu) existen, pero su contenido interno no es accesible en abierto sin consulta interactiva; se evitan cifras sin verificar y se descarta atribuir aquí los 585,5 vecinos de 1608.',
    epoca: 'edad-moderna',
    tipoEvidencia: 'laguna-documental',
    fuente: 'PARES (AGS, Dirección General de Rentas) y AHPBu',
  },
  {
    id: 'linterna-ondategui-1759',
    anioOrden: 1759,
    fechaMostrar: '1755–1759',
    titulo: 'Terremoto de Lisboa y nueva linterna de Domingo de Ondategui',
    descripcion:
      'El seísmo del 1 de noviembre de 1755 desploma el remate original de la torre. Tras el traslado de la sillería coral a la nave central (1757), Domingo de Ondategui traza y reconstruye en 1759 la actual linterna ochavada.',
    epoca: 'edad-moderna',
    tipoEvidencia: 'verificado',
    fuente: 'Junta de Castilla y León (ficha 3319); bibliografía histórica de la torre',
    monumentoRelacionadoId: 'torre-asuncion',
  },
  {
    id: 'guerra-independencia-1809-1811',
    anioOrden: 1809,
    fechaMostrar: '1809 y 1811',
    titulo: 'Combate y parte militar del Cura Merino en la villa',
    descripcion:
      'El 10 de octubre de 1809 las fuerzas de Jerónimo Merino combaten en la villa contra el 118.º Regimiento francés (herido el capitán François Bouvier). El 25 de septiembre de 1811 Merino fecha aquí un parte oficial publicado en la Gazeta de la Regencia.',
    epoca: 'contemporanea',
    tipoEvidencia: 'verificado',
    fuente: 'Tablas Martinien (ANF LH/342/88); Gazeta de la Regencia n.º 155 (28-XI-1811)',
    destacado: true,
  },
  {
    id: 'diccionario-madoz-1846',
    anioOrden: 1846,
    fechaMostrar: '1846',
    titulo: 'Retrato socioeconómico en el Diccionario de Pascual Madoz',
    descripcion:
      'Consigna 300 casas, 250 vecinos y 991 almas, cátedra de latinidad (80–100 alumnos), dos escuelas, hospital con más de 2.000 reales de renta, 10 beneficiados, 4 ermitas urbanas y Escuderos, 2 molinos y 27.990 reales de contribución.',
    epoca: 'contemporanea',
    tipoEvidencia: 'verificado',
    fuente: 'Pascual Madoz (1846), Tomo V, págs. 367–368 (facsímil original)',
  },
  {
    id: 'bic-iglesia-1931',
    anioOrden: 1931,
    fechaMostrar: '3 jun. 1931',
    titulo: 'Declaración de Monumento Histórico-Artístico (BIC)',
    descripcion:
      'El Decreto de 3 de junio de 1931 declara Monumento perteneciente al Tesoro Artístico Nacional la Iglesia de Nuestra Señora de la Asunción (BIC RI-51-0000455), recogida en la Gaceta con la errata tipográfica «Santa María de Campos».',
    epoca: 'contemporanea',
    tipoEvidencia: 'verificado',
    fuente: 'Gaceta de Madrid n.º 155, 4 de junio de 1931, págs. 1181–1185',
    destacado: true,
    monumentoRelacionadoId: 'iglesia-asuncion',
  },
  {
    id: 'pico-censal-1940',
    anioOrden: 1940,
    fechaMostrar: '1930–1940',
    titulo: 'Máximo demográfico histórico en los censos del INE',
    descripcion:
      'La villa alcanza su techo poblacional moderno con 1.363 habitantes de hecho en el censo de 1930 y 1.454 habitantes de derecho en el censo de 1940, antes del éxodo rural de la segunda mitad del siglo XX.',
    epoca: 'contemporanea',
    tipoEvidencia: 'verificado',
    fuente: 'INE — Alteraciones de los municipios en los Censos de Población desde 1842',
  },
  {
    id: 'bic-muralla-1949',
    anioOrden: 1949,
    fechaMostrar: '22 abr. 1949',
    titulo: 'Protección oficial de la muralla medieval y sus tres arcos',
    descripcion:
      'El Decreto de 22 de abril de 1949 ampara con protección genérica los restos de la cerca y las puertas de la Fuente, la Costana y la Vega, elevados a BIC por la Ley 16/1985.',
    epoca: 'contemporanea',
    tipoEvidencia: 'verificado',
    fuente: 'BOE n.º 125, 5 de mayo de 1949 (BOE-A-1949-4615)',
    monumentoRelacionadoId: 'arco-fuente',
  },
  {
    id: 'do-arlanza-2007-2008',
    anioOrden: 2008,
    fechaMostrar: '2007–2008',
    titulo: 'Integración oficial en la Denominación de Origen «Arlanza»',
    descripcion:
      'Santa María del Campo y Escuderos se integran en la zona de producción vinícola de la D.O. «Arlanza» (variedad principal Tempranillo / Tinta del País), impulsando la viticultura y el enoturismo.',
    epoca: 'contemporanea',
    tipoEvidencia: 'verificado',
    fuente: 'Orden AYG/781/2007 (BOCyL) y Orden APA/4099/2007 (BOE-A-2008-1323)',
  },
  {
    id: 'padron-ine-2026',
    anioOrden: 2026,
    fechaMostrar: '1 ene. 2026',
    titulo: 'Padrón oficial INE: 489 habitantes',
    descripcion:
      'Por primera vez en la serie contemporánea el municipio desciende por debajo de los 500 residentes (489 habitantes: 270 hombres y 219 mujeres), manteniendo su papel de cabecera agraria y patrimonial del Arlanza.',
    epoca: 'contemporanea',
    tipoEvidencia: 'verificado',
    fuente: 'INE — Cifras oficiales de población del Padrón municipal (Tabla 2862)',
  },
] as const;

export const COMPARATIVA_BEHETRIAS_1352: ComparativaBehetrias1352 = {
  fuente:
    'Libro Becerro de las Behetrías (1352), Archivo de la Real Chancillería de Valladolid, fol. 186; ed. Fabián Hernández, Santander, 1866, pp. 175v–176r.',
  merindad: 'Merindad de Candemuñó',
  senorEfectivo: 'Don Martín Gil, hijo de don Juan Alfonso de Alburquerque',
  derechosDiviseros: '6 maravedís anuales a cada divisero por la festividad de San Juan (24 de junio).',
  diviserosSantaMaria: [
    { nombre: 'Don Nuño', nota: 'Casa de Lara, señor de Vizcaya' },
    { nombre: 'Don Pedro', nota: 'Casa de Haro' },
    { nombre: 'El conde don Enrique por su mujer', nota: 'Enrique de Trastámara (futuro Enrique II), casado con Juana Manuel' },
    { nombre: 'Don Tello por su mujer', nota: 'Hermano del anterior, casado con Juana de Lara' },
    { nombre: 'Juan García Manrique', nota: 'Casa de Manrique' },
    { nombre: 'Garci Fernández Manrique', nota: 'Casa de Manrique' },
    { nombre: 'Álvar Rodríguez de Aza', nota: 'Grafía de 1352: «aluar rodrigues daza»' },
    { nombre: 'Juan Ruiz de Baeza por su mujer', nota: 'Divisero por derecho matrimonial' },
    { nombre: 'Juan Díaz de Rocafuy', nota: 'Linaje Rocafull' },
    { nombre: 'Don Beltrán de Guevara', nota: 'Casa de Guevara' },
    { nombre: 'Juan Rodríguez de Sandoval', nota: 'Casa de Sandoval' },
    { nombre: 'Tres hijos de Lope Rodríguez de Villalobos', nota: 'Linaje Villalobos' },
    { nombre: 'Fernán Rodríguez de Villalobos', nota: 'Linaje Villalobos' },
    { nombre: 'Pedro Fernández de Velasco', nota: 'Casa de Velasco' },
  ],
  filas: [
    {
      localidad1352: 'Santa maria del canpo',
      nombreActual: 'Santa María del Campo',
      condicionJuridica: 'Behetría',
      martiniegaMaravedis: 502,
      martiniegaTexto: '502 mrs. (con derechos)',
      infurcion: '40 cargas de pan (30 cebada, 10 trigo), todo el concejo',
      esSantaMariaDelCampo: true,
    },
    {
      localidad1352: 'Cauia',
      nombreActual: 'Cavia',
      condicionJuridica: 'Behetría',
      martiniegaMaravedis: 396,
      martiniegaTexto: '396 mrs.',
      infurcion: 'Continúa en folio siguiente del manuscrito',
    },
    {
      localidad1352: 'Mazuelo',
      nombreActual: 'Mazuelo de Muñó',
      condicionJuridica: 'Behetría',
      martiniegaMaravedis: 314,
      martiniegaTexto: '314 mrs. (con derechos)',
      infurcion: '8 cargas de pan (mitad trigo, mitad cebada), todo el concejo',
    },
    {
      localidad1352: 'Mahamud',
      nombreActual: 'Mahamud',
      condicionJuridica: 'Behetría',
      martiniegaMaravedis: 275,
      martiniegaTexto: '275 mrs. (con derechos)',
      infurcion: '4 celemines trigo + 4 cebada por yunta',
    },
    {
      localidad1352: 'Tamaron',
      nombreActual: 'Tamarón',
      condicionJuridica: 'Behetría',
      martiniegaMaravedis: 275,
      martiniegaTexto: '275 mrs. (con derechos)',
      infurcion: '1 fanega de pan por par de bueyes',
    },
    {
      localidad1352: 'Presienzo',
      nombreActual: 'Presencio',
      condicionJuridica: 'Behetría',
      martiniegaMaravedis: 224,
      martiniegaTexto: '224 mrs.',
      infurcion: '10 cargas menos 1 fanega, todo el concejo',
    },
    {
      localidad1352: 'Celada',
      nombreActual: 'Celada del Camino',
      condicionJuridica: 'Behetría',
      martiniegaMaravedis: 224,
      martiniegaTexto: '224 mrs.',
      infurcion: '10 cuartos de trigo y 3 cargas de cebada',
    },
    {
      localidad1352: 'Madrigal de escobar',
      nombreActual: 'Madrigal de Escobar',
      condicionJuridica: 'Behetría',
      martiniegaMaravedis: 204,
      martiniegaTexto: '204 mrs. (con derechos)',
      infurcion: '8 celemines trigo + 4 cebada por par de bueyes',
    },
    {
      localidad1352: 'Villacisla',
      nombreActual: 'Villacisla',
      condicionJuridica: 'Behetría',
      martiniegaMaravedis: 182,
      martiniegaTexto: '182 mrs.',
      infurcion: '1 fanega de cebada por yunta',
    },
    {
      localidad1352: 'Las quintanillas',
      nombreActual: 'Las Quintanillas',
      condicionJuridica: 'Behetría',
      martiniegaMaravedis: 136,
      martiniegaTexto: '136 mrs.',
      infurcion: '1 almud de pan por par de bueyes',
    },
    {
      localidad1352: 'Villa mayor',
      nombreActual: 'Villamayor de los Montes',
      condicionJuridica: 'Behetría',
      martiniegaMaravedis: 100,
      martiniegaTexto: '100 mrs.',
      infurcion: '6 cargas de pan (4 cebada, 2 trigo), todo el concejo',
    },
    {
      localidad1352: 'Zahel',
      nombreActual: 'Zael',
      condicionJuridica: 'Behetría',
      martiniegaMaravedis: 90,
      martiniegaTexto: '90 mrs. (+ 9 de derechos)',
      infurcion: '1/4 trigo + 3/4 cebada + 5 dineros por par de bueyes',
    },
  ],
  notaMetodologica:
    'El pago mancomunado de la infurción por todo el concejo («Dan todo el conzejo al señor por infurcion...»), frente a la tasación individual por yuntas de bueyes habitual en aldeas menores, acredita la madurez institucional y económica de Santa María del Campo. No constan pagos de yantar ni fonsadera.',
};

export const SERIE_DEMOGRAFICA: SerieDemografica = {
  notaMetodologica:
    'Advertencia metodológica imprescindible: los recuentos anteriores a 1842 computan «vecinos» (fuegos o unidades fiscales/familiares, con las viudas tasadas frecuentemente como medio vecino y sin incluir hidalgos ni clero en 1528), magnitudes que no equivalen directamente a habitantes o «almas». Las series del INE desde 1842 distinguen población de hecho, población de derecho y Padrón municipal continuo.',
  resumenTendencia:
    'Tras una notable estabilidad entre 1.150 y 1.454 habitantes (1857–1960), el éxodo rural redujo en un 37,8 % la población de derecho entre 1960 y 1981 (de 1.290 a 803 habitantes), continuando el descenso hasta situarse en 489 residentes el 1 de enero de 2026 (55,2 % hombres y 44,8 % mujeres).',
  preestadisticos: [
    {
      anio: 1528,
      anioMostrar: '1528',
      fuente: 'Censo de Pecheros (Carlos I, fondo INE)',
      cifraVerificada: '496 vecinos pecheros',
      unidad: 'vecinos-pecheros',
      valorNumerico: 496,
      observaciones: 'Computa únicamente contribuyentes pecheros (excluye hidalgos y clero).',
    },
    {
      anio: 1587,
      anioMostrar: '1587',
      fuente: 'Censo de los Obispos (ed. Tomás González, 1829)',
      cifraVerificada: '500 vecinos (1 pila bautismal)',
      unidad: 'vecinos',
      valorNumerico: 500,
      observaciones: 'Arzobispado de Burgos, Arciprestazgo de Villahoz: «Sta. María del Campo una pila y quinientos vecinos».',
    },
    {
      anio: 1591,
      anioMostrar: '1591',
      fuente: 'Censo de los Millones',
      cifraVerificada: 'c. 430 vecinos',
      unidad: 'vecinos',
      valorNumerico: 430,
      observaciones: 'Cifra citada en estudios demográficos académicos; pendiente de compulsa paleográfica desglosada en AGS.',
    },
    {
      anio: 1608,
      anioMostrar: '1607–1608',
      fuente: 'Averiguación para la venta al Duque de Lerma (Martín Ruiz de Chávarri, AGS)',
      cifraVerificada: '585 vecinos y medio',
      unidad: 'vecinos',
      valorNumerico: 585.5,
      observaciones: 'Segunda localidad más poblada del lote de once villas tras Torquemada (686,5); las viudas computaban habitualmente como medio vecino.',
    },
    {
      anio: 1846,
      anioMostrar: '1846',
      fuente: 'Diccionario de Pascual Madoz (Tomo V, págs. 367–368)',
      cifraVerificada: '250 vecinos · 991 almas',
      unidad: 'almas',
      valorNumerico: 991,
      observaciones: 'Verificado directamente en facsímil original frente a erratas digitales secundarias que leen 901 almas.',
    },
  ],
  serieIne: [
    { anio: 1842, tipoFuente: 'Censo INE', poblacionHecho: null, poblacionDerecho: 991, hogares: 250 },
    { anio: 1857, tipoFuente: 'Censo INE', poblacionHecho: 1353, poblacionDerecho: null, hogares: 336 },
    { anio: 1860, tipoFuente: 'Censo INE', poblacionHecho: 1329, poblacionDerecho: null, hogares: 340 },
    { anio: 1877, tipoFuente: 'Censo INE', poblacionHecho: 1229, poblacionDerecho: 1222, hogares: 350 },
    { anio: 1887, tipoFuente: 'Censo INE', poblacionHecho: 1151, poblacionDerecho: 1155, hogares: 366 },
    { anio: 1897, tipoFuente: 'Censo INE', poblacionHecho: 1253, poblacionDerecho: 1235, hogares: 372 },
    { anio: 1900, tipoFuente: 'Censo INE', poblacionHecho: 1262, poblacionDerecho: 1255, hogares: 373 },
    { anio: 1910, tipoFuente: 'Censo INE', poblacionHecho: 1311, poblacionDerecho: 1338, hogares: 363 },
    { anio: 1920, tipoFuente: 'Censo INE', poblacionHecho: 1288, poblacionDerecho: 1326, hogares: 352 },
    {
      anio: 1930,
      tipoFuente: 'Censo INE',
      poblacionHecho: 1363,
      poblacionDerecho: 1406,
      hogares: 356,
      nota: 'Máximo histórico de población de hecho',
    },
    {
      anio: 1940,
      tipoFuente: 'Censo INE',
      poblacionHecho: 1340,
      poblacionDerecho: 1454,
      hogares: 357,
      nota: 'Máximo histórico de población de derecho',
    },
    { anio: 1950, tipoFuente: 'Censo INE', poblacionHecho: 1314, poblacionDerecho: 1327, hogares: 333 },
    { anio: 1960, tipoFuente: 'Censo INE', poblacionHecho: 1207, poblacionDerecho: 1290, hogares: 312 },
    { anio: 1970, tipoFuente: 'Censo INE', poblacionHecho: 897, poblacionDerecho: 900, hogares: 263 },
    { anio: 1981, tipoFuente: 'Censo INE', poblacionHecho: 699, poblacionDerecho: 803, hogares: 263 },
    { anio: 1991, tipoFuente: 'Censo INE', poblacionHecho: 676, poblacionDerecho: 749, hogares: 270 },
    { anio: 2001, tipoFuente: 'Censo INE', poblacionHecho: null, poblacionDerecho: 710, hogares: 279 },
    { anio: 2011, tipoFuente: 'Censo INE', poblacionHecho: null, poblacionDerecho: 622, hogares: 250 },
    {
      anio: 2021,
      tipoFuente: 'Censo / Padrón INE',
      poblacionHecho: null,
      poblacionDerecho: 518,
      hogares: 235,
      hombres: 281,
      mujeres: 237,
      nota: 'Censo 2021: 517 hab. (235 hogares); Padrón 1-I-2021: 518 hab.',
    },
    { anio: 2022, tipoFuente: 'Padrón INE (1-I)', poblacionHecho: null, poblacionDerecho: 516, hogares: null, hombres: 281, mujeres: 235 },
    { anio: 2023, tipoFuente: 'Padrón INE (1-I)', poblacionHecho: null, poblacionDerecho: 509, hogares: null, hombres: 279, mujeres: 230 },
    { anio: 2024, tipoFuente: 'Padrón INE (1-I)', poblacionHecho: null, poblacionDerecho: 523, hogares: null, hombres: 282, mujeres: 241 },
    { anio: 2025, tipoFuente: 'Padrón INE (1-I)', poblacionHecho: null, poblacionDerecho: 508, hogares: null, hombres: 276, mujeres: 232 },
    {
      anio: 2026,
      tipoFuente: 'Padrón INE (1-I)',
      poblacionHecho: null,
      poblacionDerecho: 489,
      hogares: null,
      hombres: 270,
      mujeres: 219,
      nota: '55,2 % hombres · 44,8 % mujeres',
    },
  ],
};

export const LAGUNAS_DOCUMENTALES: readonly LagunaDocumental[] = [
  {
    id: 'laguna-fundacion',
    ambito: 'Fundación y Alta Edad Media',
    epoca: 'alta-edad-media',
    extremoNoVerificado:
      'Ausencia de fundador nominal, carta puebla o documento medieval que pruebe un sinecismo fundacional desde Torremoronta, Negrillos y Escuderos.',
    archivoRecomendado:
      'Inexistente en principio (repoblación anónima del alfoz de Muñó); contraste en G. Martínez Díez (1987).',
  },
  {
    id: 'laguna-primera-mencion',
    ambito: 'Primera mención anterior a 1352',
    epoca: 'alta-edad-media',
    extremoNoVerificado:
      'Descartados como prueba concluyente los diplomas burebanos de 1078 y 1086 (Becerro Galicano), falta cotejar el primer diploma inequívoco de los siglos XII–XIII con la grafía completa «Sancta Maria de Campo».',
    archivoRecomendado:
      'Archivo de la Catedral de Burgos (Libro de Préstamos, c. 1250; colecciones diplomáticas de Garrido Garrido y Lizoain Garrido).',
  },
  {
    id: 'laguna-cabeza-behetrias-fuero',
    ambito: '«Cabeza de las Behetrías» y fueros',
    epoca: 'baja-edad-media',
    extremoNoVerificado:
      'Fecha exacta y diploma regio que otorgue literalmente el título de «Cabeza de las Behetrías»; existencia de fuero propio; signaturas medievales concretas de AGS (RGS/EMR) y AHN (Clero), restringidas al acceso automatizado en PARES.',
    archivoRecomendado:
      'Archivo Municipal de Santa María del Campo, Archivo de la Real Chancillería de Valladolid (pleitos de behetrías) y consulta interactiva en PARES (AGS/AHN).',
  },
  {
    id: 'laguna-muralla-bula',
    ambito: 'Muralla y estatuto colegial',
    epoca: 'baja-edad-media',
    extremoNoVerificado:
      'Fecha documental exacta de construcción de la cerca amurallada, número de puertas desaparecidas y bula original de 1465 sobre el cabildo parroquial.',
    archivoRecomendado:
      'Archivo Diocesano de Burgos y Archivo Parroquial de Santa María del Campo (libros de fábrica y bulas).',
  },
  {
    id: 'laguna-hospedaje-1507',
    ambito: 'Estancia regia de 1507 y Casa del Cordón',
    epoca: 'siglo-xvi',
    extremoNoVerificado:
      'Identificación documental primaria del inmueble concreto que alojó a Juana I, Fernando el Católico y Cisneros en septiembre-octubre de 1507; fecha documental exacta de obra de la Casa del Cordón de los Barahona-Herrera.',
    archivoRecomendado:
      'Archivo General de Simancas (Cuentas de la Casa Real y documentación de aposentamiento de 1507) y protocolos notariales burgaleses.',
  },
  {
    id: 'laguna-contratos-patrimonio',
    ambito: 'Patrimonio artístico mueble e inmueble',
    epoca: 'siglo-xvi',
    extremoNoVerificado:
      'Maestros de las fases de los ss. XIII–XIV; contratos notariales originales de las tablas de Pedro Berruguete, Juan Sánchez, la sillería coral, el púlpito mudéjar y la cajonería de la sacristía; títulos exactos y marcas de taller de los dos tapices de Escipión; escritura de donación y punzones de la custodia y cruz; orden religiosa exacta del convento de Escuderos (1491–1520); fundación del antiguo hospital.',
    archivoRecomendado:
      'Archivo Diocesano de Burgos, Archivo Parroquial (libros de fábrica e inventarios) y Archivo Histórico Provincial de Burgos (protocolos notariales).',
  },
  {
    id: 'laguna-edad-moderna-senorio',
    ambito: 'Edad Moderna (1501, 1584, Comunidades y pos-1625)',
    epoca: 'edad-moderna',
    extremoNoVerificado:
      'Verificación primaria de la supuesta visita de los Reyes Católicos (1501), venta de jurisdicción (1584), repercusión comunera (1520–1521) y estatuto señorial tras la muerte del duque de Lerma en 1625 (reversión al realengo frente a Casa de Medinaceli).',
    archivoRecomendado:
      'Archivo General de Simancas, ARChV (pleitos de tanteo o incorporación) y Pregunta 2 del Catastro de Ensenada en PARES.',
  },
  {
    id: 'laguna-catastro-floridablanca',
    ambito: 'Catastro de Ensenada (c. 1752) y Floridablanca (1787)',
    epoca: 'edad-moderna',
    extremoNoVerificado:
      'Signatura AGS, fecha de declaración y todas las cifras internas de las 40 preguntas de 1752 (vecinos, jurisdicción, oficios, tierras, molinos, ganados, hospital); cifra exacta de almas del Censo de Floridablanca (1787).',
    archivoRecomendado:
      'Consulta interactiva en PARES (https://pares.mcu.es/Catastro/), Archivo Histórico Provincial de Burgos (Libros de lo Raíz y Personales) y edición provincial del INE (1787).',
  },
  {
    id: 'laguna-siglo-xix-prosopografia',
    ambito: 'Siglo XIX y prosopografía local',
    epoca: 'contemporanea',
    extremoNoVerificado:
      'Posibles hechos de armas dentro del casco urbano durante las Guerras Carlistas; nómina exhaustiva de naturales ilustres más allá de repertorios biográficos abiertos.',
    archivoRecomendado:
      'Hemeroteca histórica, Archivo Diocesano de Burgos (libros sacramentales) y ARChV (expedientes de hidalguía).',
  },
  {
    id: 'laguna-cartografia-osm',
    ambito: 'Cartografía y modelado 3D (OSM / DEM)',
    epoca: 'contemporanea',
    extremoNoVerificado:
      'Alturas de edificación (building:levels solo consta en 2 de 1.690 edificios en OSM), trazado poligonal completo de la cerca medieval y geolocalización exacta de la desaparecida Ermita de San Antón.',
    archivoRecomendado:
      'Centro de Descargas del CNIG/IGN (MDT02/MDT05 LiDAR) e inventarios urbanísticos municipales y de la Junta de Castilla y León.',
  },
] as const;
