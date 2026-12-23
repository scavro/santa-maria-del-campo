/**
 * Tipos TypeScript estrictos del dataset histórico, patrimonial, cartográfico y
 * documental verificado de la Villa de Santa María del Campo (Burgos).
 */

export type EpocaId =
  | 'alta-edad-media'
  | 'baja-edad-media'
  | 'siglo-xvi'
  | 'edad-moderna'
  | 'contemporanea';

export interface EpocaMeta {
  id: EpocaId;
  nombre: string;
  nombreCorto: string;
  rangoAnios: string;
  descripcion: string;
  colorHex: string;
}

export type Modelo3DId =
  | 'iglesia-asuncion'
  | 'arco-fuente'
  | 'arco-costana'
  | 'arco-vega';

export type CategoriaMonumento =
  | 'monumento_religioso'
  | 'torre_monumental'
  | 'muralla_puerta'
  | 'muralla_restos'
  | 'plaza_historica'
  | 'casa_palacio'
  | 'edificio_civil'
  | 'patrimonio_civil'
  | 'ermita'
  | 'patrimonio_industrial'
  | 'patrimonio_hidraulico'
  | 'patrimonio_etnografico'
  | 'memorial';

export type EstadoBIC =
  | 'BIC · Monumento (Decreto 3-VI-1931)'
  | 'BIC · Protección genérica (Decreto 22-IV-1949)'
  | 'Sin declaración BIC específica';

export interface CoordenadasGeograficas {
  lat: number;
  lon: number;
}

export interface ResumenVilla {
  nombreOficial: string;
  comunidadAutonoma: string;
  provincia: string;
  comarca: string;
  ambitoHistorico: string;
  partidoJudicial: string;
  distanciaBurgosKm: number;
  pedania: {
    nombre: string;
    distanciaKm: number;
    distanciaBurgosKm: number;
    nota: string;
  };
  codigoIne: string;
  wikidataMunicipio: string;
  wikidataLocalidad: string;
  osmRelationId: number;
  osmNodeId: number;
  superficieKm2: number;
  altitudIgnMdt5M: number;
  altitudDemIglesiaM: number;
  altitudMediaMunicipalM: number;
  rangoRelieveEntornoM: {
    minM: number;
    maxM: number;
    mediaM: number;
    amplitudM: number;
  };
  coordenadasIglesia: CoordenadasGeograficas;
  coordenadasPlazaMayor: CoordenadasGeograficas;
  poblacionIne2026: {
    total: number;
    hombres: number;
    mujeres: number;
    porcentajeHombres: number;
    porcentajeMujeres: number;
    fechaReferencia: string;
    fuente: string;
  };
  denominacionOrigen: {
    nombre: string;
    variedadPrincipal: string;
    normativaAutonomica: string;
    normativaEstatal: string;
  };
  proteccionesBic: ReadonlyArray<{
    bien: string;
    decreto: string;
    referenciaOficial: string;
    codigoBic?: string;
    fichaJcyl?: string;
  }>;
  lemaHistorico: string;
  descripcionBreve: string;
}

export interface SeccionCapitulo {
  subtitulo: string;
  parrafos: readonly string[];
  destacado?: string;
}

export interface CapituloHistoria {
  id: string;
  numero: number;
  epoca: EpocaId;
  titulo: string;
  subtitulo: string;
  periodo: string;
  resumen: string;
  secciones: readonly SeccionCapitulo[];
  hechosClave: readonly string[];
  notaCritica?: string;
  fuentes: readonly string[];
}

export type TipoEvidenciaHistorica =
  | 'verificado'
  | 'hipotesis-academica'
  | 'tradicion-no-probada'
  | 'laguna-documental';

export interface HitoCronologico {
  id: string;
  anioOrden: number;
  fechaMostrar: string;
  titulo: string;
  descripcion: string;
  epoca: EpocaId;
  tipoEvidencia: TipoEvidenciaHistorica;
  fuente: string;
  destacado?: boolean;
  monumentoRelacionadoId?: string;
}

export interface Divisero1352 {
  nombre: string;
  nota: string;
}

export interface FilaBehetria1352 {
  localidad1352: string;
  nombreActual: string;
  condicionJuridica: string;
  martiniegaMaravedis: number;
  martiniegaTexto: string;
  infurcion: string;
  esSantaMariaDelCampo?: boolean;
}

export interface ComparativaBehetrias1352 {
  fuente: string;
  merindad: string;
  senorEfectivo: string;
  derechosDiviseros: string;
  diviserosSantaMaria: readonly Divisero1352[];
  filas: readonly FilaBehetria1352[];
  notaMetodologica: string;
}

