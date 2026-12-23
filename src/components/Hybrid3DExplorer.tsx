import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import {
  AlertTriangle,
  Box,
  Compass,
  Eye,
  EyeOff,
  Layers,
  MapPin,
  RotateCcw,
  RotateCw,
  Sparkles,
} from 'lucide-react';
import { GALERIA_ARCHIVO, MODELOS_3D_CATALOGO, MONUMENTOS_PATRIMONIO } from '../data';
import type { Modelo3DId, MonumentoPatrimonio } from '../data';
import {
  MonumentDetailScene,
  VillageMapScene,
  checkWebGLSupport,
  prefersReducedMotion,
} from '../three';
import type {
  EpochFilter,
  MonumentAnnotation,
  MonumentDetailSceneController,
  MonumentModelId,
  OsmLandmark,
  OsmVillageData,
  ProjectedAnnotation,
  SceneLandmarkHit,
  SpecificEpoch,
  VillageMapSceneController,
} from '../three';
import { assetUrl, formatCoords } from './assetUrl';

type ExplorerTab = 'mapa' | 'maquetas';

const EPOCH_OPTIONS: ReadonlyArray<{ id: EpochFilter; label: string }> = [
  { id: 'todas', label: 'Todas las épocas' },
  { id: 'medieval', label: 'Edad Media' },
  { id: 'siglo-xvi', label: 'Siglo XVI' },
  { id: 'moderna', label: 'Edad Moderna' },
  { id: 'contemporanea', label: 'Contemporánea' },
];

const MODEL_IDS_BY_SLUG: Partial<Record<string, Modelo3DId>> = {
  'iglesia-asuncion': 'iglesia-asuncion',
  'torre-asuncion': 'iglesia-asuncion',
  'arco-fuente': 'arco-fuente',
  'arco-costana': 'arco-costana',
  'arco-vega': 'arco-vega',
};

const LANDMARK_EPOCH_INFO: Partial<
  Record<string, { primary: SpecificEpoch; epochs: SpecificEpoch[] }>
> = {
  'iglesia-asuncion': {
    primary: 'medieval',
    epochs: ['medieval', 'siglo-xvi', 'moderna', 'contemporanea'],
  },
  'torre-asuncion': {
    primary: 'siglo-xvi',
    epochs: ['siglo-xvi', 'moderna', 'contemporanea'],
  },
  'plaza-mayor': {
    primary: 'medieval',
    epochs: ['medieval', 'siglo-xvi', 'moderna', 'contemporanea'],
  },
  ayuntamiento: { primary: 'moderna', epochs: ['moderna', 'contemporanea'] },
  'arco-fuente': {
    primary: 'medieval',
    epochs: ['medieval', 'siglo-xvi', 'moderna', 'contemporanea'],
  },
  'arco-costana': {
    primary: 'medieval',
    epochs: ['medieval', 'siglo-xvi', 'moderna', 'contemporanea'],
  },
  'arco-vega': {
    primary: 'medieval',
    epochs: ['medieval', 'siglo-xvi', 'moderna', 'contemporanea'],
  },
  'arcos-muralla-ruinas': { primary: 'medieval', epochs: ['medieval'] },
  'casa-cordon': { primary: 'siglo-xvi', epochs: ['siglo-xvi', 'moderna'] },
  'casa-inquisidor': { primary: 'siglo-xvi', epochs: ['siglo-xvi', 'moderna'] },
  'casa-beneficiado-aguado': { primary: 'siglo-xvi', epochs: ['siglo-xvi', 'moderna'] },
  'casa-blasonada': { primary: 'siglo-xvi', epochs: ['siglo-xvi', 'moderna'] },
  'antigua-tercia': { primary: 'medieval', epochs: ['medieval', 'siglo-xvi', 'moderna'] },
  'busto-reina-juana': { primary: 'contemporanea', epochs: ['contemporanea'] },
  'ermita-san-miguel': { primary: 'medieval', epochs: ['medieval', 'moderna'] },
  'ermita-vera-cruz': { primary: 'medieval', epochs: ['medieval', 'moderna', 'contemporanea'] },
  silo: { primary: 'contemporanea', epochs: ['contemporanea'] },
  'busto-miguel-delibes': { primary: 'contemporanea', epochs: ['contemporanea'] },
  'oficina-turismo': { primary: 'contemporanea', epochs: ['contemporanea'] },
  'fuente-arquilla': { primary: 'moderna', epochs: ['moderna', 'contemporanea'] },
  fuentemingo: { primary: 'moderna', epochs: ['medieval', 'moderna'] },
  'fuente-tres-pilones': { primary: 'moderna', epochs: ['moderna'] },
  'bodegas-marichica': { primary: 'medieval', epochs: ['medieval', 'moderna', 'contemporanea'] },
  'bodegas-fuente': { primary: 'medieval', epochs: ['medieval', 'moderna', 'contemporanea'] },
  'bodegas-hoyos': { primary: 'medieval', epochs: ['medieval', 'moderna', 'contemporanea'] },
};

