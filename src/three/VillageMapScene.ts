import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type {
  EpochFilter,
  MonumentModelId,
  OsmBuilding,
  OsmLandmark,
  OsmVillageData,
  SceneLandmarkHit,
  SpecificEpoch,
  VillageMapSceneController,
  VillageMapSceneOptions,
  WebGLStatus,
} from './types';
import {
  checkWebGLSupport,
  disposeObject3D,
  prefersReducedMotion,
  prepareGeometryForMerge,
} from './webglUtils';

/**
 * Clasificación histórica verificada de los 25 hitos urbanos de `osm-village.json`
 * (basada en `docs/investigacion/03-patrimonio-personajes.md` y `04-datos-geograficos-osm.md`).
 */
const LANDMARK_EPOCHS: Record<
  string,
  { primary: SpecificEpoch; epochs: SpecificEpoch[]; modelId?: MonumentModelId }
> = {
  'iglesia-asuncion': {
    primary: 'medieval',
    epochs: ['medieval', 'siglo-xvi', 'moderna', 'contemporanea'],
    modelId: 'iglesia-asuncion',
  },
  'torre-asuncion': {
    primary: 'siglo-xvi',
    epochs: ['siglo-xvi', 'moderna', 'contemporanea'],
    modelId: 'iglesia-asuncion',
  },
  'plaza-mayor': {
    primary: 'medieval',
    epochs: ['medieval', 'siglo-xvi', 'moderna', 'contemporanea'],
  },
  ayuntamiento: {
    primary: 'moderna',
    epochs: ['moderna', 'contemporanea'],
  },
  'arco-fuente': {
    primary: 'medieval',
    epochs: ['medieval', 'siglo-xvi', 'moderna', 'contemporanea'],
    modelId: 'arco-fuente',
  },
  'arco-costana': {
    primary: 'medieval',
    epochs: ['medieval', 'siglo-xvi', 'moderna', 'contemporanea'],
    modelId: 'arco-costana',
  },
  'arco-vega': {
    primary: 'medieval',
    epochs: ['medieval', 'siglo-xvi', 'moderna', 'contemporanea'],
    modelId: 'arco-vega',
  },
  'arcos-muralla-ruinas': {
    primary: 'medieval',
    epochs: ['medieval'],
  },
  'casa-cordon': {
    primary: 'siglo-xvi',
    epochs: ['siglo-xvi', 'moderna'],
  },
  'casa-inquisidor': {
    primary: 'siglo-xvi',
    epochs: ['siglo-xvi', 'moderna'],
  },
  'casa-beneficiado-aguado': {
    primary: 'siglo-xvi',
    epochs: ['siglo-xvi', 'moderna'],
  },
  'casa-blasonada': {
    primary: 'siglo-xvi',
    epochs: ['siglo-xvi', 'moderna'],
  },
  'antigua-tercia': {
    primary: 'medieval',
    epochs: ['medieval', 'siglo-xvi', 'moderna'],
  },
  'busto-reina-juana': {
    primary: 'contemporanea',
    epochs: ['contemporanea'],
  },
  'ermita-san-miguel': {
    primary: 'medieval',
    epochs: ['medieval', 'moderna'],
  },
  'ermita-vera-cruz': {
    primary: 'medieval',
    epochs: ['medieval', 'moderna', 'contemporanea'],
  },
  silo: {
    primary: 'contemporanea',
    epochs: ['contemporanea'],
  },
  'busto-miguel-delibes': {
    primary: 'contemporanea',
    epochs: ['contemporanea'],
  },
  'oficina-turismo': {
    primary: 'contemporanea',
    epochs: ['contemporanea'],
  },
  'fuente-arquilla': {
    primary: 'moderna',
    epochs: ['moderna', 'contemporanea'],
  },
  fuentemingo: {
    primary: 'moderna',
    epochs: ['medieval', 'moderna'],
  },
  'fuente-tres-pilones': {
    primary: 'moderna',
    epochs: ['moderna'],
  },
  'bodegas-marichica': {
    primary: 'medieval',
    epochs: ['medieval', 'moderna', 'contemporanea'],
  },
  'bodegas-fuente': {
    primary: 'medieval',
    epochs: ['medieval', 'moderna', 'contemporanea'],
  },
  'bodegas-hoyos': {
    primary: 'medieval',
    epochs: ['medieval', 'moderna', 'contemporanea'],
  },
};

/** Edificios patrimoniales identificados por su OSM ID exacto en `osm-village.json`. */
const MEDIEVAL_MONUMENT_IDS = new Set([
  'rel/3126366', // Iglesia de Nuestra Señora de la Asunción
  'way/455705133', // Arco de la Fuente
  'way/452289827', // Arco de la Costana
  'way/453374981', // Arco de la Vega
  'way/489118117', // Arcos (restos muralla)
  'way/489118107', // Antigua Tercia
  'way/687435237', // Ermita de San Miguel
  'way/232803864', // Ermita de la Vera Cruz
]);

const CIVIL_HERITAGE_IDS = new Set([
  'way/489937968', // Casa del Cordón
  'way/453973750', // Casa del Inquisidor
  'way/489407208', // Casa del Beneficiado Aguado
  'way/453992407', // Casa blasonada
  'way/453991935', // Casa Consistorial / Ayuntamiento (linked_node node/14064477652)
]);

const SILO_BUILDING_ID = 'way/232803865';

const EPOCH_PIN_COLORS: Record<SpecificEpoch, number> = {
  medieval: 0xa66e2c, // bronce viejo
  'siglo-xvi': 0xc8963e, // oro plateresco
  moderna: 0x8e5638, // terracota señorial
  contemporanea: 0x5c7264, // pizarra/salvia editorial
};

interface PinRecord {
  landmark: OsmLandmark;
  hit: SceneLandmarkHit;
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  headMesh: THREE.Mesh;
  haloMesh: THREE.Mesh;
  stemMesh: THREE.Mesh;
  baseWorldPos: THREE.Vector3;
  isPrimary: boolean;
}

interface CameraAnimation {
  startPos: THREE.Vector3;
  endPos: THREE.Vector3;
  startTarget: THREE.Vector3;
  endTarget: THREE.Vector3;
  startTime: number;
  durationMs: number;
}

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Motor 3D Parte 1 (Opción C): Mapa 3D real del relieve (Copernicus DEM) y casco urbano
 * completo de Santa María del Campo (1.690 edificios, 517 tramos viarios, 14 plazas y 25 hitos).
 */
export class VillageMapScene implements VillageMapSceneController {
  private readonly container: HTMLElement;
  private readonly data: OsmVillageData;
  private readonly verticalExaggeration: number;
  private readonly reducedMotion: boolean;
  private readonly onSelectLandmark?: (hit: SceneLandmarkHit | null) => void;
  private readonly onHoverLandmark?: (hit: SceneLandmarkHit | null) => void;

  private webglStatus: WebGLStatus;
  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private controls: OrbitControls | null = null;
  private resizeObserver: ResizeObserver | null = null;

  private currentEpoch: EpochFilter;
  private pre1527Override = false;
  private disposed = false;
  private rafId: number | null = null;
  private clock = new THREE.Clock();

  private readonly defaultCamPos = new THREE.Vector3(-155, 225, 335);
  private readonly defaultCamTarget = new THREE.Vector3(0, 52, 0);
  private cameraAnim: CameraAnimation | null = null;

  // Referencias para filtrado dinámico por época
  private towerGroup: THREE.Group | null = null;
  private siloMesh: THREE.Mesh | null = null;
  private medievalWallHint: THREE.Line | null = null;
  private pins: PinRecord[] = [];
  private pinHitMeshes: THREE.Object3D[] = [];
  private hoveredSlug: string | null = null;
  private selectedSlug: string | null = null;

  // Raycaster e interacción de puntero
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointerNdc = new THREE.Vector2();
  private pointerDownPos = { x: 0, y: 0 };
  private isPointerDown = false;