export interface HitoDemograficoPreestadistico {
  anio: number;
  anioMostrar: string;
  fuente: string;
  cifraVerificada: string;
  unidad: 'vecinos' | 'vecinos-pecheros' | 'almas';
  valorNumerico: number;
  observaciones: string;
}

export interface FilaDemograficaINE {
  anio: number;
  tipoFuente: 'Censo INE' | 'Censo / Padrón INE' | 'Padrón INE (1-I)';
  poblacionHecho: number | null;
  poblacionDerecho: number | null;
  hogares: number | null;
  hombres?: number;
  mujeres?: number;
  nota?: string;
}

export interface SerieDemografica {
  notaMetodologica: string;
  resumenTendencia: string;
  preestadisticos: readonly HitoDemograficoPreestadistico[];
  serieIne: readonly FilaDemograficaINE[];
}

export interface LagunaDocumental {
  id: string;
  ambito: string;
  epoca: EpocaId;
  extremoNoVerificado: string;
  archivoRecomendado: string;
}

export type CategoriaPersonaje = 'nacido' | 'visitante' | 'artifice';

export interface PersonajeHistorico {
  id: string;
  nombre: string;
  fechas: string;
  categoria: CategoriaPersonaje;
  epoca: EpocaId;
  rol: string;
  vinculoVilla: string;
  tipoEvidencia: TipoEvidenciaHistorica;
  fuente: string;
}

export interface DesambiguacionHistorica {
  id: string;
  sujeto: string;
  adscripcionReal: string;
  confusionFrecuente: string;
  aclaracionVerificada: string;
}

export interface FotoArchivo {
  id: string;
  filename: string;
  title: string;
  commonsPage: string;
  sourceUrl: string;
  author: string;
  license: string;
  isArtisticRecreation: false;
  localPath: string;
  width: number;
  height: number;
  sizeKB: number;
  monumentoId?: string;
  categoriaGaleria: 'arquitectura-religiosa' | 'interior-tesoro' | 'muralla-civil' | 'paisaje-entorno' | 'cartografia-heraldica';
}

export interface MonumentoPatrimonio {
  id: string;
  slugOsm: string;
  nombre: string;
  nombreAlternativo?: string;
  categoria: CategoriaMonumento;
  epocaPrincipal: EpocaId;
  epocasPresentes: readonly EpocaId[];
  datacionTexto: string;
  coordenadas: CoordenadasGeograficas;
  localM?: readonly [number, number];
  altitudDemM: number;
  distanciaCentroM: number;
  enRadioUrbano: boolean;
  osmId: string;
  wikidataId?: string;
  estadoBic: EstadoBIC;
  bicRef?: string;
  fichaJcyl?: string;
  modelId?: Modelo3DId;
  resumen: string;
  descripcion: string;
  elementosDestacados: readonly string[];
  notaRigor?: string;
  fotosIds: readonly string[];
  fuentes: readonly string[];
}

export type CategoriaEntradaArchivo =
  | 'fuente-primaria'
  | 'normativa'
  | 'bibliografia'
  | 'archivo-repositorio'
  | 'cartografia';

export interface EntradaArchivo {
  id: string;
  titulo: string;
  autorOInstitucion: string;
  anio: string;
  categoria: CategoriaEntradaArchivo;
  epoca?: EpocaId;
  descripcion: string;
  url?: string;
  urlEtiqueta?: string;
  accesoAbierto: boolean;
  notaAcceso?: string;
  signatura?: string;
}

export type TipoRecursoEscena = 'mapa-cartografico-real' | 'recreacion-artistica';

export interface EscenaDocumental {
  numero: number;
  tiempoInicioSeg: number;
  tiempoFinSeg: number;
  codigoTiempo: string;
  duracionSeg: number;
  tituloCartela: string;
  subtituloEpoca: string;
  epoca: EpocaId;
  tipoRecurso: TipoRecursoEscena;
  esRecreacionArtistica: boolean;
  rotuloObligatorio?: string;
  vozEnOff: string;
  palabrasEscritas: number;
  palabrasHabladas: number;
  descripcionVisual: string;
  imagenPreviewPath?: string;
  atribucionesPantalla: string;
  respaldoArchivistico: readonly string[];
}

export interface ConfiguracionDocumental {
  titulo: string;
  subtitulo: string;
  duracionTotalSeg: number;
  duracionFormato: string;
  palabrasEscritasTotal: number;
  palabrasHabladasTotal: number;
  youtubeVideoId: string;
  youtubeInstrucciones: string;
  localMp4Path: string;
  captionsVttPath: string;
  captionsSrtPath: string;
  posterPath: string;
  notaVeracidadVisual: string;
  escenas: readonly EscenaDocumental[];
}