const EPOCH_LABELS: Record<SpecificEpoch, string> = {
  medieval: 'Edad Media',
  'siglo-xvi': 'Siglo XVI',
  moderna: 'Edad Moderna',
  contemporanea: 'Contemporánea',
};

function resolveLandmarkEpoch(landmark: OsmLandmark): {
  primary: SpecificEpoch;
  epochs: SpecificEpoch[];
} {
  const mapped = LANDMARK_EPOCH_INFO[landmark.slug];
  if (mapped) return mapped;

  const mon = MONUMENTOS_PATRIMONIO.find((m) => m.slugOsm === landmark.slug);
  if (mon) {
    const toSpecific = (e: string): SpecificEpoch => {
      if (e === 'siglo-xvi') return 'siglo-xvi';
      if (e === 'edad-moderna') return 'moderna';
      if (e === 'contemporanea') return 'contemporanea';
      return 'medieval';
    };
    const primary = toSpecific(mon.epocaPrincipal);
    const epochs = Array.from(new Set(mon.epocasPresentes.map(toSpecific)));
    return { primary, epochs: epochs.length ? epochs : [primary] };
  }

  if (
    landmark.category === 'patrimonio_industrial' ||
    landmark.category === 'memorial' ||
    landmark.category === 'edificio_civil'
  ) {
    return { primary: 'contemporanea', epochs: ['contemporanea'] };
  }
  if (landmark.category === 'casa_palacio') {
    return { primary: 'siglo-xvi', epochs: ['siglo-xvi', 'moderna'] };
  }
  if (landmark.category === 'patrimonio_hidraulico') {
    return { primary: 'moderna', epochs: ['moderna', 'contemporanea'] };
  }
  return { primary: 'medieval', epochs: ['medieval'] };
}

interface Hybrid3DExplorerProps {
  externalModelRequest: { modelId: Modelo3DId; nonce: number } | null;
  onOpenMonumentDialog: (monument: MonumentoPatrimonio) => void;
}

