/**
 * Tipos del motor gráfico 3D híbrido (Opción C) para Santa María del Campo (Burgos).
 * Esquema alineado al 100 % con `public/data/osm-village.json` (OSM + Copernicus DEM + Wikidata).
 */

export type LonLat = [number, number];

export type EpochFilter =
  | 'todas'
  | 'medieval'
  | 'siglo-xvi'
  | 'moderna'
  | 'contemporanea';

export type SpecificEpoch = Exclude<EpochFilter, 'todas'>;

export type MonumentModelId =
  | 'iglesia-asuncion'
  | 'arco-fuente'
  | 'arco-costana'
  | 'arco-vega';

export interface OsmAttribution {
  name: string;
  text: string;
  license?: string;
  url: string;
  endpoint?: string;
}

export interface OsmProjection {
  type: string;
  origin_lat: number;
  origin_lon: number;
  meters_per_deg_lat: number;
  meters_per_deg_lon: number;
  note?: string;
}

export interface OsmBbox {
  south: number;
  west: number;
  north: number;
  east: number;
}

export interface OsmMetadata {
  place: string;
  province: string;
  region: string;
  country: string;
  ine_code: string;
  wikidata: string;
  osm_relation_id: number;
  osm_village_node_id: number;
  center: {
    label: string;
    lat: number;
    lon: number;
    ele_dem_m: number;
    ele_ign_mdt5_m: number;
    ele_wikidata_m: number;
  };
  village_node_osm: {
    id: string;
    lat: number;
    lon: number;
    ele_ign_mdt5_m: number;
    population_osm_2025: number;
    population_municipality_osm_2025: number;
  };
  radius_m: number;
  buildings_bbox: OsmBbox;
  projection: OsmProjection;
  attributions: OsmAttribution[];
  generated_at: string;
  stats: {
    buildings_count: number;
    buildings_with_levels_tag: number;
    buildings_with_name_tag: number;
    streets_segments_count: number;
    unique_named_streets_and_squares: number;
    squares_polygons_count: number;
    landmarks_urban_count: number;
    landmarks_outlying_count: number;
    water_features_count: number;
    zones_count: number;
    elevation_grid_dims: [number, number];
    elevation_min_m: number;
    elevation_max_m: number;
    elevation_mean_m: number;
  };
}

export interface OsmElevationGrid {
  source: string;
  rows: number;
  cols: number;
  order: string;
  bbox: OsmBbox;
  step_m: number;
  min_m: number;
  max_m: number;
  mean_m: number;
  lats: number[];
  lons: number[];
  grid: number[][];
}

export interface OsmLandmark {
  slug: string;
  name: string;
  osm_name: string | null;
  category: string;
  osm_id: string;
  lat: number;
  lon: number;
  local_m: [number, number];
  distance_from_center_m: number;
  verified_source: string;
  ele_m: number;
  wikidata?: string;
  bic_ref?: string;
  building_osm_id?: string;
  note?: string;
  levels?: number;
}

export interface OsmOutlyingLandmark {
  slug: string;
  name: string;
  osm_id: string;
  wikidata_despoblado?: string;
  lat: number;
  lon: number;
  distance_from_center_m: number;
  in_urban_radius: boolean;
  verified_source: string;
  ele_m: number;
}

export interface OsmSquare {
  id: string;
  name: string;
  centroid: LonLat;
  polygon: LonLat[];
  holes?: LonLat[][];
  surface?: string;
  highway?: string;
}

export interface OsmBuilding {
  id: string;
  type: string;
  centroid: LonLat;
  polygon: LonLat[];
  holes?: LonLat[][];
  name?: string;
  amenity?: string;
  wikidata?: string;
  bic_ref?: string;
  levels?: number;
  man_made?: string;
  historic?: string;
  linked_node?: string;
  linked_amenity?: string;
  linked_name?: string;
}

export interface OsmStreet {
  id: string;
  highway: string;
  coords: LonLat[];
  name?: string;
  ref?: string;
  surface?: string;
}

export interface OsmWaterFeature {
  id: string;
  kind: string;
  geometry: 'point' | 'line' | 'polygon';
  name?: string;
  coords: LonLat | LonLat[];
  culvert?: boolean;
}

export interface OsmZone {
  id: string;
  name: string;
  kind: string;
  centroid: LonLat;
  polygon: LonLat[];
}

export interface OsmVillageData {
  metadata: OsmMetadata;
  elevation: OsmElevationGrid;
  landmarks: OsmLandmark[];
  outlying_landmarks: OsmOutlyingLandmark[];
  squares: OsmSquare[];
  buildings: OsmBuilding[];
  streets: OsmStreet[];
  water: OsmWaterFeature[];
  zones: OsmZone[];
}

export interface WebGLStatus {
  supported: boolean;
  reason?: string;
}

export interface ScreenPoint {
  x: number;
  y: number;
}

export interface SceneLandmarkHit {
  slug: string;
  name: string;
  category: string;
  epoch: SpecificEpoch;
  epochs: SpecificEpoch[];
  osmId: string;
  eleM: number;
  monumentModelId?: MonumentModelId;
  screenPosition?: ScreenPoint;
  landmark: OsmLandmark;
}

export interface VillageMapSceneOptions {
  container: HTMLElement;
  data: OsmVillageData;
  initialEpoch?: EpochFilter;
  /** Exageración vertical del relieve DEM (por defecto 1.8). */
  verticalExaggeration?: number;
  autoRotate?: boolean;
  onSelectLandmark?: (hit: SceneLandmarkHit | null) => void;
  onHoverLandmark?: (hit: SceneLandmarkHit | null) => void;
  onWebGLError?: (reason: string) => void;
}

export interface VillageMapSceneController {
  focusLandmark: (slug: string) => boolean;
  resetCamera: () => void;
  setEpoch: (epoch: EpochFilter) => void;
  getEpoch: () => EpochFilter;
  setAutoRotate: (enabled: boolean) => void;
  setPre1527Mode: (enabled: boolean) => void;
  getLandmarksForEpoch: (epoch: EpochFilter) => OsmLandmark[];
  getWebGLStatus: () => WebGLStatus;
  dispose: () => void;
}

export interface MonumentAnnotation {
  id: string;
  title: string;
  period: string;
  summary: string;
  sourceNote: string;
  worldPosition: [number, number, number];
  cameraOffset: [number, number, number];
  visibleInPre1527: boolean;
  onlyInPre1527?: boolean;
}

export interface ProjectedAnnotation extends MonumentAnnotation {
  x: number;
  y: number;
  visible: boolean;
}

export interface MonumentDetailSceneOptions {
  container: HTMLElement;
  initialModel?: MonumentModelId;
  pre1527Mode?: boolean;
  autoRotate?: boolean;
  onSelectAnnotation?: (annotation: MonumentAnnotation | null) => void;
  onHoverAnnotation?: (annotation: MonumentAnnotation | null) => void;
  onAnnotationsProject?: (annotations: ProjectedAnnotation[]) => void;
  onWebGLError?: (reason: string) => void;
}

export interface MonumentDetailSceneController {
  setModel: (modelId: MonumentModelId) => void;
  getModel: () => MonumentModelId;
  setPre1527Mode: (enabled: boolean) => void;
  getPre1527Mode: () => boolean;
  focusAnnotation: (annotationId: string) => boolean;
  getAnnotations: () => MonumentAnnotation[];
  resetCamera: () => void;
  setAutoRotate: (enabled: boolean) => void;
  getWebGLStatus: () => WebGLStatus;
  dispose: () => void;
}