  // Pre-cálculos de proyección y DEM
  private readonly originLat: number;
  private readonly originLon: number;
  private readonly metersPerDegLat: number;
  private readonly metersPerDegLon: number;
  private readonly minEleM: number;
  private readonly gridMinLon: number;
  private readonly gridMaxLon: number;
  private readonly gridMinLat: number;
  private readonly gridMaxLat: number;

  constructor(options: VillageMapSceneOptions) {
    this.container = options.container;
    this.data = options.data;
    this.verticalExaggeration = options.verticalExaggeration ?? 1.8;
    this.currentEpoch = options.initialEpoch ?? 'todas';
    this.onSelectLandmark = options.onSelectLandmark;
    this.onHoverLandmark = options.onHoverLandmark;
    this.reducedMotion = prefersReducedMotion();

    const proj = this.data.metadata.projection;
    this.originLat = proj.origin_lat;
    this.originLon = proj.origin_lon;
    this.metersPerDegLat = proj.meters_per_deg_lat;
    this.metersPerDegLon = proj.meters_per_deg_lon;

    const elev = this.data.elevation;
    this.minEleM = elev.min_m;
    this.gridMinLon = elev.lons[0];
    this.gridMaxLon = elev.lons[elev.lons.length - 1];
    this.gridMinLat = elev.lats[0];
    this.gridMaxLat = elev.lats[elev.lats.length - 1];

    this.webglStatus = checkWebGLSupport();
    if (!this.webglStatus.supported) {
      options.onWebGLError?.(
        this.webglStatus.reason ?? 'WebGL no disponible en este navegador.'
      );
      return;
    }

    try {
      this.initScene(options.autoRotate ?? false);
    } catch (err) {
      const reason =
        err instanceof Error
          ? `Error al iniciar la escena 3D: ${err.message}`
          : 'Error desconocido al iniciar WebGL.';
      this.webglStatus = { supported: false, reason };
      options.onWebGLError?.(reason);
      this.dispose();
    }
  }

  public getWebGLStatus(): WebGLStatus {
    return { ...this.webglStatus };
  }

  public getEpoch(): EpochFilter {
    return this.currentEpoch;
  }

  public getLandmarksForEpoch(epoch: EpochFilter): OsmLandmark[] {
    if (epoch === 'todas') {
      return [...this.data.landmarks];
    }
    return this.data.landmarks.filter((lm) => {
      const meta = LANDMARK_EPOCHS[lm.slug];
      return meta ? meta.epochs.includes(epoch) : false;
    });
  }

  public setEpoch(epoch: EpochFilter): void {
    this.currentEpoch = epoch;
    this.applyEpochVisibility();
  }

  public setPre1527Mode(enabled: boolean): void {
    this.pre1527Override = enabled;
    this.applyEpochVisibility();
  }

  public setAutoRotate(enabled: boolean): void {
    if (!this.controls) return;
    this.controls.autoRotate = enabled && !this.reducedMotion;
  }

  public focusLandmark(slug: string): boolean {
    if (!this.camera || !this.controls) return false;
    const pin = this.pins.find((p) => p.landmark.slug === slug);
    if (!pin) return false;

    this.selectedSlug = slug;
    this.updatePinHighlights();

    const target = pin.baseWorldPos.clone();
    const isMonument =
      slug === 'iglesia-asuncion' ||
      slug === 'torre-asuncion' ||
      slug === 'plaza-mayor';
    const offset = isMonument
      ? new THREE.Vector3(-85, 92, 115)
      : new THREE.Vector3(-68, 72, 92);

    this.startCameraAnimation(target.clone().add(offset), target, 950);
    return true;
  }

  public resetCamera(): void {
    if (!this.camera || !this.controls) return;
    this.selectedSlug = null;
    this.updatePinHighlights();
    this.startCameraAnimation(
      this.defaultCamPos.clone(),
      this.defaultCamTarget.clone(),
      900
    );
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;

    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    document.removeEventListener(
      'visibilitychange',
      this.handleVisibilityChange
    );

    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }

    if (this.renderer) {
      const dom = this.renderer.domElement;
      dom.removeEventListener('pointermove', this.handlePointerMove);
      dom.removeEventListener('pointerdown', this.handlePointerDown);
      dom.removeEventListener('pointerup', this.handlePointerUp);
      dom.removeEventListener('pointerleave', this.handlePointerLeave);
    }

    if (this.controls) {
      this.controls.removeEventListener('start', this.handleControlsStart);
      this.controls.dispose();
      this.controls = null;
    }

    if (this.scene) {
      disposeObject3D(this.scene);
      this.scene.clear();
      this.scene = null;
    }

    if (this.renderer) {
      this.renderer.dispose();
      const dom = this.renderer.domElement;
      if (dom.parentElement === this.container) {
        this.container.removeChild(dom);
      }
      this.renderer = null;
    }