export function Hybrid3DExplorer({
  externalModelRequest,
  onOpenMonumentDialog,
}: Hybrid3DExplorerProps) {
  const [activeTab, setActiveTab] = useState<ExplorerTab>('mapa');

  // Estado del Mapa 3D Real (OSM + Copernicus DEM)
  const [osmData, setOsmData] = useState<OsmVillageData | null>(null);
  const [osmLoading, setOsmLoading] = useState(true);
  const [osmError, setOsmError] = useState<string | null>(null);
  const [epochFilter, setEpochFilter] = useState<EpochFilter>('todas');
  const [mapLandmarks, setMapLandmarks] = useState<OsmLandmark[]>([]);
  const [selectedMapHit, setSelectedMapHit] = useState<SceneLandmarkHit | null>(null);
  const [hoveredMapHit, setHoveredMapHit] = useState<SceneLandmarkHit | null>(null);
  const [mapAutoRotate, setMapAutoRotate] = useState(() => !prefersReducedMotion());
  const [mapWebGLError, setMapWebGLError] = useState<string | null>(() => {
    const status = checkWebGLSupport();
    return status.supported ? null : (status.reason ?? 'WebGL no disponible en este navegador.');
  });

  // Estado de Maquetas 3D Detalladas
  const [activeModel, setActiveModel] = useState<MonumentModelId>('iglesia-asuncion');
  const [pre1527Mode, setPre1527Mode] = useState(false);
  const [modelAutoRotate, setModelAutoRotate] = useState(() => !prefersReducedMotion());
  const [showPins, setShowPins] = useState(true);
  const [annotations, setAnnotations] = useState<MonumentAnnotation[]>([]);
  const [projectedPins, setProjectedPins] = useState<ProjectedAnnotation[]>([]);
  const [selectedAnnotation, setSelectedAnnotation] = useState<MonumentAnnotation | null>(null);
  const [modelWebGLError, setModelWebGLError] = useState<string | null>(() => {
    const status = checkWebGLSupport();
    return status.supported ? null : (status.reason ?? 'WebGL no disponible en este navegador.');
  });

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapControllerRef = useRef<VillageMapSceneController | null>(null);

  const modelContainerRef = useRef<HTMLDivElement>(null);
  const modelControllerRef = useRef<MonumentDetailSceneController | null>(null);

  const mapTabRef = useRef<HTMLButtonElement>(null);
  const modelTabRef = useRef<HTMLButtonElement>(null);

  const baseId = useId();
  const mapTabId = `${baseId}-tab-mapa`;
  const modelTabId = `${baseId}-tab-maquetas`;

  // Sincroniza saltos externos ("Abrir maqueta 3D detallada" desde fichas o galería)
  useEffect(() => {
    if (!externalModelRequest) return;
    setActiveTab('maquetas');
    setActiveModel(externalModelRequest.modelId);
    if (externalModelRequest.modelId !== 'iglesia-asuncion') {
      setPre1527Mode(false);
    }
  }, [externalModelRequest]);

  // Carga del dataset cartográfico real OSM + Copernicus DEM
  useEffect(() => {
    let cancelled = false;
    setOsmLoading(true);
    setOsmError(null);

    fetch(assetUrl('data/osm-village.json'))
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Error HTTP ${res.status} al cargar osm-village.json`);
        }
        return res.json() as Promise<OsmVillageData>;
      })
      .then((data) => {
        if (cancelled) return;
        setOsmData(data);
        setMapLandmarks(data.landmarks);
        setOsmLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setOsmError(
          err instanceof Error ? err.message : 'No se pudieron cargar los datos cartográficos OSM.',
        );
        setOsmLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Montaje y ciclo de vida del Mapa 3D Real (solo cuando la pestaña "mapa" está activa)
  useEffect(() => {
    if (activeTab !== 'mapa' || !osmData || !mapContainerRef.current) return;
    if (!checkWebGLSupport().supported) return;

    const controller = new VillageMapScene({
      container: mapContainerRef.current,
      data: osmData,
      initialEpoch: epochFilter,
      autoRotate: mapAutoRotate,
      onSelectLandmark: (hit) => setSelectedMapHit(hit),
      onHoverLandmark: (hit) => setHoveredMapHit(hit),
      onWebGLError: (reason) => setMapWebGLError(reason),
    });

    mapControllerRef.current = controller;
    setMapLandmarks(controller.getLandmarksForEpoch(epochFilter));

    return () => {
      controller.dispose();
      mapControllerRef.current = null;
      setHoveredMapHit(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, osmData]);

  // Sincronización de época en el Mapa 3D
  useEffect(() => {
    const controller = mapControllerRef.current;
    if (!controller) return;
    controller.setEpoch(epochFilter);
    setMapLandmarks(controller.getLandmarksForEpoch(epochFilter));
  }, [epochFilter]);

  // Sincronización de rotación automática en el Mapa 3D
  useEffect(() => {
    mapControllerRef.current?.setAutoRotate(mapAutoRotate);
  }, [mapAutoRotate]);

  // Montaje y ciclo de vida de Maquetas 3D Detalladas (solo cuando la pestaña "maquetas" está activa)
  useEffect(() => {
    if (activeTab !== 'maquetas' || !modelContainerRef.current) return;
    if (!checkWebGLSupport().supported) return;

    const controller = new MonumentDetailScene({
      container: modelContainerRef.current,
      initialModel: activeModel,
      pre1527Mode: activeModel === 'iglesia-asuncion' ? pre1527Mode : false,
      autoRotate: modelAutoRotate,
      onSelectAnnotation: (ann) => setSelectedAnnotation(ann),
      onAnnotationsProject: (projected) => setProjectedPins(projected),
      onWebGLError: (reason) => setModelWebGLError(reason),
    });

    modelControllerRef.current = controller;
    const initialAnns = controller.getAnnotations();
    setAnnotations(initialAnns);
    setSelectedAnnotation(initialAnns[0] ?? null);

    return () => {
      controller.dispose();
      modelControllerRef.current = null;
      setProjectedPins([]);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  // Cambio de monumento en Maquetas 3D
  useEffect(() => {
    const controller = modelControllerRef.current;
    if (!controller) return;
    controller.setModel(activeModel);
    if (activeModel === 'iglesia-asuncion') {
      controller.setPre1527Mode(pre1527Mode);
    } else {
      controller.setPre1527Mode(false);
    }
    const nextAnns = controller.getAnnotations();
    setAnnotations(nextAnns);
    setSelectedAnnotation(nextAnns[0] ?? null);
  }, [activeModel, pre1527Mode]);

  // Sincronización de rotación automática en Maquetas 3D
  useEffect(() => {
    modelControllerRef.current?.setAutoRotate(modelAutoRotate);
  }, [modelAutoRotate]);

  const handleTabKeyDown = useCallback((e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      if (e.key === 'Home') {
        setActiveTab('mapa');
        mapTabRef.current?.focus();
      } else if (e.key === 'End') {
        setActiveTab('maquetas');
        modelTabRef.current?.focus();
      } else {
        setActiveTab((prev) => {
          const next = prev === 'mapa' ? 'maquetas' : 'mapa';
          if (next === 'mapa') {
            mapTabRef.current?.focus();
          } else {
            modelTabRef.current?.focus();
          }
          return next;
        });
      }
    }
  }, []);

  const handleFocusLandmark = (landmark: OsmLandmark) => {
    mapControllerRef.current?.focusLandmark(landmark.slug);
    const matchingModel = MODEL_IDS_BY_SLUG[landmark.slug];
    const resolvedEpoch = resolveLandmarkEpoch(landmark);
    setSelectedMapHit({
      slug: landmark.slug,
      name: landmark.name,
      category: landmark.category,
      epoch: resolvedEpoch.primary,
      epochs: resolvedEpoch.epochs,
      osmId: landmark.osm_id,
      eleM: landmark.ele_m,
      monumentModelId: matchingModel,
      landmark,
    });
  };

  const activeModelMeta = useMemo(
    () => MODELOS_3D_CATALOGO.find((m) => m.id === activeModel) ?? MODELOS_3D_CATALOGO[0],
    [activeModel],
  );

  const activeModelMonument = useMemo(
    () => MONUMENTOS_PATRIMONIO.find((m) => m.id === activeModelMeta.monumentoId) ?? null,
    [activeModelMeta],
  );

  const selectedMapMonument = useMemo(() => {
    if (!selectedMapHit) return null;
    return MONUMENTOS_PATRIMONIO.find((m) => m.slugOsm === selectedMapHit.slug) ?? null;
  }, [selectedMapHit]);

  const fallbackPhotoForModel = useMemo(() => {
    const photoId = activeModelMonument?.fotosIds[0];
    return GALERIA_ARCHIVO.find((f) => f.id === photoId) ?? GALERIA_ARCHIVO[0];
  }, [activeModelMonument]);

  const openDetailedModel = (modelId: Modelo3DId) => {
    setActiveModel(modelId);
    if (modelId !== 'iglesia-asuncion') {
      setPre1527Mode(false);
    }
    setActiveTab('maquetas');
  };

  return (
    <section id="explorador-3d" className="section-band section-band--limestone">
      <div className="container">
        <div className="section-header">
          <p className="section-eyebrow">Arquitectura 3D híbrida · Cartografía y patrimonio</p>
          <h2 className="section-title">Explorador 3D de la Villa y sus Monumentos</h2>
          <p className="section-lead">
            Combina el mapa tridimensional real del relieve y trazado urbano de Santa María del Campo
            (1.690 edificios de OpenStreetMap sobre el modelo digital de elevación Copernicus DEM
            GLO-90) con cuatro maquetas arquitectónicas interactivas para examinar la evolución
            histórica de sus hitos clave.
          </p>
        </div>

        <div className="explorer-tabs-wrap">
          <div
            className="tablist"
            role="tablist"
            aria-label="Modos de visualización 3D"
            onKeyDown={handleTabKeyDown}
          >
            <button
              ref={mapTabRef}
              id={mapTabId}
              type="button"
              role="tab"
              aria-selected={activeTab === 'mapa'}
              tabIndex={activeTab === 'mapa' ? 0 : -1}
              onClick={() => setActiveTab('mapa')}
            >
              <Compass size={17} aria-hidden="true" />
              <span>1. Mapa 3D Real del Terreno y Villa (OSM + DEM)</span>
            </button>

            <button
              ref={modelTabRef}
              id={modelTabId}
              type="button"
              role="tab"
              aria-selected={activeTab === 'maquetas'}
              tabIndex={activeTab === 'maquetas' ? 0 : -1}
              onClick={() => setActiveTab('maquetas')}
            >
              <Box size={17} aria-hidden="true" />
              <span>2. Maquetas 3D Detalladas (4 Monumentos)</span>
            </button>
          </div>

          <span className="badge badge--artistic-light">
            <Sparkles size={13} aria-hidden="true" />
            Toda escena 3D es una Recreación artística
          </span>
        </div>

        {/* PANEL 1: MAPA 3D REAL */}
        <div
          role="tabpanel"
          aria-labelledby={mapTabId}
          hidden={activeTab !== 'mapa'}
          className="explorer-tabpanel"
        >
          {activeTab === 'mapa' && (
            <div className="explorer-layout">
              <div className="viewport-card">
                <div className="viewport-stage">
                  <div
                    ref={mapContainerRef}
                    className="viewport-canvas-host"
                    aria-label="Escena 3D interactiva del terreno y trazado urbano de Santa María del Campo"
                  />

                  <div className="viewport-overlay-top">
                    <span className="badge badge--artistic">
                      <Sparkles size={13} aria-hidden="true" />
                      Recreación artística · Volumetría sobre cartografía real
                    </span>

                    <div className="viewport-toolbar">
                      <button
                        type="button"
                        className="viewport-btn"
                        onClick={() => mapControllerRef.current?.resetCamera()}
                      >
                        <RotateCcw size={14} aria-hidden="true" />
                        <span>Reiniciar cámara</span>
                      </button>
                      <button
                        type="button"
                        className="viewport-btn"
                        aria-pressed={mapAutoRotate}
                        onClick={() => setMapAutoRotate((prev) => !prev)}
                      >
                        <RotateCw size={14} aria-hidden="true" />
                        <span>Rotación</span>
                      </button>
                    </div>
                  </div>

                  {hoveredMapHit && !mapWebGLError && (
                    <div className="viewport-hover-pill">
                      <strong>{hoveredMapHit.name}</strong> ·{' '}
                      <span className="mono">{hoveredMapHit.eleM.toFixed(1)} m</span> (clic para
                      enfocar)
                    </div>
                  )}

                  {osmLoading && !mapWebGLError && (
                    <div className="viewport-fallback" role="status">
                      <div className="viewport-fallback-inner">
                        <p>Cargando cartografía real OpenStreetMap y malla Copernicus DEM…</p>
                      </div>
                    </div>
                  )}

                  {(osmError || mapWebGLError) && (
                    <div className="viewport-fallback" role="alert">
                      <div className="viewport-fallback-inner">
                        <AlertTriangle size={28} color="#f2cf96" aria-hidden="true" />
                        <h3 style={{ color: '#f7f3ea', fontSize: '1.35rem' }}>
                          Vista 3D no disponible en este dispositivo
                        </h3>
                        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-on-dark-muted)' }}>
                          {osmError ?? mapWebGLError}
                        </p>
                        <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-on-dark-muted)' }}>
                          Puedes explorar todos los hitos, coordenadas reales y fotografías de archivo
                          desde el panel lateral y la galería patrimonial.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="viewport-footer-bar">
                  <span>
                    Arrastra para orbitar · Rueda para zoom · Clic en marcadores para enfocar
                  </span>
                  <span className="mono">
                    © OpenStreetMap contributors · Copernicus DEM GLO-90
                  </span>
                </div>
              </div>

              <aside className="explorer-sidebar" aria-label="Controles e información del mapa 3D">
                <div className="panel-card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Layers size={17} color="var(--accent-bronze-strong)" aria-hidden="true" />
                    <h3 className="panel-card-title">Filtrar hitos por época</h3>
                  </div>
                  <div className="chip-group" role="group" aria-label="Selector de época histórica">
                    {EPOCH_OPTIONS.map((ep) => (
                      <button
                        key={ep.id}
                        type="button"
                        className="filter-chip"
                        aria-pressed={epochFilter === ep.id}
                        onClick={() => setEpochFilter(ep.id)}
                      >
                        {ep.label}
                      </button>
                    ))}
                  </div>
                  {osmData && (
                    <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)' }}>
                      Huella real OSM: <strong className="mono">{osmData.metadata.stats.buildings_count}</strong>{' '}
                      edificios · Relieve DEM:{' '}
                      <strong className="mono">
                        {osmData.metadata.stats.elevation_min_m}–{osmData.metadata.stats.elevation_max_m} m
                      </strong>
                      .
                    </p>
                  )}
                </div>

                {selectedMapHit && (
                  <div className="panel-card" style={{ borderColor: 'var(--border-bronze)' }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '0.45rem',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                      }}
                    >
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                        <span className="badge badge--cartographic mono">
                          <MapPin size={12} aria-hidden="true" />
                          {selectedMapHit.eleM.toFixed(1)} m DEM
                        </span>
                        <span className="badge badge--hypothesis">
                          {EPOCH_LABELS[selectedMapHit.epoch]}
                        </span>
                      </div>
                      <span className="mono" style={{ fontSize: '0.72rem', color: 'var(--ink-muted)' }}>
                        {selectedMapHit.osmId}
                      </span>
                    </div>
                    <h3 className="panel-card-title">{selectedMapHit.name}</h3>
                    <p className="mono" style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                      {formatCoords(selectedMapHit.landmark.lat, selectedMapHit.landmark.lon)}
                    </p>
                    {selectedMapMonument ? (
                      <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)' }}>
                        {selectedMapMonument.resumen}
                      </p>
                    ) : (
                      selectedMapHit.landmark.note && (
                        <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)' }}>
                          {selectedMapHit.landmark.note}
                        </p>
                      )
                    )}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                      {(selectedMapHit.monumentModelId ?? selectedMapMonument?.modelId) && (
                        <button
                          type="button"
                          className="btn btn--primary btn--sm"
                          onClick={() =>
                            openDetailedModel(
                              (selectedMapHit.monumentModelId ??
                                selectedMapMonument?.modelId) as Modelo3DId,
                            )
                          }
                        >
                          <Box size={14} aria-hidden="true" />
                          <span>Abrir maqueta 3D detallada</span>
                        </button>
                      )}
                      {selectedMapMonument && (
                        <button
                          type="button"
                          className="btn btn--secondary btn--sm"
                          onClick={() => onOpenMonumentDialog(selectedMapMonument)}
                        >
                          <span>Ficha documentada</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}

                <div className="panel-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <h3 className="panel-card-title">Hitos urbanos ({mapLandmarks.length})</h3>
                    <span style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
                      Pulsa para volar
                    </span>
                  </div>
                  <div className="landmark-scroll-list">
                    {mapLandmarks.map((lm) => {
                      const hasModel = Boolean(MODEL_IDS_BY_SLUG[lm.slug]);
                      const isSelected = selectedMapHit?.slug === lm.slug;
                      return (
                        <button
                          key={lm.slug}
                          type="button"
                          className="landmark-item-btn"
                          aria-current={isSelected ? 'true' : undefined}
                          onClick={() => handleFocusLandmark(lm)}
                        >
                          <span>
                            {lm.name}
                            {hasModel && (
                              <span
                                style={{
                                  marginInlineStart: '0.4rem',
                                  color: 'var(--accent-terracotta)',
                                  fontWeight: 600,
                                }}
                              >
                                · 3D
                              </span>
                            )}
                          </span>
                          <span className="mono" style={{ color: 'var(--ink-muted)', flexShrink: 0 }}>
                            {lm.ele_m.toFixed(0)} m
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </aside>
            </div>
          )}
        </div>

        {/* PANEL 2: MAQUETAS 3D DETALLADAS */}
        <div
          role="tabpanel"
          aria-labelledby={modelTabId}
          hidden={activeTab !== 'maquetas'}
          className="explorer-tabpanel"
        >
          {activeTab === 'maquetas' && (
            <div className="explorer-layout">
              <div className="viewport-card">
                <div className="viewport-stage">
                  <div
                    ref={modelContainerRef}
                    className="viewport-canvas-host"
                    aria-label={`Maqueta 3D interactiva: ${activeModelMeta.titulo} (Recreación artística)`}
                  />

                  <div className="viewport-overlay-top">
                    <span className="badge badge--artistic">
                      <Sparkles size={13} aria-hidden="true" />
                      Recreación artística · {activeModelMeta.titulo}
                    </span>

                    <div className="viewport-toolbar">
                      <button
                        type="button"
                        className="viewport-btn"
                        aria-pressed={showPins}
                        onClick={() => setShowPins((prev) => !prev)}
                      >
                        {showPins ? <Eye size={14} aria-hidden="true" /> : <EyeOff size={14} aria-hidden="true" />}
                        <span>Pines</span>
                      </button>
                      <button
                        type="button"
                        className="viewport-btn"
                        onClick={() => modelControllerRef.current?.resetCamera()}
                      >
                        <RotateCcw size={14} aria-hidden="true" />
                        <span>Reiniciar cámara</span>
                      </button>
                      <button
                        type="button"
                        className="viewport-btn"
                        aria-pressed={modelAutoRotate}
                        onClick={() => setModelAutoRotate((prev) => !prev)}
                      >
                        <RotateCw size={14} aria-hidden="true" />
                        <span>Rotación</span>
                      </button>
                    </div>
                  </div>

                  {/* Pines interactivos proyectados desde coordenadas 3D */}
                  {showPins && !modelWebGLError && (
                    <div className="viewport-annotations-layer" aria-label="Puntos arquitectónicos del modelo 3D">
                      {projectedPins.map((pin, idx) =>
                        pin.visible ? (
                          <button
                            key={pin.id}
                            type="button"
                            className="annotation-pin"
                            style={{ left: `${pin.x}px`, top: `${pin.y}px` }}
                            aria-pressed={selectedAnnotation?.id === pin.id}
                            onClick={() => {
                              modelControllerRef.current?.focusAnnotation(pin.id);
                              setSelectedAnnotation(pin);
                            }}
                          >
                            <span className="annotation-pin-index">{idx + 1}</span>
                            <span>{pin.title}</span>
                          </button>
                        ) : null,
                      )}
                    </div>
                  )}

                  {modelWebGLError && (
                    <div className="viewport-fallback" role="alert">
                      <div className="viewport-fallback-inner">
                        <AlertTriangle size={26} color="#f2cf96" aria-hidden="true" />
                        <h3 style={{ color: '#f7f3ea', fontSize: '1.3rem' }}>
                          WebGL no disponible — Vista documental alternativa
                        </h3>
                        <img
                          src={assetUrl(fallbackPhotoForModel.localPath)}
                          alt={fallbackPhotoForModel.title}
                          width={fallbackPhotoForModel.width}
                          height={fallbackPhotoForModel.height}
                          style={{
                            maxHeight: '11rem',
                            width: 'auto',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid rgba(247,243,234,0.2)',
                          }}
                        />
                        <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-on-dark-muted)' }}>
                          {modelWebGLError} · {activeModelMeta.dimensionesDocumentadas}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="viewport-footer-bar">
                  <span>
                    {activeModel === 'iglesia-asuncion' && pre1527Mode
                      ? 'Estado histórico recreado: 1507 (sin la torre plateresca de Siloé de 1527 ni linterna de 1759)'
                      : activeModelMeta.subtitulo}
                  </span>
                  <span className="mono">Recreación artística · {activeModelMeta.epocaLabel}</span>
                </div>
              </div>

              <aside className="explorer-sidebar" aria-label="Selector y fichas de maquetas 3D">
                <div className="panel-card">
                  <h3 className="panel-card-title">Seleccionar monumento (4 maquetas)</h3>
                  <div className="monument-selector-grid">
                    {MODELOS_3D_CATALOGO.map((model) => (
                      <button
                        key={model.id}
                        type="button"
                        className="monument-pill-btn"
                        aria-pressed={activeModel === model.id}
                        onClick={() => {
                          setActiveModel(model.id);
                          if (model.id !== 'iglesia-asuncion') {
                            setPre1527Mode(false);
                          }
                        }}
                      >
                        <strong style={{ fontSize: 'var(--text-xs)' }}>{model.titulo}</strong>
                        <span className="mono">{model.epocaLabel}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {activeModel === 'iglesia-asuncion' && (
                  <div className="panel-card" style={{ borderColor: 'var(--border-bronze)' }}>
                    <h3 className="panel-card-title">Comparador histórico de la Asunción</h3>
                    <div
                      className="mode-toggle-group"
                      role="group"
                      aria-label="Estado constructivo de la Iglesia de la Asunción"
                    >
                      <button
                        type="button"
                        className="mode-toggle-btn"
                        aria-pressed={pre1527Mode}
                        onClick={() => setPre1527Mode(true)}
                      >
                        <strong>Estado en 1507 (antes de la torre de Siloé)</strong>
                        <span>
                          Templo gótico durante la Corte de Juana I y Fernando el Católico, con
                          hastial occidental previo al contrato de 1527.
                        </span>
                      </button>
                      <button
                        type="button"
                        className="mode-toggle-btn"
                        aria-pressed={!pre1527Mode}
                        onClick={() => setPre1527Mode(false)}
                      >
                        <strong>Estado completo (torre de 1527 y linterna de 1759)</strong>
                        <span>
                          Incorpora la torre plateresca de Diego de Siloé y Juan de Salas y la
                          linterna ochavada de Domingo de Ondategui.
                        </span>
                      </button>
                    </div>
                  </div>
                )}

                {selectedAnnotation && (
                  <div className="panel-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                      <span className="badge badge--verified mono">{selectedAnnotation.period}</span>
                      <span className="badge badge--artistic-light">Recreación artística</span>
                    </div>
                    <h3 className="panel-card-title">{selectedAnnotation.title}</h3>
                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)' }}>
                      {selectedAnnotation.summary}
                    </p>
                    <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)' }}>
                      <strong>Respaldo documental:</strong> {selectedAnnotation.sourceNote}
                    </p>
                  </div>
                )}

                <div className="panel-card">
                  <h3 className="panel-card-title">Puntos arquitectónicos ({annotations.length})</h3>
                  <div className="landmark-scroll-list">
                    {annotations.map((ann, idx) => (
                      <button
                        key={ann.id}
                        type="button"
                        className="landmark-item-btn"
                        aria-current={selectedAnnotation?.id === ann.id ? 'true' : undefined}
                        onClick={() => {
                          modelControllerRef.current?.focusAnnotation(ann.id);
                          setSelectedAnnotation(ann);
                        }}
                      >
                        <span>
                          <strong className="mono" style={{ marginInlineEnd: '0.45rem' }}>
                            {idx + 1}.
                          </strong>
                          {ann.title}
                        </span>
                        <span className="mono" style={{ color: 'var(--ink-muted)', flexShrink: 0 }}>
                          {ann.period.split(' ')[0]}
                        </span>
                      </button>
                    ))}
                  </div>
                  <p style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
                    {activeModelMeta.notaRigor3D}
                  </p>
                  {activeModelMonument && (
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={() => onOpenMonumentDialog(activeModelMonument)}
                    >
                      <span>Abrir ficha patrimonial completa</span>
                    </button>
                  )}
                </div>
              </aside>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
