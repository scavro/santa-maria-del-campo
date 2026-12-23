import type { DesambiguacionHistorica, PersonajeHistorico } from './types';

export const NOTA_CONTRASTE_RAH =
  'Contraste negativo verificado en el Diccionario Biográfico Español / Historia Hispánica de la Real Academia de la Historia (historia-hispanica.rah.es): no existe ninguna biografía indexada cuyo lugar de nacimiento sea Santa María del Campo (Burgos). Los dos naturales verificados a continuación proceden de fuentes eclesiásticas, académicas y artísticas contrastadas, segregando rigurosamente los personajes nacidos en Santa María del Campo Rus (Cuenca) y Covarrubias.';

export const PERSONAJES_NACIDOS: readonly PersonajeHistorico[] = [
  {
    id: 'gregorio-mahamud-serna-gadeo',
    nombre: 'Gregorio Mahamud Benito de la Serna Gadeo',
    fechas: 'Siglo XVIII – † enero de 1816',
    categoria: 'nacido',
    epoca: 'edad-moderna',
    rol: 'Jurista, canónigo de Jaén, vicario general y vocal de la Junta Superior de Burgos',
    vinculoVilla:
      'Natural verificado de Santa María del Campo (Burgos). Nombrado canónigo de la Catedral de Jaén en 1786, fue provisor, vicario general, inquisidor, superintendente de fábrica y estrecho colaborador del obispo Agustín Rubín de Ceballos. Durante la Guerra de la Independencia ejerció asimismo como vocal de la Junta Superior de Burgos.',
    tipoEvidencia: 'verificado',
    fuente: 'Documentación eclesiástica y estudios históricos sobre el cabildo de Jaén y la Junta Superior de Burgos',
  },
  {
    id: 'alfonso-gonzalez-arauzo',
    nombre: 'Alfonso González Arauzo',
    fechas: 'n. Santa María del Campo, 1952',
    categoria: 'nacido',
    epoca: 'contemporanea',
    rol: 'Escultor, pintor y docente',
    vinculoVilla:
      'Nacido en Santa María del Campo en 1952. Escultor, pintor y docente contemporáneo formado en la Escuela Superior de Bellas Artes de San Fernando (Madrid).',
    tipoEvidencia: 'verificado',
    fuente: 'Repertorios artísticos y biográficos contemporáneos contrastados',
  },
] as const;