    this.camera = null;
    this.pins = [];
    this.pinHitMeshes = [];
    this.towerGroup = null;
    this.siloMesh = null;
    this.medievalWallHint = null;
  }

  // ---------------------------------------------------------------------------
  // Conversión geográfica y muestreo bilineal de elevación Copernicus DEM
  // ---------------------------------------------------------------------------

  private lonLatToXZ(lon: number, lat: number): [number, number] {
    const x = (lon - this.originLon) * this.metersPerDegLon;
    const z = -(lat - this.originLat) * this.metersPerDegLat;
    return [x, z];
  }

  private sampleElevationM(lon: number, lat: number): number {
    const elev = this.data.elevation;
    const uNorm = (lon - this.gridMinLon) / (this.gridMaxLon - this.gridMinLon);
    const vNorm = (lat - this.gridMinLat) / (this.gridMaxLat - this.gridMinLat);

    const u = Math.max(0, Math.min(1, uNorm)) * (elev.cols - 1);
    const v = Math.max(0, Math.min(1, vNorm)) * (elev.rows - 1);

    const c0 = Math.floor(u);
    const r0 = Math.floor(v);
    const c1 = Math.min(elev.cols - 1, c0 + 1);
    const r1 = Math.min(elev.rows - 1, r0 + 1);

    const fu = u - c0;
    const fv = v - r0;

    const z00 = elev.grid[r0][c0];
    const z10 = elev.grid[r0][c1];
    const z01 = elev.grid[r1][c0];
    const z11 = elev.grid[r1][c1];

    const z0 = z00 + (z10 - z00) * fu;
    const z1 = z01 + (z11 - z01) * fu;
    return z0 + (z1 - z0) * fv;
  }

  private sampleHeightYFromLonLat(lon: number, lat: number): number {
    return (this.sampleElevationM(lon, lat) - this.minEleM) * this.verticalExaggeration;
  }

  private sampleHeightYFromXZ(x: number, z: number): number {
    const lon = x / this.metersPerDegLon + this.originLon;
    const lat = -z / this.metersPerDegLat + this.originLat;
    return this.sampleHeightYFromLonLat(lon, lat);
  }

  // ---------------------------------------------------------------------------
  // Inicialización de la escena WebGL
  // ---------------------------------------------------------------------------

  private initScene(autoRotate: boolean): void {
    const width = Math.max(this.container.clientWidth, 320);
    const height = Math.max(this.container.clientHeight, 240);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#efe7d6');
    scene.fog = new THREE.Fog('#efe7d6', 920, 2150);
    this.scene = scene;

    const camera = new THREE.PerspectiveCamera(42, width / height, 2, 4200);
    // Ajustar target vertical a la cota real de la Iglesia de la Asunción
    const churchY = this.sampleHeightYFromLonLat(this.originLon, this.originLat);
    this.defaultCamTarget.set(0, churchY + 12, 0);
    this.defaultCamPos.set(-165, churchY + 185, 325);
    camera.position.copy(this.defaultCamPos);
    this.camera = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute(
      'aria-label',
      'Mapa 3D interactivo de Santa María del Campo basado en OpenStreetMap y Copernicus DEM'
    );
    this.container.appendChild(renderer.domElement);
    this.renderer = renderer;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.rotateSpeed = 0.72;
    controls.panSpeed = 0.85;
    controls.zoomSpeed = 0.9;
    controls.minDistance = 55;
    controls.maxDistance = 1280;
    controls.maxPolarAngle = Math.PI * 0.455;
    controls.minPolarAngle = 0.14;
    controls.target.copy(this.defaultCamTarget);
    controls.autoRotate = autoRotate && !this.reducedMotion;
    controls.autoRotateSpeed = 0.38;
    controls.addEventListener('start', this.handleControlsStart);
    this.controls = controls;

    this.setupLighting(scene);
    this.buildTerrain(scene);
    this.buildSquares(scene);
    this.buildStreets(scene);
    this.buildWater(scene);
    this.buildBuildings(scene);
    this.buildMedievalWallHint(scene);
    this.buildLandmarkPins(scene);
    this.applyEpochVisibility();

    // Eventos de interacción y ciclo de vida
    renderer.domElement.addEventListener('pointermove', this.handlePointerMove);
    renderer.domElement.addEventListener('pointerdown', this.handlePointerDown);
    renderer.domElement.addEventListener('pointerup', this.handlePointerUp);
    renderer.domElement.addEventListener(
      'pointerleave',
      this.handlePointerLeave
    );

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);

    document.addEventListener('visibilitychange', this.handleVisibilityChange);

    this.clock.start();
    this.animate();
  }

  private setupLighting(scene: THREE.Scene): void {
    const hemi = new THREE.HemisphereLight(0xfff7e6, 0x9e8868, 0.88);
    hemi.position.set(0, 600, 0);
    scene.add(hemi);

    // Luz solar castellana de media tarde desde el SO
    const sun = new THREE.DirectionalLight(0xfff1d6, 1.55);
    sun.position.set(-420, 520, 340);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;
    sun.shadow.camera.near = 120;
    sun.shadow.camera.far = 1650;
    const d = 680;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.6;
    scene.add(sun);

    // Luz de relleno cálida opuesta
    const fill = new THREE.DirectionalLight(0xdce6f0, 0.35);
    fill.position.set(380, 260, -340);
    scene.add(fill);
  }

  // ---------------------------------------------------------------------------
  // Terreno real 20×20 Copernicus DEM suavizado + textura editorial con curvas
  // ---------------------------------------------------------------------------

  private buildTerrain(scene: THREE.Scene): void {
    const [minX, maxZ] = this.lonLatToXZ(this.gridMinLon, this.gridMinLat);
    const [maxX, minZ] = this.lonLatToXZ(this.gridMaxLon, this.gridMaxLat);
    const widthM = maxX - minX;
    const depthM = maxZ - minZ;
    const centerX = (minX + maxX) * 0.5;
    const centerZ = (minZ + maxZ) * 0.5;

    const segs = 96;
    const planeGeo = new THREE.PlaneGeometry(widthM, depthM, segs, segs);
    planeGeo.rotateX(-Math.PI / 2);

    const pos = planeGeo.getAttribute('position');
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i) + centerX;
      const vz = pos.getZ(i) + centerZ;
      const vy = this.sampleHeightYFromXZ(vx, vz);
      pos.setXYZ(i, vx, vy, vz);
    }
    planeGeo.computeVertexNormals();

    const terrainTex = this.createTerrainEditorialTexture(
      minX,
      maxX,
      minZ,
      maxZ
    );
    const terrainMat = new THREE.MeshStandardMaterial({
      map: terrainTex,
      roughness: 0.92,
      metalness: 0.02,
    });

    const terrainMesh = new THREE.Mesh(planeGeo, terrainMat);
    terrainMesh.receiveShadow = true;
    terrainMesh.name = 'terrain-dem';
    scene.add(terrainMesh);

    // Zócalo perimetral de maqueta editorial (evita bordes flotantes)
    const skirtBottomY = -16;
    const skirtPositions: number[] = [];
    const addSkirtWall = (
      ax: number,
      az: number,
      bx: number,
      bz: number
    ) => {
      const ay = this.sampleHeightYFromXZ(ax, az);
      const by = this.sampleHeightYFromXZ(bx, bz);
      skirtPositions.push(
        ax,
        ay,
        az,
        ax,
        skirtBottomY,
        az,
        bx,
        by,
        bz,
        bx,
        by,
        bz,
        ax,
        skirtBottomY,
        az,
        bx,
        skirtBottomY,
        bz
      );
    };

    const edgeSteps = segs;
    for (let i = 0; i < edgeSteps; i++) {
      const t0 = i / edgeSteps;
      const t1 = (i + 1) / edgeSteps;
      // Sur (+Z)
      addSkirtWall(
        minX + widthM * t0,
        maxZ,
        minX + widthM * t1,
        maxZ
      );
      // Norte (-Z)
      addSkirtWall(
        minX + widthM * t1,
        minZ,
        minX + widthM * t0,
        minZ
      );
      // Oeste (-X)
      addSkirtWall(
        minX,
        minZ + depthM * t0,
        minX,
        minZ + depthM * t1
      );
      // Este (+X)
      addSkirtWall(
        maxX,
        minZ + depthM * t1,
        maxX,
        minZ + depthM * t0
      );
    }

    const skirtGeo = new THREE.BufferGeometry();
    skirtGeo.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(skirtPositions, 3)
    );
    skirtGeo.computeVertexNormals();
    const skirtMat = new THREE.MeshStandardMaterial({
      color: 0xc2b294,
      roughness: 0.95,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });
    const skirtMesh = new THREE.Mesh(skirtGeo, skirtMat);
    scene.add(skirtMesh);
  }

  private createTerrainEditorialTexture(
    minX: number,
    maxX: number,
    minZ: number,
    maxZ: number
  ): THREE.CanvasTexture {
    const texSize = 1024;
    const canvas = document.createElement('canvas');
    canvas.width = texSize;
    canvas.height = texSize;
    const ctx = canvas.getContext('2d');

    if (ctx) {
      const img = ctx.createImageData(texSize, texSize);
      const data = img.data;
      const minE = this.data.elevation.min_m;
      const maxE = this.data.elevation.max_m;
      const span = Math.max(1, maxE - minE);

      const elevBuffer = new Float32Array(texSize * texSize);

      // 1. Sombreado altimétrico editorial castellano (vega verde-oliva/ocre -> loma caliza dorada)
      for (let py = 0; py < texSize; py++) {
        const v = py / (texSize - 1); // 0 = Norte (minZ), 1 = Sur (maxZ)
        const lat =
          this.gridMaxLat - v * (this.gridMaxLat - this.gridMinLat);
        for (let px = 0; px < texSize; px++) {
          const u = px / (texSize - 1); // 0 = Oeste, 1 = Este
          const lon =
            this.gridMinLon + u * (this.gridMaxLon - this.gridMinLon);
          const ele = this.sampleElevationM(lon, lat);
          elevBuffer[py * texSize + px] = ele;

          const t = Math.max(0, Math.min(1, (ele - minE) / span));
          let r: number;
          let g: number;
          let b: number;

          if (t < 0.35) {
            const k = t / 0.35;
            // Vega verde-oliva apagado -> ocre pálido
            r = 183 + (210 - 183) * k;
            g = 181 + (196 - 181) * k;
            b = 148 + (162 - 148) * k;
          } else if (t < 0.72) {
            const k = (t - 0.35) / 0.37;
            // Ocre castellano -> loma caliza dorada
            r = 210 + (228 - 210) * k;
            g = 196 + (214 - 196) * k;
            b = 162 + (186 - 162) * k;
          } else {
            const k = (t - 0.72) / 0.28;
            // Altos del norte en caliza sobria
            r = 228 + (216 - 228) * k;
            g = 214 + (202 - 214) * k;
            b = 186 + (175 - 186) * k;
          }

          // Textura mineral sutil determinista
          const grain = (((px * 73856093) ^ (py * 19349663)) & 15) - 7;
          const idx = (py * texSize + px) * 4;
          data[idx] = Math.max(0, Math.min(255, Math.round(r + grain * 0.45)));
          data[idx + 1] = Math.max(
            0,
            Math.min(255, Math.round(g + grain * 0.42))
          );
          data[idx + 2] = Math.max(
            0,
            Math.min(255, Math.round(b + grain * 0.35))
          );
          data[idx + 3] = 255;
        }
      }

      // 2. Curvas de nivel tenues cada 5 m (y maestras cada 10 m)
      for (let py = 1; py < texSize - 1; py++) {
        for (let px = 1; px < texSize - 1; px++) {
          const e = elevBuffer[py * texSize + px];
          const eR = elevBuffer[py * texSize + px + 1];
          const eD = elevBuffer[(py + 1) * texSize + px];

          const band5 = Math.floor(e / 5);
          const isLine5 =
            band5 !== Math.floor(eR / 5) || band5 !== Math.floor(eD / 5);
          if (!isLine5) continue;

          const band10 = Math.floor(e / 10);
          const isLine10 =
            band10 !== Math.floor(eR / 10) || band10 !== Math.floor(eD / 10);
          const alpha = isLine10 ? 0.36 : 0.16;

          const idx = (py * texSize + px) * 4;
          data[idx] = Math.round(data[idx] * (1 - alpha) + 124 * alpha);
          data[idx + 1] = Math.round(data[idx + 1] * (1 - alpha) + 102 * alpha);
          data[idx + 2] = Math.round(data[idx + 2] * (1 - alpha) + 74 * alpha);
        }
      }

      ctx.putImageData(img, 0, 0);

      // 3. Zonas culturales y paisajísticas reales (bodegas, Parque Miguel Delibes, La Isa)
      const toCanvasXY = (lon: number, lat: number): [number, number] => {
        const [x, z] = this.lonLatToXZ(lon, lat);
        const cx = ((x - minX) / (maxX - minX)) * texSize;
        const cy = ((z - minZ) / (maxZ - minZ)) * texSize;
        return [cx, cy];
      };

      for (const zone of this.data.zones) {
        if (!zone.polygon || zone.polygon.length < 3) continue;
        ctx.beginPath();
        zone.polygon.forEach(([lon, lat], idx) => {
          const [cx, cy] = toCanvasXY(lon, lat);
          if (idx === 0) ctx.moveTo(cx, cy);
          else ctx.lineTo(cx, cy);
        });
        ctx.closePath();

        if (zone.kind === 'winery_district') {
          ctx.fillStyle = 'rgba(166, 114, 74, 0.28)';
          ctx.strokeStyle = 'rgba(138, 86, 52, 0.48)';
        } else if (zone.kind === 'park') {
          ctx.fillStyle = 'rgba(118, 146, 102, 0.36)';
          ctx.strokeStyle = 'rgba(90, 118, 76, 0.45)';
        } else if (zone.kind === 'forest') {
          ctx.fillStyle = 'rgba(98, 128, 88, 0.34)';
          ctx.strokeStyle = 'rgba(76, 104, 68, 0.42)';
        } else {
          ctx.fillStyle = 'rgba(164, 152, 132, 0.25)';
          ctx.strokeStyle = 'rgba(128, 116, 98, 0.35)';
        }
        ctx.lineWidth = 1.4;
        ctx.fill();
        ctx.stroke();
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }

  // ---------------------------------------------------------------------------
  // Plazas reales (14 polígonos) drapeadas sobre el terreno
  // ---------------------------------------------------------------------------

  private buildSquares(scene: THREE.Scene): void {
    const squareGeos: THREE.BufferGeometry[] = [];
    const cPlazaMayor = new THREE.Color('#d8c7a4');
    const cPlazaStd = new THREE.Color('#cabba0');

    for (const sq of this.data.squares) {
      const shape = this.createShapeFromLonLat(sq.polygon, sq.holes);
      if (!shape) continue;

      const geo = new THREE.ShapeGeometry(shape, 4);
      geo.rotateX(-Math.PI / 2);

      const pos = geo.getAttribute('position');
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vz = pos.getZ(i);
        pos.setY(i, this.sampleHeightYFromXZ(vx, vz) + 0.35);
      }
      geo.computeVertexNormals();

      const isCentral =
        sq.name === 'Plaza Mayor' || sq.name === 'Atrio';
      squareGeos.push(
        prepareGeometryForMerge(geo, isCentral ? cPlazaMayor : cPlazaStd)
      );
      geo.dispose();
    }

    if (squareGeos.length > 0) {
      const merged = mergeGeometries(squareGeos, false);
      squareGeos.forEach((g) => g.dispose());
      if (merged) {
        const mat = new THREE.MeshStandardMaterial({
          vertexColors: true,
          roughness: 0.9,
          metalness: 0.02,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        });
        const mesh = new THREE.Mesh(merged, mat);
        mesh.receiveShadow = true;
        mesh.name = 'osm-squares';
        scene.add(mesh);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Red viaria real (517 segmentos) en cintas adaptadas al relieve
  // ---------------------------------------------------------------------------

  private buildStreets(scene: THREE.Scene): void {
    const mainRoadPositions: number[] = [];
    const pathPositions: number[] = [];

    const roadWidthByHighway: Record<string, number> = {
      secondary: 7.4,
      secondary_link: 6.2,
      tertiary: 5.8,
      unclassified: 4.8,
      residential: 4.4,
      living_street: 4.0,
      service: 3.4,
      pedestrian: 3.0,
      track: 2.6,
      footway: 1.7,
      steps: 1.8,
      path: 1.5,
    };

    const isMajorRoad = (hw: string) =>
      hw === 'secondary' ||
      hw === 'secondary_link' ||
      hw === 'tertiary' ||
      hw === 'residential' ||
      hw === 'living_street' ||
      hw === 'unclassified' ||
      hw === 'service';

    for (const st of this.data.streets) {
      if (!st.coords || st.coords.length < 2) continue;
      const halfW = (roadWidthByHighway[st.highway] ?? 2.8) * 0.5;
      const targetArr = isMajorRoad(st.highway)
        ? mainRoadPositions
        : pathPositions;
      const yLift = isMajorRoad(st.highway) ? 0.42 : 0.32;

      for (let i = 0; i < st.coords.length - 1; i++) {
        const [x0, z0] = this.lonLatToXZ(st.coords[i][0], st.coords[i][1]);
        const [x1, z1] = this.lonLatToXZ(
          st.coords[i + 1][0],
          st.coords[i + 1][1]
        );
        const dx = x1 - x0;
        const dz = z1 - z0;
        const dist = Math.hypot(dx, dz);
        if (dist < 0.25) continue;

        const nx = (-dz / dist) * halfW;
        const nz = (dx / dist) * halfW;

        const subSteps = Math.max(1, Math.ceil(dist / 16));
        for (let s = 0; s < subSteps; s++) {
          const tA = s / subSteps;
          const tB = (s + 1) / subSteps;
          const ax = x0 + dx * tA;
          const az = z0 + dz * tA;
          const bx = x0 + dx * tB;
          const bz = z0 + dz * tB;

          const aLx = ax + nx;
          const aLz = az + nz;
          const aRx = ax - nx;
          const aRz = az - nz;
          const bLx = bx + nx;
          const bLz = bz + nz;
          const bRx = bx - nx;
          const bRz = bz - nz;

          const aLy = this.sampleHeightYFromXZ(aLx, aLz) + yLift;
          const aRy = this.sampleHeightYFromXZ(aRx, aRz) + yLift;
          const bLy = this.sampleHeightYFromXZ(bLx, bLz) + yLift;
          const bRy = this.sampleHeightYFromXZ(bRx, bRz) + yLift;

          // Dos triángulos con normal hacia +Y
          targetArr.push(
            aLx,
            aLy,
            aLz,
            aRx,
            aRy,
            aRz,
            bLx,
            bLy,
            bLz,
            bLx,
            bLy,
            bLz,
            aRx,
            aRy,
            aRz,
            bRx,
            bRy,
            bRz
          );
        }
      }
    }

    const addRibbonMesh = (
      positions: number[],
      colorHex: number,
      name: string
    ) => {
      if (positions.length === 0) return;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(positions, 3)
      );
      geo.computeVertexNormals();
      const mat = new THREE.MeshStandardMaterial({
        color: colorHex,
        roughness: 0.94,
        metalness: 0.02,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -1.5,
        polygonOffsetUnits: -1.5,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.receiveShadow = true;
      mesh.name = name;
      scene.add(mesh);
    };

    addRibbonMesh(mainRoadPositions, 0xa39784, 'osm-roads-main');
    addRibbonMesh(pathPositions, 0xbea989, 'osm-roads-paths');
  }

  // ---------------------------------------------------------------------------
  // Hidrografía real (tramos abiertos de arroyo y pilones/balsas)
  // ---------------------------------------------------------------------------

  private buildWater(scene: THREE.Scene): void {
    const streamPositions: number[] = [];
    const poolGeos: THREE.BufferGeometry[] = [];
    const waterColor = new THREE.Color('#6a8e99');

    for (const wf of this.data.water) {
      if (wf.geometry === 'line' && !wf.culvert) {
        const coords = wf.coords as [number, number][];
        for (let i = 0; i < coords.length - 1; i++) {
          const [x0, z0] = this.lonLatToXZ(coords[i][0], coords[i][1]);
          const [x1, z1] = this.lonLatToXZ(coords[i + 1][0], coords[i + 1][1]);
          const dx = x1 - x0;
          const dz = z1 - z0;
          const dist = Math.hypot(dx, dz);
          if (dist < 0.2) continue;
          const halfW = 1.4;
          const nx = (-dz / dist) * halfW;
          const nz = (dx / dist) * halfW;
          const steps = Math.max(1, Math.ceil(dist / 14));
          for (let s = 0; s < steps; s++) {
            const tA = s / steps;
            const tB = (s + 1) / steps;
            const ax = x0 + dx * tA;
            const az = z0 + dz * tA;
            const bx = x0 + dx * tB;
            const bz = z0 + dz * tB;
            const yA = this.sampleHeightYFromXZ(ax, az) + 0.36;
            const yB = this.sampleHeightYFromXZ(bx, bz) + 0.36;
            streamPositions.push(
              ax + nx,
              yA,
              az + nz,
              ax - nx,
              yA,
              az - nz,
              bx + nx,
              yB,
              bz + nz,
              bx + nx,
              yB,
              bz + nz,
              ax - nx,
              yA,
              az - nz,
              bx - nx,
              yB,
              bz - nz
            );
          }
        }
      } else if (wf.geometry === 'polygon') {
        const coords = wf.coords as [number, number][];
        const shape = this.createShapeFromLonLat(coords);
        if (!shape) continue;
        const geo = new THREE.ShapeGeometry(shape, 2);
        geo.rotateX(-Math.PI / 2);
        const pos = geo.getAttribute('position');
        for (let i = 0; i < pos.count; i++) {
          pos.setY(
            i,
            this.sampleHeightYFromXZ(pos.getX(i), pos.getZ(i)) + 0.4
          );
        }
        geo.computeVertexNormals();
        poolGeos.push(prepareGeometryForMerge(geo, waterColor));
        geo.dispose();
      }
    }

    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x6a8e99,
      roughness: 0.35,
      metalness: 0.12,
      side: THREE.DoubleSide,
    });

    if (streamPositions.length > 0) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(streamPositions, 3)
      );
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, waterMat);
      mesh.name = 'osm-water-streams';
      scene.add(mesh);
    }

    if (poolGeos.length > 0) {
      const merged = mergeGeometries(poolGeos, false);
      poolGeos.forEach((g) => g.dispose());
      if (merged) {
        const mesh = new THREE.Mesh(merged, waterMat.clone());
        mesh.name = 'osm-water-pools';
        scene.add(mesh);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 1.690 edificios reales extruidos y fusionados por categoría (60 fps)
  // ---------------------------------------------------------------------------

  /**
   * NOTA DE RIGOR DOCUMENTAL SOBRE ALTURAS:
   * En OpenStreetMap solo 2 de los 1.690 edificios traen `building:levels`
   * (`way/232803865` Silo con 9 plantas y `way/445490345` con 2 plantas).
   * Todas las huellas en planta son 100 % reales de OSM; las alturas del resto
   * del caserío son extrusiones paramétricas orientativas por tipología (`building=*`)
   * y los volúmenes monumentales responden a proporciones documentadas en bibliografía.
   */
  private estimateBuildingHeight(b: OsmBuilding): number {
    if (b.id === 'rel/3126366') return 17.5; // Cuerpo principal de naves/cabecera de la Asunción
    if (b.id === SILO_BUILDING_ID) return (b.levels ?? 9) * 3.1; // 9 plantas reales en OSM (~28 m)
    if (
      b.id === 'way/455705133' ||
      b.id === 'way/452289827' ||
      b.id === 'way/453374981'
    ) {
      return 9.5; // Arcos históricos de la muralla
    }
    if (b.id === 'way/489118117') return 4.2; // Restos de muralla / arquería
    if (b.id === 'way/687435237' || b.id === 'way/232803864') return 8.8; // Ermitas
    if (CIVIL_HERITAGE_IDS.has(b.id)) return 10.2; // Casonas señoriales y Ayuntamiento
    if (b.levels && b.levels > 0) return b.levels * 3.2;

    const jitter = (hashString(b.id) - 0.5) * 1.4;
    switch (b.type) {
      case 'church':
      case 'chapel':
        return 10.0;
      case 'public':
      case 'commercial':
        return 7.8 + jitter * 0.5;
      case 'detached':
      case 'house':
      case 'residential':
      case 'semidetached_house':
      case 'terrace':
        return 6.8 + jitter;
      case 'warehouse':
      case 'industrial':
      case 'barn':
      case 'farm':
        return 5.4 + jitter * 0.6;
      case 'farm_auxiliary':
      case 'shed':
      case 'garage':
      case 'roof':
      case 'service':
        return 3.7 + jitter * 0.45;
      case 'ruins':
        return 2.4 + jitter * 0.3;
      default:
        return 6.2 + jitter;
    }
  }

  private buildBuildings(scene: THREE.Scene): void {
    const commonWallGeos: THREE.BufferGeometry[] = [];
    const commonRoofGeos: THREE.BufferGeometry[] = [];
    const monumentWallGeos: THREE.BufferGeometry[] = [];
    const monumentRoofGeos: THREE.BufferGeometry[] = [];
    const civilHeritageWallGeos: THREE.BufferGeometry[] = [];
    const civilHeritageRoofGeos: THREE.BufferGeometry[] = [];

    const tmpColor = new THREE.Color();

    for (const b of this.data.buildings) {
      const shape = this.createShapeFromLonLat(b.polygon, b.holes);
      if (!shape) continue;

      // Cota mínima y máxima bajo la huella real para evitar esquinas flotantes en ladera
      let minGroundY = Infinity;
      let maxGroundY = -Infinity;
      for (const [lon, lat] of b.polygon) {
        const gy = this.sampleHeightYFromLonLat(lon, lat);
        if (gy < minGroundY) minGroundY = gy;
        if (gy > maxGroundY) maxGroundY = gy;
      }
      if (!Number.isFinite(minGroundY)) continue;

      const baseY = minGroundY - 1.4;
      const height = this.estimateBuildingHeight(b);
      const wallDepth = Math.max(2.0, maxGroundY - baseY + height);
      const roofThickness = b.type === 'silo' ? 0.8 : 0.95;

      // Caso especial: Silo (malla separada para atenuar en épocas pre-contemporáneas)
      if (b.id === SILO_BUILDING_ID) {
        const siloGeo = new THREE.ExtrudeGeometry(shape, {
          depth: wallDepth,
          bevelEnabled: false,
          curveSegments: 1,
        });
        siloGeo.rotateX(-Math.PI / 2);
        siloGeo.translate(0, baseY, 0);
        siloGeo.computeVertexNormals();
        const siloMat = new THREE.MeshStandardMaterial({
          color: 0xd4cebe,
          roughness: 0.82,
          metalness: 0.04,
          transparent: true,
          opacity: 1,
        });
        const siloMesh = new THREE.Mesh(siloGeo, siloMat);
        siloMesh.castShadow = true;
        siloMesh.receiveShadow = true;
        siloMesh.name = 'building-silo';
        scene.add(siloMesh);
        this.siloMesh = siloMesh;
        continue;
      }

      const wallGeo = new THREE.ExtrudeGeometry(shape, {
        depth: wallDepth,
        bevelEnabled: false,
        curveSegments: 1,
      });
      wallGeo.rotateX(-Math.PI / 2);
      wallGeo.translate(0, baseY, 0);

      // Tapa de tejado en teja árabe / bronce
      const roofGeo = new THREE.ExtrudeGeometry(shape, {
        depth: roofThickness,
        bevelEnabled: true,
        bevelThickness: 0.35,
        bevelSize: 0.15,
        bevelSegments: 1,
        curveSegments: 1,
      });
      roofGeo.rotateX(-Math.PI / 2);
      roofGeo.translate(0, baseY + wallDepth, 0);

      const hVal = hashString(b.id);

      if (MEDIEVAL_MONUMENT_IDS.has(b.id)) {
        // Piedra caliza dorada destacada para Iglesia, Arcos y Ermitas
        tmpColor.setHSL(0.105, 0.44, 0.77 + (hVal - 0.5) * 0.04);
        monumentWallGeos.push(prepareGeometryForMerge(wallGeo, tmpColor));
        tmpColor.setHSL(0.055, 0.48, 0.42);
        monumentRoofGeos.push(prepareGeometryForMerge(roofGeo, tmpColor));
      } else if (CIVIL_HERITAGE_IDS.has(b.id)) {
        // Casonas señoriales del s. XVI y Ayuntamiento
        tmpColor.setHSL(0.1, 0.38, 0.74 + (hVal - 0.5) * 0.04);
        civilHeritageWallGeos.push(prepareGeometryForMerge(wallGeo, tmpColor));
        tmpColor.setHSL(0.045, 0.5, 0.38);
        civilHeritageRoofGeos.push(prepareGeometryForMerge(roofGeo, tmpColor));
      } else {
        // Caserío común: caliza cálida con sutil variación por parcela + teja árabe
        const isAux =
          b.type === 'farm_auxiliary' ||
          b.type === 'shed' ||
          b.type === 'garage' ||
          b.type === 'warehouse' ||
          b.type === 'industrial' ||
          b.type === 'ruins';
        if (isAux) {
          tmpColor.setHSL(
            0.095 + (hVal - 0.5) * 0.02,
            0.22,
            0.73 + (hVal - 0.5) * 0.07
          );
          commonWallGeos.push(prepareGeometryForMerge(wallGeo, tmpColor));
          tmpColor.setHSL(
            0.058 + (hVal - 0.5) * 0.02,
            0.3,
            0.47 + (hVal - 0.5) * 0.08
          );
          commonRoofGeos.push(prepareGeometryForMerge(roofGeo, tmpColor));
        } else {
          tmpColor.setHSL(
            0.098 + (hVal - 0.5) * 0.02,
            0.28,
            0.81 + (hVal - 0.5) * 0.07
          );
          commonWallGeos.push(prepareGeometryForMerge(wallGeo, tmpColor));
          tmpColor.setHSL(
            0.046 + (hVal - 0.5) * 0.025,
            0.46,
            0.44 + (hVal - 0.5) * 0.09
          );
          commonRoofGeos.push(prepareGeometryForMerge(roofGeo, tmpColor));
        }
      }

      wallGeo.dispose();
      roofGeo.dispose();
    }

    const addMergedGroup = (
      geos: THREE.BufferGeometry[],
      roughness: number,
      metalness: number,
      name: string,
      castShadow: boolean
    ) => {
      if (geos.length === 0) return;
      const merged = mergeGeometries(geos, false);
      geos.forEach((g) => g.dispose());
      if (!merged) return;
      merged.computeVertexNormals();
      const mat = new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness,
        metalness,
      });
      const mesh = new THREE.Mesh(merged, mat);
      mesh.castShadow = castShadow;
      mesh.receiveShadow = true;
      mesh.name = name;
      scene.add(mesh);
    };

    addMergedGroup(commonWallGeos, 0.88, 0.02, 'buildings-common-walls', true);
    addMergedGroup(commonRoofGeos, 0.84, 0.03, 'buildings-common-roofs', false);
    addMergedGroup(
      monumentWallGeos,
      0.76,
      0.06,
      'buildings-monuments-walls',
      true
    );
    addMergedGroup(
      monumentRoofGeos,
      0.78,
      0.05,
      'buildings-monuments-roofs',
      false
    );
    addMergedGroup(
      civilHeritageWallGeos,
      0.8,
      0.04,
      'buildings-civil-walls',
      true
    );
    addMergedGroup(
      civilHeritageRoofGeos,
      0.8,
      0.04,
      'buildings-civil-roofs',
      false
    );

    // Volumen escalonado de la Torre Plateresca de Diego de Siloé (post-1527)
    // situado en la coordenada real OSM `node/6349639311` (`42.131637, -3.975737`)
    this.buildChurchTowerVolume(scene);
  }

  private buildChurchTowerVolume(scene: THREE.Scene): void {
    const towerLm = this.data.landmarks.find(
      (l) => l.slug === 'torre-asuncion'
    );
    const [tx, tz] = towerLm
      ? this.lonLatToXZ(towerLm.lon, towerLm.lat)
      : [-22.4, 1.7];
    const groundY = this.sampleHeightYFromXZ(tx, tz);

    const group = new THREE.Group();
    group.position.set(tx, groundY - 1.0, tz);
    group.name = 'torre-asuncion-post1527';

    const stoneMat = new THREE.MeshStandardMaterial({
      color: 0xeed59e,
      roughness: 0.72,
      metalness: 0.08,
    });
    const corniceMat = new THREE.MeshStandardMaterial({
      color: 0xd9ba7c,
      roughness: 0.7,
      metalness: 0.1,
    });
    const bronzeMat = new THREE.MeshStandardMaterial({
      color: 0x8f6b36,
      roughness: 0.45,
      metalness: 0.55,
    });

    // Cuerpo 1 (pórtico triunfal de Siloé)
    const tier1 = new THREE.Mesh(new THREE.BoxGeometry(10.5, 13.5, 10.5), stoneMat);
    tier1.position.y = 6.75;
    tier1.castShadow = true;
    tier1.receiveShadow = true;
    group.add(tier1);

    const c1 = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.9, 11.4), corniceMat);
    c1.position.y = 13.7;
    group.add(c1);

    // Cuerpo 2 (plateresco, Siloé / Salas)
    const tier2 = new THREE.Mesh(new THREE.BoxGeometry(9.6, 10.5, 9.6), stoneMat);
    tier2.position.y = 19.2;
    tier2.castShadow = true;
    tier2.receiveShadow = true;
    group.add(tier2);

    const c2 = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.85, 10.5), corniceMat);
    c2.position.y = 24.7;
    group.add(c2);

    // Cuerpo 3 (campanario de Juan de Salas)
    const tier3 = new THREE.Mesh(new THREE.BoxGeometry(8.6, 8.8, 8.6), stoneMat);
    tier3.position.y = 29.4;
    tier3.castShadow = true;
    group.add(tier3);

    const c3 = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.8, 9.4), corniceMat);
    c3.position.y = 34.0;
    group.add(c3);

    // Linterna octogonal y cúpula de Domingo de Ondategui (1759)
    const lantern = new THREE.Mesh(
      new THREE.CylinderGeometry(3.4, 3.6, 5.4, 8),
      stoneMat
    );
    lantern.position.y = 37.0;
    lantern.castShadow = true;
    group.add(lantern);

    const cupola = new THREE.Mesh(
      new THREE.SphereGeometry(3.3, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.55),
      corniceMat
    );
    cupola.position.y = 39.6;
    group.add(cupola);

    const spire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.28, 3.2, 6),
      bronzeMat
    );
    spire.position.y = 43.8;
    group.add(spire);

    scene.add(group);
    this.towerGroup = group;
  }

  // ---------------------------------------------------------------------------
  // Traza esquemática de referencia entre las 3 puertas medievales conservadas
  // (Nota: OSM no vectoriza `barrier=city_wall`; esta línea solo vincula
  //  visualmente los 3 arcos verificados en época medieval).
  // ---------------------------------------------------------------------------

  private buildMedievalWallHint(scene: THREE.Scene): void {
    const slugs = ['arco-fuente', 'arco-costana', 'arco-vega'];
    const anchorPts: THREE.Vector3[] = [];

    for (const s of slugs) {
      const lm = this.data.landmarks.find((l) => l.slug === s);
      if (!lm) continue;
      const [x, z] = this.lonLatToXZ(lm.lon, lm.lat);
      anchorPts.push(
        new THREE.Vector3(x, this.sampleHeightYFromXZ(x, z) + 2.2, z)
      );
    }

    if (anchorPts.length < 3) return;

    const curve = new THREE.CatmullRomCurve3(anchorPts, true, 'centripetal', 0.45);
    const sampled = curve.getPoints(96).map((p) => {
      p.y = this.sampleHeightYFromXZ(p.x, p.z) + 1.4;
      return p;
    });

    const geo = new THREE.BufferGeometry().setFromPoints(sampled);
    const mat = new THREE.LineDashedMaterial({
      color: 0xa66e2c,
      dashSize: 10,
      gapSize: 6,
      transparent: true,
      opacity: 0.78,
    });
    const line = new THREE.Line(geo, mat);
    line.computeLineDistances();
    line.name = 'medieval-perimeter-reference';
    scene.add(line);
    this.medievalWallHint = line;
  }

  // ---------------------------------------------------------------------------
  // Pines 3D interactivos de los 25 hitos patrimoniales verificados
  // ---------------------------------------------------------------------------

  private buildLandmarkPins(scene: THREE.Scene): void {
    const primarySlugs = new Set([
      'iglesia-asuncion',
      'torre-asuncion',
      'plaza-mayor',
      'ayuntamiento',
      'arco-fuente',
      'arco-costana',
      'arco-vega',
      'casa-cordon',
      'casa-inquisidor',
      'silo',
    ]);

    for (const lm of this.data.landmarks) {
      const [x, z] = this.lonLatToXZ(lm.lon, lm.lat);
      const groundY = this.sampleHeightYFromXZ(x, z);
      const meta = LANDMARK_EPOCHS[lm.slug] ?? {
        primary: 'moderna' as SpecificEpoch,
        epochs: ['moderna' as SpecificEpoch],
      };

      const isPrimary = primarySlugs.has(lm.slug);
      let roofOffset = isPrimary ? 13 : 8;
      if (lm.slug === 'torre-asuncion') roofOffset = 46;
      else if (lm.slug === 'iglesia-asuncion') roofOffset = 22;
      else if (lm.slug === 'silo') roofOffset = 31;
      else if (lm.slug === 'plaza-mayor') roofOffset = 4;

      const pinHeight = isPrimary ? 15 : 10;
      const baseColor = EPOCH_PIN_COLORS[meta.primary];

      const group = new THREE.Group();
      group.position.set(x, groundY + roofOffset, z);
      group.name = `pin-${lm.slug}`;

      // Mástil estilizado en bronce
      const stemGeo = new THREE.CylinderGeometry(0.32, 0.22, pinHeight, 8);
      const stemMat = new THREE.MeshStandardMaterial({
        color: 0x8f6b36,
        roughness: 0.45,
        metalness: 0.65,
      });
      const stemMesh = new THREE.Mesh(stemGeo, stemMat);
      stemMesh.position.y = pinHeight * 0.5;
      group.add(stemMesh);

      // Cabeza facetada de bronce/oro viejo
      const headRadius = isPrimary ? 3.2 : 2.2;
      const headGeo = new THREE.OctahedronGeometry(headRadius, 0);
      const headMat = new THREE.MeshStandardMaterial({
        color: baseColor,
        emissive: baseColor,
        emissiveIntensity: 0.22,
        roughness: 0.3,
        metalness: 0.55,
      });
      const headMesh = new THREE.Mesh(headGeo, headMat);
      headMesh.position.y = pinHeight + headRadius * 0.9;
      headMesh.scale.set(1, 1.32, 1);
      group.add(headMesh);

      // Halo circular interactivo
      const haloGeo = new THREE.RingGeometry(
        headRadius * 1.15,
        headRadius * 1.65,
        24
      );
      haloGeo.rotateX(-Math.PI / 2);
      const haloMat = new THREE.MeshBasicMaterial({
        color: baseColor,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
      });
      const haloMesh = new THREE.Mesh(haloGeo, haloMat);
      haloMesh.position.y = 0.6;
      group.add(haloMesh);

      // Esfera invisible generosa para facilitar el clic/táctil con Raycaster
      const hitGeo = new THREE.SphereGeometry(isPrimary ? 8.5 : 6.2, 10, 10);
      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.position.y = pinHeight + headRadius * 0.8;
      hitMesh.userData = { slug: lm.slug };
      group.add(hitMesh);

      scene.add(group);

      const hit: SceneLandmarkHit = {
        slug: lm.slug,
        name: lm.name,
        category: lm.category,
        epoch: meta.primary,
        epochs: meta.epochs,
        osmId: lm.osm_id,
        eleM: lm.ele_m,
        monumentModelId: meta.modelId,
        landmark: lm,
      };

      this.pins.push({
        landmark: lm,
        hit,
        group,
        hitMesh,
        headMesh,
        haloMesh,
        stemMesh,
        baseWorldPos: new THREE.Vector3(x, groundY + Math.min(roofOffset, 18), z),
        isPrimary,
      });
      this.pinHitMeshes.push(hitMesh);
    }
  }

  // ---------------------------------------------------------------------------
  // Filtrado por época histórica
  // ---------------------------------------------------------------------------

  private applyEpochVisibility(): void {
    const isMedievalView =
      this.currentEpoch === 'medieval' || this.pre1527Override;

    // En vista medieval / pre-1527 ocultamos la torre renacentista de Siloé (1527)
    if (this.towerGroup) {
      this.towerGroup.visible = !isMedievalView;
    }

    // Resaltar el perímetro de referencia de los arcos medievales en época medieval
    if (this.medievalWallHint) {
      this.medievalWallHint.visible =
        isMedievalView || this.currentEpoch === 'todas';
      const lineMat = this.medievalWallHint.material as THREE.LineDashedMaterial;
      lineMat.opacity = isMedievalView ? 0.88 : 0.28;
    }

    // Atenuar el Silo del siglo XX en épocas anteriores
    if (this.siloMesh) {
      const siloMat = this.siloMesh.material as THREE.MeshStandardMaterial;
      const isPreContemporary =
        this.currentEpoch === 'medieval' ||
        this.currentEpoch === 'siglo-xvi' ||
        this.currentEpoch === 'moderna';
      siloMat.opacity = isPreContemporary ? 0.25 : 1.0;
      this.siloMesh.visible = !isMedievalView;
    }

    // Mostrar/filtrar pines interactivos según la época elegida
    for (const pin of this.pins) {
      let visible =
        this.currentEpoch === 'todas' ||
        pin.hit.epochs.includes(this.currentEpoch);
      if (isMedievalView && pin.landmark.slug === 'torre-asuncion') {
        visible = false;
      }
      pin.group.visible = visible;
    }

    this.updatePinHighlights();
  }

  private updatePinHighlights(): void {
    for (const pin of this.pins) {
      const isSelected = pin.landmark.slug === this.selectedSlug;
      const isHovered = pin.landmark.slug === this.hoveredSlug;
      const headMat = pin.headMesh.material as THREE.MeshStandardMaterial;
      const haloMat = pin.haloMesh.material as THREE.MeshBasicMaterial;

      if (isSelected) {
        headMat.emissiveIntensity = 0.75;
        pin.headMesh.scale.set(1.35, 1.75, 1.35);
        haloMat.opacity = 0.92;
      } else if (isHovered) {
        headMat.emissiveIntensity = 0.55;
        pin.headMesh.scale.set(1.2, 1.55, 1.2);
        haloMat.opacity = 0.8;
      } else {
        headMat.emissiveIntensity = 0.22;
        pin.headMesh.scale.set(1, 1.32, 1);
        haloMat.opacity = 0.48;
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Utilidad de polígonos OSM -> THREE.Shape
  // ---------------------------------------------------------------------------

  private createShapeFromLonLat(
    ring: [number, number][],
    holes?: [number, number][][]
  ): THREE.Shape | null {
    const outerPts = this.cleanLonLatRingTo2D(ring);
    if (outerPts.length < 3) return null;

    const shape = new THREE.Shape(outerPts);
    if (holes && holes.length > 0) {
      for (const holeRing of holes) {
        const holePts = this.cleanLonLatRingTo2D(holeRing);
        if (holePts.length >= 3) {
          shape.holes.push(new THREE.Path(holePts));
        }
      }
    }
    return shape;
  }

  private cleanLonLatRingTo2D(ring: [number, number][]): THREE.Vector2[] {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i < ring.length; i++) {
      const [lon, lat] = ring[i];
      const xEast = (lon - this.originLon) * this.metersPerDegLon;
      const yNorth = (lat - this.originLat) * this.metersPerDegLat;
      if (pts.length > 0) {
        const prev = pts[pts.length - 1];
        if (Math.hypot(xEast - prev.x, yNorth - prev.y) < 0.05) continue;
      }
      pts.push(new THREE.Vector2(xEast, yNorth));
    }
    if (
      pts.length > 1 &&
      pts[0].distanceTo(pts[pts.length - 1]) < 0.05
    ) {
      pts.pop();
    }
    return pts;
  }

  // ---------------------------------------------------------------------------
  // Animación de cámara e interacción
  // ---------------------------------------------------------------------------

  private startCameraAnimation(
    endPos: THREE.Vector3,
    endTarget: THREE.Vector3,
    durationMs: number
  ): void {
    if (!this.camera || !this.controls) return;
    if (this.reducedMotion) {
      this.camera.position.copy(endPos);
      this.controls.target.copy(endTarget);
      this.controls.update();
      this.cameraAnim = null;
      return;
    }

    this.cameraAnim = {
      startPos: this.camera.position.clone(),
      endPos,
      startTarget: this.controls.target.clone(),
      endTarget,
      startTime: performance.now(),
      durationMs,
    };
  }

  private readonly handleControlsStart = (): void => {
    this.cameraAnim = null;
  };

  private readonly handleResize = (): void => {
    if (!this.renderer || !this.camera || this.disposed) return;
    const width = Math.max(this.container.clientWidth, 1);
    const height = Math.max(this.container.clientHeight, 1);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private readonly handleVisibilityChange = (): void => {
    if (this.disposed) return;
    if (document.hidden) {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    } else if (this.rafId === null) {
      this.clock.getDelta();
      this.animate();
    }
  };

  private pickLandmarkAtEvent(event: PointerEvent): PinRecord | null {
    if (!this.renderer || !this.camera) return null;
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;

    this.pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const visibleHits = this.pins
      .filter((p) => p.group.visible)
      .map((p) => p.hitMesh);
    const intersects = this.raycaster.intersectObjects(visibleHits, false);
    if (intersects.length === 0) return null;

    const slug = intersects[0].object.userData?.slug as string | undefined;
    if (!slug) return null;
    return this.pins.find((p) => p.landmark.slug === slug) ?? null;
  }

  private readonly handlePointerMove = (event: PointerEvent): void => {
    if (!this.renderer || this.disposed) return;
    const pin = this.pickLandmarkAtEvent(event);
    const nextSlug = pin ? pin.landmark.slug : null;

    if (nextSlug !== this.hoveredSlug) {
      this.hoveredSlug = nextSlug;
      this.renderer.domElement.style.cursor = pin ? 'pointer' : 'grab';
      this.updatePinHighlights();

      if (this.onHoverLandmark) {
        if (pin) {
          const rect = this.renderer.domElement.getBoundingClientRect();
          this.onHoverLandmark({
            ...pin.hit,
            screenPosition: {
              x: event.clientX - rect.left,
              y: event.clientY - rect.top,
            },
          });
        } else {
          this.onHoverLandmark(null);
        }
      }
    }
  };

  private readonly handlePointerDown = (event: PointerEvent): void => {
    this.isPointerDown = true;
    this.pointerDownPos = { x: event.clientX, y: event.clientY };
    if (this.renderer && !this.hoveredSlug) {
      this.renderer.domElement.style.cursor = 'grabbing';
    }
  };

  private readonly handlePointerUp = (event: PointerEvent): void => {
    if (!this.isPointerDown) return;
    this.isPointerDown = false;
    if (this.renderer) {
      this.renderer.domElement.style.cursor = this.hoveredSlug
        ? 'pointer'
        : 'grab';
    }

    const moved = Math.hypot(
      event.clientX - this.pointerDownPos.x,
      event.clientY - this.pointerDownPos.y
    );
    if (moved > 5) return;

    const pin = this.pickLandmarkAtEvent(event);
    if (pin && this.renderer) {
      this.selectedSlug = pin.landmark.slug;
      this.updatePinHighlights();
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.onSelectLandmark?.({
        ...pin.hit,
        screenPosition: {
          x: event.clientX - rect.left,
          y: event.clientY - rect.top,
        },
      });
    }
  };

  private readonly handlePointerLeave = (): void => {
    this.isPointerDown = false;
    if (this.hoveredSlug !== null) {
      this.hoveredSlug = null;
      this.updatePinHighlights();
      this.onHoverLandmark?.(null);
    }
  };

  // ---------------------------------------------------------------------------
  // Bucle principal de renderizado
  // ---------------------------------------------------------------------------

  private readonly animate = (): void => {
    if (this.disposed || document.hidden) return;
    this.rafId = requestAnimationFrame(this.animate);

    const elapsed = this.clock.getElapsedTime();

    if (this.cameraAnim && this.camera && this.controls) {
      const progress = Math.min(
        1,
        (performance.now() - this.cameraAnim.startTime) /
          this.cameraAnim.durationMs
      );
      const eased = easeInOutCubic(progress);
      this.camera.position.lerpVectors(
        this.cameraAnim.startPos,
        this.cameraAnim.endPos,
        eased
      );
      this.controls.target.lerpVectors(
        this.cameraAnim.startTarget,
        this.cameraAnim.endTarget,
        eased
      );
      if (progress >= 1) {
        this.cameraAnim = null;
      }
    }

    // Pulso muy sutil en pines visibles (desactivado si prefers-reduced-motion)
    if (!this.reducedMotion) {
      for (let i = 0; i < this.pins.length; i++) {
        const pin = this.pins[i];
        if (!pin.group.visible) continue;
        pin.headMesh.rotation.y = elapsed * 0.75 + i * 0.4;
        const pulse = 1 + Math.sin(elapsed * 2.2 + i) * 0.08;
        pin.haloMesh.scale.set(pulse, pulse, 1);
      }
    }

    this.controls?.update();
    if (this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }
  };
}