export const PERSONAJES_VISITANTES: readonly PersonajeHistorico[] = [
  {
    id: 'juana-i-castilla',
    nombre: 'Juana I de Castilla',
    fechas: '1479–1555 (en la villa: septiembre–octubre de 1507)',
    categoria: 'visitante',
    epoca: 'siglo-xvi',
    rol: 'Reina de Castilla',
    vinculoVilla:
      'Llegó desde Tórtoles de Esgueva hacia el 4–5 de septiembre de 1507 junto a la infanta Catalina de Austria y el féretro de Felipe I el Hermoso. Guardó estricto luto durante más de un mes y presidió el cabo de año real del 25 de septiembre antes de trasladarse en octubre a Arcos de la Llana.',
    tipoEvidencia: 'verificado',
    fuente: 'Jerónimo Zurita (1580, Lib. VIII, caps. VII–IX); Pedro Mártir de Anglería',
  },
  {
    id: 'fernando-el-catolico',
    nombre: 'Fernando II de Aragón (el Católico)',
    fechas: '1452–1516 (en la villa: septiembre–octubre de 1507)',
    categoria: 'visitante',
    epoca: 'siglo-xvi',
    rol: 'Rey de Aragón y gobernador de Castilla',
    vinculoVilla:
      'Acompañó a su hija desde Tórtoles y despachó desde Santa María del Campo asuntos esenciales de gobierno: audiencia a los procuradores de Córdoba, Granada y Toledo (15-IX), honras fúnebres por Felipe I (25-IX), recuperación de fortalezas reales como el castillo de Burgos y despedida del embajador Andrea del Burgo.',
    tipoEvidencia: 'verificado',
    fuente: 'Jerónimo Zurita (1580, Lib. VIII, caps. VII–X)',
  },
  {
    id: 'cardenal-cisneros',
    nombre: 'Fray Francisco Jiménez de Cisneros',
    fechas: '1436–1517 (en la villa: septiembre–octubre de 1507)',
    categoria: 'visitante',
    epoca: 'siglo-xvi',
    rol: 'Arzobispo de Toledo y cardenal de España',
    vinculoVilla:
      'Integrado en el séquito regio, firmó correspondencia oficial desde Santa María del Campo el 20 de septiembre de 1507 ya con su dignidad cardenalicia («Vester F. Cardinalis»). El 23 de septiembre recibió solemnemente el capelo cardenalicio en la iglesia de la vecina Mahamud para respetar el riguroso luto de doña Juana en la villa.',
    tipoEvidencia: 'verificado',
    fuente: 'Jerónimo Zurita (1580, Lib. VIII, cap. VII); Real Academia de Bellas Artes y Ciencias Históricas de Toledo',
  },
  {
    id: 'pedro-martir-angleria',
    nombre: 'Pedro Mártir de Anglería',
    fechas: '1457–1526 (en la villa: septiembre de 1507)',
    categoria: 'visitante',
    epoca: 'siglo-xvi',
    rol: 'Humanista, cronista y testigo presencial de la Corte',
    vinculoVilla:
      'Acompañó a la Corte itinerante y fechó en Santa María del Campo el 5 de septiembre de 1507 su célebre epístola al conde de Tendilla relatando el encuentro entre Juana I y Fernando el Católico en Tórtoles.',
    tipoEvidencia: 'verificado',
    fuente: 'Pedro Mártir de Anglería, Opus Epistolarum (estudios CSIC)',
  },
  {
    id: 'gonzalo-de-ayora',
    nombre: 'Gonzalo de Ayora',
    fechas: 'c. 1466–1538 (en la villa: 15 de septiembre de 1507)',
    categoria: 'visitante',
    epoca: 'siglo-xvi',
    rol: 'Militar, cronista y procurador de Córdoba',
    vinculoVilla:
      'Compareció en la audiencia solemne celebrada por Fernando el Católico en Santa María del Campo el 15 de septiembre de 1507 para denunciar en nombre de Córdoba los abusos y procesos arbitrarios del inquisidor Diego Rodríguez Lucero, intervención decisiva para la caída de este.',
    tipoEvidencia: 'verificado',
    fuente: 'Estudios académicos sobre la audiencia del 15-IX-1507 (Dialnet / CSIC)',
  },
  {
    id: 'andrea-del-burgo',
    nombre: 'Andrea del Burgo',
    fechas: 'c. 1467–1533 (en la villa: septiembre–octubre de 1507)',
    categoria: 'visitante',
    epoca: 'siglo-xvi',
    rol: 'Embajador imperial de Maximiliano I y del príncipe Carlos',
    vinculoVilla:
      'Acudió a la Corte reunida en Santa María del Campo, donde recibió la despedida oficial de Fernando el Católico conminándole a abandonar la Corte en el marco del pulso sucesorio y diplomático con los Habsburgo.',
    tipoEvidencia: 'verificado',
    fuente: 'Jerónimo Zurita (1580, Lib. VIII, caps. VIII y X)',
  },
  {
    id: 'francisco-barahona-maria-herrera',
    nombre: 'Francisco de Barahona y María de Herrera',
    fechas: 'Activos a fines del s. XV y primer cuarto del s. XVI',
    categoria: 'visitante',
    epoca: 'siglo-xvi',
    rol: 'Hidalgos, señores de Torremoronta y mecenas locales',
    vinculoVilla:
      'Propietarios de la Casa del Cordón local y mecenas de la Iglesia de la Asunción, donde reposan en un destacado sepulcro renacentista (h. 1513–1515). La tradición local les atribuye también la donación de la custodia y cruz procesional (sin escritura testamentaria compulsada en abierto).',
    tipoEvidencia: 'verificado',
    fuente: 'Junta de Castilla y León (ficha 3319); Ayuntamiento de Santa María del Campo',
  },
  {
    id: 'duque-de-lerma',
    nombre: 'Francisco Gómez de Sandoval y Rojas, I duque de Lerma',
    fechas: '1553–1625 (en la villa: marzo de 1608)',
    categoria: 'visitante',
    epoca: 'edad-moderna',
    rol: 'Valido de Felipe III y señor efímero de la villa',
    vinculoVilla:
      'Tras adquirir a Felipe III un lote de once villas de behetría (1607–1608), acudió personalmente a Santa María del Campo en marzo de 1608 para tomar posesión jurisdiccional y mandar labrar sus escudos en las tres puertas medievales, encontrando una abierta oposición vecinal que picó sus armas.',
    tipoEvidencia: 'verificado',
    fuente: 'Estudios basados en averiguaciones del AGS (Dialnet); Arco de la Costana',
  },
  {
    id: 'jeronimo-merino-cura-merino',
    nombre: 'Coronel Jerónimo Merino Cob («el Cura Merino»)',
    fechas: '1769–1844 (en la villa: 1809 y 1811)',
    categoria: 'visitante',
    epoca: 'contemporanea',
    rol: 'Párroco de Villoviado y comandante guerrillero en la Guerra de la Independencia',
    vinculoVilla:
      'Sus fuerzas combatieron en Santa María del Campo el 10 de octubre de 1809 contra el 118.º Regimiento francés y utilizó la localidad como base de operaciones, fechando aquí el 25 de septiembre de 1811 un parte oficial remitido a la Junta Provincial de Burgos.',
    tipoEvidencia: 'verificado',
    fuente: 'Tablas Martinien (ANF LH/342/88); Gazeta de la Regencia n.º 155 (28-XI-1811)',
  },
  {
    id: 'primitivo-arroyo-gonzalo',
    nombre: 'Primitivo Arroyo Gonzalo',
    fechas: 'Siglo XX',
    categoria: 'visitante',
    epoca: 'contemporanea',
    rol: 'Párroco de la villa e historiador local',
    vinculoVilla:
      'Párroco de Santa María del Campo durante décadas, colaborador documental de Luciano Huidobro y autor de la monografía de referencia «Santa María del Campo (Burgos). Notas históricas y descriptivas de la Iglesia y del Municipio» (Madrid, 1954).',
    tipoEvidencia: 'verificado',
    fuente: 'Primitivo Arroyo Gonzalo (Madrid, 1954); Luciano Huidobro y Serna',
  },
] as const;

export const ARTIFICES_PATRIMONIO: readonly PersonajeHistorico[] = [
  {
    id: 'pedro-berruguete',
    nombre: 'Pedro Berruguete',
    fechas: 'h. 1450–1503 (tablas en la villa: h. 1483–1485)',
    categoria: 'artifice',
    epoca: 'baja-edad-media',
    rol: 'Pintor renacentista',
    vinculoVilla:
      'Autoría respaldada por consenso historiográfico unánime de las dos tablas capitales del trascoro —«El Bautismo de Cristo» y «La Degollación de San Juan Bautista»—, ejecutadas tras su retorno de Urbino (contrato notarial original no conservado en fuentes abiertas).',
    tipoEvidencia: 'verificado',
    fuente: 'Pilar Silva Maroto (Museo Nacional del Prado / Junta de Castilla y León)',
  },
  {
    id: 'diego-de-siloe',
    nombre: 'Diego de Siloé',
    fechas: 'c. 1495–1563 (contrato en la villa: diciembre de 1527)',
    categoria: 'artifice',
    epoca: 'siglo-xvi',
    rol: 'Arquitecto y escultor del primer Renacimiento',
    vinculoVilla:
      'Firmó en Burgos (2-XII-1527) y ratificó en la villa (17-XII-1527) el contrato de traza y edificación de la torre plateresca de la Iglesia de la Asunción, dejando proyectado el conjunto e iniciados los cuerpos inferiores antes de marchar a Granada en 1528.',
    tipoEvidencia: 'verificado',
    fuente: 'Luciano Huidobro y Serna (1923); Miguel Ángel Zalama Rodríguez (BSAA, 1990)',
  },
  {
    id: 'juan-de-salas',
    nombre: 'Juan de Salas',
    fechas: '† h. 1549 (dirección de la torre: 1528–1534+)',
    categoria: 'artifice',
    epoca: 'siglo-xvi',
    rol: 'Arquitecto y maestro cantero, discípulo de Diego de Siloé',
    vinculoVilla:
      'Dirigió la ejecución de los cuerpos superiores de la torre de la Asunción siguiendo las trazas de Siloé. Protagonizó la sentencia episcopal de 7 de febrero de 1533 y el acuerdo transaccional de 11 de marzo de 1534 para realzar el tercer cuerpo ochavado. Su testamento (28-XI-1549) fue publicado por Luciano Huidobro.',
    tipoEvidencia: 'verificado',
    fuente: 'Luciano Huidobro y Serna (1923); Miguel Ángel Zalama Rodríguez (BSAA, 1990)',
  },
  {
    id: 'felipe-bigarny',
    nombre: 'Felipe Bigarny',
    fechas: 'c. 1475–1542',
    categoria: 'artifice',
    epoca: 'siglo-xvi',
    rol: 'Escultor y arquitecto borgoñón afincado en Burgos',
    vinculoVilla:
      'Entabló pleito frente a Diego de Siloé por la adjudicación y derechos de la torre aprovechando las ausencias de este (resuelto a favor de Siloé). Asimismo, la historiografía atribuye a su círculo estilístico el sepulcro renacentista de Francisco de Barahona y María de Herrera (h. 1513–1515).',
    tipoEvidencia: 'verificado',
    fuente: 'Luciano Huidobro (1923); Miguel Ángel Zalama (1990); JCYL ficha 3319',
  },
  {
    id: 'francisco-de-soria',
    nombre: 'Francisco de Soria',
    fechas: 'Activo h. 1530–1550',
    categoria: 'artifice',
    epoca: 'siglo-xvi',
    rol: 'Maestro platero burgalés',
    vinculoVilla:
      'Las investigaciones de Aurelio Barrón García sobre la platería burgalesa del siglo XVI vinculan a su obra piezas capitales del tesoro parroquial, entre ellas la custodia procesional y la cruz procesional de plata de transición gótico-renacentista.',
    tipoEvidencia: 'verificado',
    fuente: 'Aurelio Barrón García (estudios sobre platería burgalesa, Dialnet / UC)',
  },
  {
    id: 'fray-pedro-martinez',
    nombre: 'Fray Pedro Martínez',
    fechas: 'Siglo XVIII (h. 1717)',
    categoria: 'artifice',
    epoca: 'edad-moderna',
    rol: 'Arquitecto benedictino y tratadista de retablos',
    vinculoVilla:
      'Aportó los diseños o dictámenes iniciales a partir de los cuales se emprendió hacia 1717 la construcción del gran retablo mayor barroco de la Iglesia de la Asunción.',
    tipoEvidencia: 'verificado',
    fuente: 'René-Jesús Payo Hernanz (protocolos notariales burgaleses)',
  },
  {
    id: 'jose-valdan',
    nombre: 'José Valdán',
    fechas: 'Siglo XVIII (activo en la villa h. 1717)',
    categoria: 'artifice',
    epoca: 'edad-moderna',
    rol: 'Arquitecto y maestro retablista barroco',
    vinculoVilla:
      'Inició hacia 1717 la monumental máquina del retablo mayor barroco de la Iglesia de la Asunción (19 metros de altura), proyectado sin cegar los ventanales góticos del ábside.',
    tipoEvidencia: 'verificado',
    fuente: 'René-Jesús Payo Hernanz',
  },
  {
    id: 'joaquin-de-villandiego',
    nombre: 'Joaquín de Villandiego',
    fechas: 'Siglo XVIII (natural de Sasamón)',
    categoria: 'artifice',
    epoca: 'edad-moderna',
    rol: 'Maestro retablista barroco burgalés',
    vinculoVilla:
      'Culminó en su mayor parte la ejecución del retablo mayor barroco de la Iglesia de Nuestra Señora de la Asunción, obra sobresaliente de la retablística burgalesa del Setecientos.',
    tipoEvidencia: 'verificado',
    fuente: 'René-Jesús Payo Hernanz, El arquitecto barroco burgalés Joaquín de Villandiego',
  },
  {
    id: 'domingo-de-ondategui',
    nombre: 'Domingo de Ondategui',
    fechas: 'Siglo XVIII (en la villa: 1759)',
    categoria: 'artifice',
    epoca: 'edad-moderna',
    rol: 'Maestro cantero y arquitecto',
    vinculoVilla:
      'Redactó la traza y reconstruyó en 1759 la actual linterna ochavada que corona la torre de «La Buena Moza» tras los graves daños causados por el terremoto de Lisboa del 1 de noviembre de 1755.',
    tipoEvidencia: 'verificado',
    fuente: 'Junta de Castilla y León (ficha 3319); bibliografía histórica de la torre',
  },
  {
    id: 'circulo-simon-colonia-y-otros',
    nombre: 'Círculo de Simón de Colonia, Juan Sánchez, Fernando Aguado y taller de Simón de Bueras',
    fechas: 'Finales del s. XV – primera mitad del s. XVI',
    categoria: 'artifice',
    epoca: 'siglo-xvi',
    rol: 'Otros maestros documentados o atribuidos en el conjunto parroquial',
    vinculoVilla:
      'El círculo de Simón de Colonia se vincula estilísticamente a la portada norte flamígera; Juan Sánchez a otras pinturas del trascoro (entre ellas un Juicio Final); Fernando Aguado firmó un contrato inicial para la torre rescindido antes de contratar a Siloé en 1527; y el taller de Simón de Bueras se asocia localmente a la cajonería renacentista de la sacristía.',
    tipoEvidencia: 'hipotesis-academica',
    fuente: 'Luciano Huidobro (1923); Miguel Ángel Zalama (1990); JCYL ficha 3319',
  },
] as const;

export const DESAMBIGUACIONES: readonly DesambiguacionHistorica[] = [
  {
    id: 'desamb-santa-maria-campo-rus',
    sujeto: 'Carlos Patiño (1600–1675), Ramón Plaza y Blanco (1828–1904) y Rafael Díaz de Cabrera',
    adscripcionReal: 'Santa María del Campo Rus (provincia de Cuenca)',
    confusionFrecuente:
      'Atribución errónea en portales divulgativos a Santa María del Campo (Burgos) por homonimia parcial del topónimo, al igual que las incursiones carlistas de José Valiente en 1874.',
    aclaracionVerificada:
      'Tanto el compositor barroco Carlos Patiño como el obispo Ramón Plaza y Blanco, el religioso Rafael Díaz de Cabrera y los hechos carlistas de 1874 pertenecen a Santa María del Campo Rus (Cuenca), no a la villa burgalesa.',
  },
  {
    id: 'desamb-francisco-valles',
    sujeto: 'Francisco Valles («el Divino», 1524–1592)',
    adscripcionReal: 'Covarrubias (Burgos)',
    confusionFrecuente:
      'Algunas notas periodísticas y reseñas secundarias lo presentan erróneamente como natural de Santa María del Campo.',
    aclaracionVerificada:
      'El célebre médico de cámara de Felipe II nació en Covarrubias (Burgos), como acredita el Diccionario Biográfico Español de la Real Academia de la Historia.',
  },
  {
    id: 'desamb-colegiata-coruna',
    sujeto: 'Real e Insigne Colegiata de Santa María del Campo',
    adscripcionReal: 'A Coruña (Galicia)',
    confusionFrecuente:
      'Mezcla de su estatuto colegial, privilegio de Alfonso X (1256), erección en colegiata (1441), bula de Alejandro VI (24-III-1494) y crucero exterior con la parroquia burgalesa.',
    aclaracionVerificada:
      'Todos esos documentos y elementos corresponden a la colegiata coruñesa. La Iglesia de Nuestra Señora de la Asunción de Santa María del Campo (Burgos) ha tenido históricamente estatuto canónico de iglesia parroquial.',
  },
  {
    id: 'desamb-retablo-mahamud',
    sujeto: 'Retablo renacentista de Domingo de Amberes (1566–1577)',
    adscripcionReal: 'Iglesia de San Miguel de Mahamud (Burgos)',
    confusionFrecuente:
      'Guías turísticas confunden el retablo mayor de Santa María del Campo con el retablo renacentista de Domingo de Amberes.',
    aclaracionVerificada:
      'El retablo mayor de Santa María del Campo es barroco (s. XVIII, iniciado h. 1717 por José Valdán sobre diseños de fray Pedro Martínez y culminado por Joaquín de Villandiego); el retablo de Domingo de Amberes pertenece a la vecina parroquia de Mahamud.',
  },
  {
    id: 'desamb-becerro-galicano',
    sujeto: 'Diplomas de 1078 y 1086 con el topónimo «Campo» (Becerro Galicano)',
    adscripcionReal: 'La Bureba y corredor de Pancorbo y Oña (norte de Burgos)',
    confusionFrecuente:
      'Textos divulgativos citan los documentos 466 y 469 (30-IV-1078) y 427 (1086) de San Millán de la Cogolla como la primera mención documental de Santa María del Campo.',
    aclaracionVerificada:
      'El cotejo directo de la edición electrónica del Becerro Galicano (UPV/EHU) demuestra que dichos diplomas agrupan exclusivamente topónimos burebanos (Busto de Bureba, Valderrama, Ribarredonda, Zuñeda, Puentelarrá) y devuelven cero documentos para Santa María del Campo o Candemuñó.',
  },
] as const;
