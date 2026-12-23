import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type {
  MonumentAnnotation,
  MonumentDetailSceneController,
  MonumentDetailSceneOptions,
  MonumentModelId,
  ProjectedAnnotation,
  WebGLStatus,
} from './types';
import {
  checkWebGLSupport,
  createCobblestoneTexture,
  createCompassPedestalTexture,
  createLimestoneAshlarTexture,
  createRubbleTapialTexture,
  createTerracottaRoofTexture,
  disposeObject3D,
  prefersReducedMotion,
} from './webglUtils';

interface ModelSpec {
  defaultCameraPos: [number, number, number];
  defaultTarget: [number, number, number];
  pedestalRadius: number;
  minDistance: number;
  maxDistance: number;
  annotations: MonumentAnnotation[];
}

const MODEL_SPECS: Record<MonumentModelId, ModelSpec> = {
  'iglesia-asuncion': {
    defaultCameraPos: [-40, 26, 44],
    defaultTarget: [-2, 12, -1],
    pedestalRadius: 34,
    minDistance: 16,
    maxDistance: 115,
    annotations: [
      {
        id: 'torre-siloe',
        title: 'Torre plateresca de Diego de Siloé y Juan de Salas',
        period: '1527–1534 (Renacimiento)',
        summary:
          'Contratada a Diego de Siloé en diciembre de 1527 y continuada por su discípulo Juan de Salas (sentencia de 1533 y acuerdo de 1534). Su base abierta actúa como pórtico triunfal.',
        sourceNote: 'Huidobro y Serna (1923); Zalama Rodríguez (1990)',
        worldPosition: [-22.5, 21.5, 0],
        cameraOffset: [-24, 9, 26],
        visibleInPre1527: false,
      },
      {
        id: 'linterna-1759',
        title: 'Linterna octogonal y cúpula',
        period: '1759 (Barroco clasicista)',
        summary:
          'Remate ochavado trazado y reconstruido por el maestro cantero Domingo de Ondategui tras los daños causados por el terremoto de Lisboa de 1755.',
        sourceNote: 'Documentación parroquial; Payo Hernanz',
        worldPosition: [-22.5, 36.2, 0],
        cameraOffset: [-18, 6, 20],
        visibleInPre1527: false,
      },
      {
        id: 'fachada-1507',
        title: 'Fachada occidental anterior a 1527 (recreación de 1507)',
        period: 'Hacia 1507 (estancia de Juana I)',
        summary:
          'Hipótesis artística del cierre gótico occidental antes del contrato de la torre plateresca con Diego de Siloé (1527), tal como pudo contemplarlo la corte en otoño de 1507.',
        sourceNote: 'Recreación artística orientativa (sin traza pre-1527 conservada)',
        worldPosition: [-16.8, 10.5, 0],
        cameraOffset: [-22, 8, 18],
        visibleInPre1527: true,
        onlyInPre1527: true,
      },
      {
        id: 'cabecera-1491',
        title: 'Cabecera poligonal y crucero tardogótico',
        period: 'Hacia 1491 (Tardogótico)',
        summary:
          'Gran ampliación oriental con capilla mayor poligonal saliente, capillas laterales y bóvedas de crucería compleja. En su interior se alza el retablo mayor barroco (desde 1717).',
        sourceNote: 'JCYL Ficha 3319; Vicente Lampérez (1920)',
        worldPosition: [18.5, 16.2, 0],
        cameraOffset: [22, 11, 22],
        visibleInPre1527: true,
      },
      {
        id: 'naves-xiii',
        title: 'Cuerpo de tres naves escalonadas',
        period: 'Siglos XIII–XIV (Gótico inicial)',
        summary:
          'Núcleo medieval más antiguo del templo, con nave central más elevada y contrafuertes exteriores. En el interior alberga el trascoro con las tablas atribuidas a Pedro Berruguete.',
        sourceNote: 'JCYL Ficha 3319; Lampérez (1920)',
        worldPosition: [-3.5, 13.8, 8.8],
        cameraOffset: [-8, 12, 26],
        visibleInPre1527: true,
      },
      {
        id: 'portada-norte',
        title: 'Portada norte (lado del Evangelio)',
        period: 'Fines s. XV – inicios s. XVI',
        summary:
          'Portada tardogótica flamígera abierta en el brazo norte del crucero, atribuida estilísticamente al círculo de Simón de Colonia.',
        sourceNote: 'JCYL Ficha 3319 (atribución estilística)',
        worldPosition: [8.0, 7.6, -13.5],
        cameraOffset: [10, 8, -22],
        visibleInPre1527: true,
      },
      {
        id: 'claustro-xv',
        title: 'Claustro gótico adosado',
        period: 'Siglo XV',
        summary:
          'Levantado en el costado norte con galerías abovedadas y arquerías en torno al patio interior, conservado parcialmente tras reformas posteriores.',
        sourceNote: 'JCYL Ficha 3319; Lampérez (1920)',
        worldPosition: [-5.5, 6.2, -16.5],
        cameraOffset: [-16, 15, -26],
        visibleInPre1527: true,
      },
    ],
  },
  'arco-fuente': {
    defaultCameraPos: [15, 11, 20],
    defaultTarget: [0, 5.2, 0],
    pedestalRadius: 17,
    minDistance: 9,
    maxDistance: 58,
    annotations: [
      {
        id: 'arco-fuente-dovelas',
        title: 'Arco de medio punto en sillería',
        period: 'Baja Edad Media (BIC 1949)',
        summary:
          'Puerta noreste de la cerca urbana, salida hacia el antiguo camino de Burgos y la cañada trashumante, labrada en sillería caliza con dovelas regulares.',
        sourceNote: 'Ayuntamiento de Santa María del Campo; Decreto 22/04/1949',
        worldPosition: [0, 4.9, 3.2],
        cameraOffset: [6, 4.5, 13],
        visibleInPre1527: true,
      },
      {
        id: 'arco-fuente-carcel',
        title: 'Cuerpo superior: antigua cárcel concejil',
        period: 'Edades Media y Moderna',
        summary:
          'Estancia fortificada de planta cuadrada sobre el paso abovedado, con ventanucos enrejados y alero de teja árabe; desempeñó funciones de cárcel del concejo.',
        sourceNote: 'Historiografía local; Ayuntamiento de Santa María del Campo',
        worldPosition: [0, 8.6, 2.8],
        cameraOffset: [10, 5, 13],
        visibleInPre1527: true,
      },
      {
        id: 'arco-fuente-lienzo',
        title: 'Lienzos de mampostería y tapial',
        period: 'Cerca bajomedieval',
        summary:
          'Arranques laterales de la muralla urbana de control fiscal y defensivo, combinando mampostería irregular y cajones de tapial.',
        sourceNote: 'CastillosNet; MonumentalNet',
        worldPosition: [7.6, 4.6, 0.5],
        cameraOffset: [11, 6, 12],
        visibleInPre1527: true,
      },
    ],
  },
  'arco-costana': {
    defaultCameraPos: [-15, 11, 20],
    defaultTarget: [0, 5.4, 0],
    pedestalRadius: 17,
    minDistance: 9,
    maxDistance: 58,
    annotations: [
      {
        id: 'arco-costana-puerta',
        title: 'Puerta occidental de la Costana',
        period: 'Baja Edad Media (BIC 1949)',
        summary:
          'Acceso en el flanco oeste de la villa con arco de medio punto exterior en sillería y paso profundo de muros gruesos sobre calzada empedrada.',
        sourceNote: 'Ayuntamiento de Santa María del Campo; CastillosNet',
        worldPosition: [0, 4.5, 3.1],
        cameraOffset: [-6, 4.5, 13],
        visibleInPre1527: true,
      },
      {
        id: 'arco-costana-escudo',
        title: 'Escudo heráldico picado (duque de Lerma, 1608)',
        period: 'Siglo XVII (1608)',
        summary:
          'Labra heráldica colocada sobre la puerta en tiempo del duque de Lerma y evocada por la memoria histórica del rechazo vecinal a la pérdida de su condición de behetría libre.',
        sourceNote:
          'Averiguaciones de venta al duque de Lerma (AGS, 1607–1608); Ayuntamiento de Santa María del Campo',
        worldPosition: [0, 7.4, 3.25],
        cameraOffset: [0, 3.5, 11],
        visibleInPre1527: true,
      },
      {
        id: 'arco-costana-almenas',
        title: 'Coronamiento almenado',
        period: 'Baja Edad Media',
        summary:
          'Restos de almenas prismáticas de sillería que rematan el cuerpo defensivo de la puerta.',
        sourceNote: 'Ayuntamiento de Santa María del Campo',
        worldPosition: [2.8, 10.2, 2.6],
        cameraOffset: [10, 6.5, 13],
        visibleInPre1527: true,
      },
    ],
  },
  'arco-vega': {
    defaultCameraPos: [16, 11.5, 21],
    defaultTarget: [0, 5.5, 0],
    pedestalRadius: 18,
    minDistance: 9,
    maxDistance: 60,
    annotations: [
      {
        id: 'arco-vega-arco',
        title: 'Arco de la Vega o de Negrillos',
        period: 'Baja Edad Media (BIC 1949)',
        summary:
          'Tercer acceso conservado de la cerca, abierto hacia la vega meridional y vinculado históricamente al paso de la cañada ganadera.',
        sourceNote: 'Ayuntamiento de Santa María del Campo; OSM way/453374981',
        worldPosition: [0, 4.6, 3.4],
        cameraOffset: [5, 4.5, 14],
        visibleInPre1527: true,
      },
      {
        id: 'arco-vega-contrafuertes',
        title: 'Contrafuertes defensivos laterales',
        period: 'Baja Edad Media',
        summary:
          'Estribos macizos de sillería que refuerzan los empujes del arco y flanquean el acceso empedrado.',
        sourceNote: 'Documentación fotográfica Wikimedia Commons',
        worldPosition: [-4.6, 4.0, 3.7],
        cameraOffset: [-11, 5.5, 12],
        visibleInPre1527: true,
      },
      {
        id: 'arco-vega-torreon',
        title: 'Cuerpo superior almenado (tradición de las Behetrías)',
        period: 'Baja Edad Media',
        summary:
          'Torreón defensivo coronado de almenas sobre la puerta; la tradición histórica local asocia su cámara superior con la custodia del archivo de las Behetrías.',
        sourceNote: 'Historiografía local (tradición documentada)',
        worldPosition: [0, 9.8, 2.8],
        cameraOffset: [11, 6.5, 13],
        visibleInPre1527: true,
      },
    ],
  },
};

interface AnnotationMarker {
  annotation: MonumentAnnotation;
  mesh: THREE.Mesh;
  ring: THREE.Mesh;
  hitMesh: THREE.Mesh;
}

interface DetailCameraAnim {
  startPos: THREE.Vector3;
  endPos: THREE.Vector3;
  startTarget: THREE.Vector3;
  endTarget: THREE.Vector3;
  startTime: number;
  durationMs: number;
}

interface StudioMaterials {
  ashlar: THREE.MeshStandardMaterial;
  ashlarLight: THREE.MeshStandardMaterial;
  ashlarDark: THREE.MeshStandardMaterial;
  rubble: THREE.MeshStandardMaterial;
  roof: THREE.MeshStandardMaterial;
  cobble: THREE.MeshStandardMaterial;
  oak: THREE.MeshStandardMaterial;
  iron: THREE.MeshStandardMaterial;
  bronze: THREE.MeshStandardMaterial;
  windowDark: THREE.MeshStandardMaterial;
  foliage: THREE.MeshStandardMaterial;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Motor 3D Parte 2 (Opción C): Maquetas arquitectónicas 3D detalladas en estudio de museo
 * (Recreación artística) para la Iglesia de la Asunción (con modo pre-1527) y los 3 arcos
 * históricos de la muralla de Santa María del Campo.
 */
export class MonumentDetailScene implements MonumentDetailSceneController {
  private readonly container: HTMLElement;
  private readonly reducedMotion: boolean;
  private readonly onSelectAnnotation?: (a: MonumentAnnotation | null) => void;
  private readonly onHoverAnnotation?: (a: MonumentAnnotation | null) => void;
  private readonly onAnnotationsProject?: (a: ProjectedAnnotation[]) => void;

  private webglStatus: WebGLStatus;
  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private controls: OrbitControls | null = null;
  private resizeObserver: ResizeObserver | null = null;

  private currentModel: MonumentModelId;
  private pre1527Mode: boolean;
  private disposed = false;
  private rafId: number | null = null;
  private clock = new THREE.Clock();

  private materials: StudioMaterials | null = null;
  private pedestalGroup: THREE.Group | null = null;
  private modelRoot: THREE.Group | null = null;
  private churchTowerGroup: THREE.Group | null = null;
  private churchPre1527Group: THREE.Group | null = null;

  private annotationMarkers: AnnotationMarker[] = [];
  private hoveredAnnotationId: string | null = null;
  private selectedAnnotationId: string | null = null;

  private cameraAnim: DetailCameraAnim | null = null;
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointerNdc = new THREE.Vector2();
  private readonly tmpVec = new THREE.Vector3();
  private pointerDownPos = { x: 0, y: 0 };
  private isPointerDown = false;
  private lastProjectionEmit = 0;

  constructor(options: MonumentDetailSceneOptions) {
    this.container = options.container;
    this.currentModel = options.initialModel ?? 'iglesia-asuncion';
    this.pre1527Mode = options.pre1527Mode ?? false;
    this.onSelectAnnotation = options.onSelectAnnotation;
    this.onHoverAnnotation = options.onHoverAnnotation;
    this.onAnnotationsProject = options.onAnnotationsProject;
    this.reducedMotion = prefersReducedMotion();

    this.webglStatus = checkWebGLSupport();
    if (!this.webglStatus.supported) {
      options.onWebGLError?.(
        this.webglStatus.reason ?? 'WebGL no disponible en este navegador.'
      );
      return;
    }

    try {
      this.initScene(options.autoRotate ?? true);
    } catch (err) {
      const reason =
        err instanceof Error
          ? `Error al iniciar la maqueta 3D: ${err.message}`
          : 'Error desconocido al iniciar la maqueta 3D.';
      this.webglStatus = { supported: false, reason };
      options.onWebGLError?.(reason);
      this.dispose();
    }
  }

  public getWebGLStatus(): WebGLStatus {
    return { ...this.webglStatus };
  }

  public getModel(): MonumentModelId {
    return this.currentModel;
  }

  public getPre1527Mode(): boolean {
    return this.pre1527Mode;
  }

  public setModel(modelId: MonumentModelId): void {
    if (this.disposed || !this.scene) return;
    this.currentModel = modelId;
    this.selectedAnnotationId = null;
    this.hoveredAnnotationId = null;
    this.rebuildActiveModel(true);
  }

  public setPre1527Mode(enabled: boolean): void {
    this.pre1527Mode = enabled;
    this.applyPre1527State();
    this.emitProjectedAnnotations(true);
  }

  public getAnnotations(): MonumentAnnotation[] {
    const spec = MODEL_SPECS[this.currentModel];
    return spec.annotations.filter((a) => this.isAnnotationActive(a));
  }

  public focusAnnotation(annotationId: string): boolean {
    if (!this.camera || !this.controls) return false;
    const active = this.getAnnotations();
    const ann = active.find((a) => a.id === annotationId);
    if (!ann) return false;

    this.selectedAnnotationId = annotationId;
    this.updateMarkerVisuals();

    const target = new THREE.Vector3(...ann.worldPosition);
    const endPos = target
      .clone()
      .add(new THREE.Vector3(...ann.cameraOffset));
    this.startCameraAnimation(endPos, target, 850);
    return true;
  }

  public resetCamera(): void {
    if (!this.camera || !this.controls) return;
    this.selectedAnnotationId = null;
    this.updateMarkerVisuals();
    const spec = MODEL_SPECS[this.currentModel];
    this.startCameraAnimation(
      new THREE.Vector3(...spec.defaultCameraPos),
      new THREE.Vector3(...spec.defaultTarget),
      850
    );
  }

  public setAutoRotate(enabled: boolean): void {
    if (!this.controls) return;
    this.controls.autoRotate = enabled && !this.reducedMotion;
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

    if (this.materials) {
      for (const mat of Object.values(this.materials)) {
        for (const val of Object.values(mat)) {
          if (val instanceof THREE.Texture) val.dispose();
        }
        mat.dispose();
      }
      this.materials = null;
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
    this.pedestalGroup = null;
    this.modelRoot = null;
    this.churchTowerGroup = null;
    this.churchPre1527Group = null;
    this.annotationMarkers = [];
  }

  // ---------------------------------------------------------------------------
  // Inicialización del estudio arquitectónico
  // ---------------------------------------------------------------------------

  private initScene(autoRotate: boolean): void {
    const width = Math.max(this.container.clientWidth, 320);
    const height = Math.max(this.container.clientHeight, 240);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#eee5d4');
    scene.fog = new THREE.Fog('#eee5d4', 110, 290);
    this.scene = scene;

    // Cúpula de cielo degradado cálido de museo
    this.buildSkyBackdrop(scene);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.4, 600);
    this.camera = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute(
      'aria-label',
      'Maqueta arquitectónica 3D interactiva (Recreación artística) de Santa María del Campo'
    );
    this.container.appendChild(renderer.domElement);
    this.renderer = renderer;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.rotateSpeed = 0.75;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.minPolarAngle = 0.12;
    controls.autoRotate = autoRotate && !this.reducedMotion;
    controls.autoRotateSpeed = 0.45;
    controls.addEventListener('start', this.handleControlsStart);
    this.controls = controls;

    this.setupLighting(scene);
    this.materials = this.createStudioMaterials();
    this.rebuildActiveModel(false);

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

  private buildSkyBackdrop(scene: THREE.Scene): void {
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0, '#d8cfb9');
      grad.addColorStop(0.42, '#efe7d6');
      grad.addColorStop(0.7, '#f5efe1');
      grad.addColorStop(1, '#dfd2b8');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 32, 256);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const domeGeo = new THREE.SphereGeometry(240, 24, 16);
    const domeMat = new THREE.MeshBasicMaterial({
      map: tex,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    });
    const dome = new THREE.Mesh(domeGeo, domeMat);
    dome.name = 'studio-sky-dome';
    scene.add(dome);
  }

  private setupLighting(scene: THREE.Scene): void {
    const hemi = new THREE.HemisphereLight(0xfff9ec, 0x8f7a5d, 0.85);
    hemi.position.set(0, 90, 0);
    scene.add(hemi);

    // Sol dorado castellano con sombras suaves PCFSoftShadowMap
    const sun = new THREE.DirectionalLight(0xffefc9, 1.75);
    sun.position.set(-42, 62, 38);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;
    sun.shadow.camera.near = 10;
    sun.shadow.camera.far = 180;
    const d = 44;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.08;
    scene.add(sun);

    // Contra-luz suave para modelar pilastras, molduras y aristas de piedra
    const rim = new THREE.DirectionalLight(0xd9e3ef, 0.45);
    rim.position.set(45, 28, -40);
    scene.add(rim);
  }

  private createStudioMaterials(): StudioMaterials {
    const ashlarTex = createLimestoneAshlarTexture('#dfd0b2', '#baa785', 3, 3);
    const ashlarLightTex = createLimestoneAshlarTexture(
      '#eadcc0',
      '#c5b292',
      2,
      2
    );
    const rubbleTex = createRubbleTapialTexture(2, 1.5);
    const roofTex = createTerracottaRoofTexture(5, 3);
    const cobbleTex = createCobblestoneTexture(3, 6);

    return {
      ashlar: new THREE.MeshStandardMaterial({
        map: ashlarTex,
        roughness: 0.84,
        metalness: 0.03,
      }),
      ashlarLight: new THREE.MeshStandardMaterial({
        map: ashlarLightTex,
        roughness: 0.78,
        metalness: 0.05,
      }),
      ashlarDark: new THREE.MeshStandardMaterial({
        color: 0xc5b292,
        roughness: 0.88,
        metalness: 0.04,
      }),
      rubble: new THREE.MeshStandardMaterial({
        map: rubbleTex,
        roughness: 0.94,
        metalness: 0.02,
      }),
      roof: new THREE.MeshStandardMaterial({
        map: roofTex,
        roughness: 0.82,
        metalness: 0.04,
      }),
      cobble: new THREE.MeshStandardMaterial({
        map: cobbleTex,
        roughness: 0.9,
        metalness: 0.03,
      }),
      oak: new THREE.MeshStandardMaterial({
        color: 0x523622,
        roughness: 0.86,
        metalness: 0.05,
      }),
      iron: new THREE.MeshStandardMaterial({
        color: 0x2c2a28,
        roughness: 0.5,
        metalness: 0.75,
      }),
      bronze: new THREE.MeshStandardMaterial({
        color: 0x9c763c,
        roughness: 0.36,
        metalness: 0.72,
      }),
      windowDark: new THREE.MeshStandardMaterial({
        color: 0x2d2926,
        roughness: 0.45,
        metalness: 0.25,
      }),
      foliage: new THREE.MeshStandardMaterial({
        color: 0x5f7450,
        roughness: 0.9,
        metalness: 0.02,
      }),
    };
  }

  // ---------------------------------------------------------------------------
  // Reconstrucción de pedestal + modelo activo + marcadores
  // ---------------------------------------------------------------------------

  private rebuildActiveModel(animateCamera: boolean): void {
    if (!this.scene || !this.materials || !this.camera || !this.controls) {
      return;
    }

    if (this.pedestalGroup) {
      this.scene.remove(this.pedestalGroup);
      disposeObject3D(this.pedestalGroup);
      this.pedestalGroup = null;
    }
    if (this.modelRoot) {
      this.scene.remove(this.modelRoot);
      // Liberar solo geometrías del modelo sin duplicar (conservando materiales compartidos)
      const disposedGeos = new Set<THREE.BufferGeometry>();
      this.modelRoot.traverse((obj) => {
        const m = obj as THREE.Mesh;
        if (m.geometry && !disposedGeos.has(m.geometry)) {
          m.geometry.dispose();
          disposedGeos.add(m.geometry);
        }
      });
      this.modelRoot = null;
    }
    for (const marker of this.annotationMarkers) {
      this.scene.remove(marker.mesh);
      this.scene.remove(marker.ring);
      this.scene.remove(marker.hitMesh);
      marker.mesh.geometry.dispose();
      (marker.mesh.material as THREE.Material).dispose();
      marker.ring.geometry.dispose();
      (marker.ring.material as THREE.Material).dispose();
      marker.hitMesh.geometry.dispose();
      (marker.hitMesh.material as THREE.Material).dispose();
    }
    this.annotationMarkers = [];
    this.churchTowerGroup = null;
    this.churchPre1527Group = null;

    const spec = MODEL_SPECS[this.currentModel];
    this.pedestalGroup = this.buildMuseumPedestal(spec.pedestalRadius);
    this.scene.add(this.pedestalGroup);

    const root = new THREE.Group();
    root.name = `monument-${this.currentModel}`;

    switch (this.currentModel) {
      case 'iglesia-asuncion':
        this.buildIglesiaAsuncion(root, this.materials);
        break;
      case 'arco-fuente':
        this.buildArcoFuente(root, this.materials);
        break;
      case 'arco-costana':
        this.buildArcoCostana(root, this.materials);
        break;
      case 'arco-vega':
        this.buildArcoVega(root, this.materials);
        break;
    }

    this.scene.add(root);
    this.modelRoot = root;

    this.buildAnnotationMarkers(spec.annotations);
    this.applyPre1527State();

    this.controls.minDistance = spec.minDistance;
    this.controls.maxDistance = spec.maxDistance;

    const camPos = new THREE.Vector3(...spec.defaultCameraPos);
    const camTarget = new THREE.Vector3(...spec.defaultTarget);
    if (animateCamera && !this.reducedMotion) {
      this.startCameraAnimation(camPos, camTarget, 700);
    } else {
      this.camera.position.copy(camPos);
      this.controls.target.copy(camTarget);
      this.controls.update();
    }

    this.emitProjectedAnnotations(true);
  }

  private buildMuseumPedestal(radius: number): THREE.Group {
    const group = new THREE.Group();
    const compassTex = createCompassPedestalTexture();

    // Disco superior con rosa de los vientos discreta
    const topGeo = new THREE.CylinderGeometry(radius, radius + 0.5, 1.1, 64);
    const topSideMat = new THREE.MeshStandardMaterial({
      color: 0xd1c1a3,
      roughness: 0.85,
      metalness: 0.04,
    });
    const topCapMat = new THREE.MeshStandardMaterial({
      map: compassTex,
      roughness: 0.86,
      metalness: 0.03,
    });
    const topMesh = new THREE.Mesh(topGeo, [topSideMat, topCapMat, topSideMat]);
    topMesh.position.y = -0.55;
    topMesh.receiveShadow = true;
    group.add(topMesh);

    // Moldura escalonada inferior
    const lowerGeo = new THREE.CylinderGeometry(
      radius + 1.1,
      radius + 1.5,
      1.3,
      64
    );
    const lowerMat = new THREE.MeshStandardMaterial({
      color: 0xbba887,
      roughness: 0.88,
      metalness: 0.05,
    });
    const lowerMesh = new THREE.Mesh(lowerGeo, lowerMat);
    lowerMesh.position.y = -1.75;
    lowerMesh.receiveShadow = true;
    group.add(lowerMesh);

    // Filete de bronce perimetral
    const rimGeo = new THREE.TorusGeometry(radius + 0.15, 0.12, 12, 72);
    rimGeo.rotateX(Math.PI / 2);
    const rimMat = new THREE.MeshStandardMaterial({
      color: 0x9b763e,
      roughness: 0.4,
      metalness: 0.7,
    });
    const rimMesh = new THREE.Mesh(rimGeo, rimMat);
    rimMesh.position.y = 0.02;
    group.add(rimMesh);

    return group;
  }

  // ---------------------------------------------------------------------------
  // MODELO 1: Iglesia de Nuestra Señora de la Asunción + Torre de Diego de Siloé
  // Orientación: +X Este (cabecera), -X Oeste (torre), -Z Norte (claustro), +Z Sur
  // ---------------------------------------------------------------------------

  private buildIglesiaAsuncion(root: THREE.Group, m: StudioMaterials): void {
    const addBox = (
      parent: THREE.Object3D,
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
      mat: THREE.Material
    ): THREE.Mesh => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    };

    // Basamento / escalinata perimetral del templo
    addBox(root, 48, 0.6, 26, 1, 0.3, -2, m.ashlarDark);

    // 1. CUERPO DE TRES NAVES ESCALONADAS (ss. XIII–XIV) — X: [-16, +4]
    const naveLength = 20.5;
    const naveCenterX = -5.8;

    // Nave central más elevada
    addBox(root, naveLength, 14.2, 8.8, naveCenterX, 7.4, 0, m.ashlar);
    // Cubierta a dos aguas de la nave central
    const centralRoof = this.createPitchedRoofMesh(
      naveLength + 0.8,
      9.4,
      3.1,
      m.roof
    );
    centralRoof.position.set(naveCenterX, 14.5, 0);
    root.add(centralRoof);

    // Naves laterales Norte (-Z) y Sur (+Z)
    for (const side of [-1, 1]) {
      const aisleZ = side * 7.0;
      addBox(root, naveLength, 9.2, 5.4, naveCenterX, 4.9, aisleZ, m.ashlar);

      // Tejado inclinado (a un agua) en nave lateral
      const leanRoof = this.createLeanToRoofMesh(
        naveLength + 0.4,
        5.8,
        1.8,
        side > 0,
        m.roof
      );
      leanRoof.position.set(naveCenterX, 9.5, aisleZ);
      root.add(leanRoof);

      // Ventanales de claristorio en nave central y vanos en naves laterales
      for (let i = 0; i < 4; i++) {
        const wx = -13.2 + i * 5.0;
        addBox(root, 1.1, 2.5, 0.3, wx, 12.1, side * 4.42, m.windowDark);
        addBox(root, 0.9, 2.2, 0.3, wx, 6.4, side * 9.72, m.windowDark);
      }

      // Contrafuertes exteriores escalonados en el muro de las naves laterales
      for (let i = 0; i < 5; i++) {
        const bx = -15.4 + i * 4.8;
        addBox(root, 1.15, 8.8, 1.4, bx, 4.7, side * 10.3, m.ashlarDark);
        addBox(root, 1.3, 0.45, 1.6, bx, 9.2, side * 10.3, m.ashlarLight);
      }
    }

    // 2. CRUCERO DESTACADO Y CABECERA POLIGONAL TARDOGÓTICA (h. 1491) — X: [+4, +23]
    // Crucero elevado (más alto que las naves, fiel a la renovación de 1491)
    addBox(root, 9.2, 16.8, 25.0, 8.6, 8.7, 0, m.ashlarLight);
    const transeptRoof = this.createPitchedRoofMesh(25.6, 9.6, 3.2, m.roof);
    transeptRoof.rotation.y = Math.PI / 2;
    transeptRoof.position.set(8.6, 17.1, 0);
    root.add(transeptRoof);

    // Cornisa superior del crucero
    addBox(root, 9.7, 0.55, 25.6, 8.6, 17.0, 0, m.ashlarDark);

    // Contrafuertes de esquina del crucero coronados con pináculos góticos
    const transeptButtressCoords: [number, number][] = [
      [4.2, -12.6],
      [13.0, -12.6],
      [4.2, 12.6],
      [13.0, 12.6],
    ];
    for (const [bx, bz] of transeptButtressCoords) {
      addBox(root, 1.4, 16.8, 1.5, bx, 8.7, bz, m.ashlarDark);
      this.addGothicPinnacle(root, bx, 17.1, bz, 3.8, m);
    }

    // Portada Norte flamígera (círculo de Simón de Colonia) y Portada Sur tardogótica
    this.addGothicPortal(root, 8.6, 0.6, -12.7, -1, true, m);
    this.addGothicPortal(root, 8.6, 0.6, 12.7, 1, false, m);

    // Capillas laterales adosadas al oriente del crucero (dos a cada lado según Lampérez)
    for (const side of [-1, 1]) {
      addBox(root, 6.2, 12.2, 6.6, 15.8, 6.4, side * 7.6, m.ashlar);
      const capRoof = this.createLeanToRoofMesh(6.6, 6.9, 1.8, side > 0, m.roof);
      capRoof.position.set(15.8, 12.5, side * 7.6);
      root.add(capRoof);
      // Ventanal gótico de capilla
      addBox(root, 0.3, 4.4, 1.5, 18.92, 7.6, side * 7.6, m.windowDark);
    }

    // Capilla Mayor: ábside poligonal saliente (5 paños) con contrafuertes y pináculos
    const apseRadius = 5.9;
    const apseX = 16.6;
    const apseGeo = new THREE.CylinderGeometry(
      apseRadius,
      apseRadius,
      16.2,
      8
    );
    const apseMesh = new THREE.Mesh(apseGeo, m.ashlarLight);
    apseMesh.position.set(apseX, 8.4, 0);
    apseMesh.rotation.y = Math.PI / 8;
    apseMesh.castShadow = true;
    apseMesh.receiveShadow = true;
    root.add(apseMesh);

    const apseRoof = new THREE.Mesh(
      new THREE.ConeGeometry(apseRadius + 0.4, 3.8, 8),
      m.roof
    );
    apseRoof.position.set(apseX, 18.4, 0);
    apseRoof.rotation.y = Math.PI / 8;
    apseRoof.castShadow = true;
    root.add(apseRoof);

    // Contrafuertes radiales, ventanales rasgados y pináculos del ábside
    for (let i = -2; i <= 2; i++) {
      const ang = (i * Math.PI) / 4;
      const bx = apseX + Math.cos(ang) * (apseRadius + 0.55);
      const bz = Math.sin(ang) * (apseRadius + 0.55);
      const bMesh = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 16.2, 1.1),
        m.ashlarDark
      );
      bMesh.position.set(bx, 8.4, bz);
      bMesh.rotation.y = -ang;
      bMesh.castShadow = true;
      root.add(bMesh);
      this.addGothicPinnacle(root, bx, 16.5, bz, 3.4, m);

      if (i < 2) {
        const wAng = ang + Math.PI / 8;
        const wx = apseX + Math.cos(wAng) * (apseRadius - 0.12);
        const wz = Math.sin(wAng) * (apseRadius - 0.12);
        const wMesh = new THREE.Mesh(
          new THREE.BoxGeometry(0.4, 6.2, 1.35),
          m.windowDark
        );
        wMesh.position.set(wx, 9.6, wz);
        wMesh.rotation.y = -wAng;
        root.add(wMesh);
      }
    }

    // 3. CLAUSTRO GÓTICO ADOSADO EN EL COSTADO NORTE (s. XV)
    const cloisterX = -5.8;
    const cloisterZ = -17.2;
    const clSize = 14.5;
    const walkW = 3.1;
    const clH = 5.4;

    // Galería norte, oeste y este formando patio cuadrado con la nave norte
    addBox(root, clSize, clH, walkW, cloisterX, clH / 2 + 0.3, cloisterZ - clSize / 2 + walkW / 2, m.ashlar);
    addBox(root, walkW, clH, clSize, cloisterX - clSize / 2 + walkW / 2, clH / 2 + 0.3, cloisterZ, m.ashlar);
    addBox(root, walkW, clH, clSize, cloisterX + clSize / 2 - walkW / 2, clH / 2 + 0.3, cloisterZ, m.ashlar);

    // Tejados de las galerías del claustro
    addBox(root, clSize + 0.5, 0.8, walkW + 0.4, cloisterX, clH + 0.7, cloisterZ - clSize / 2 + walkW / 2, m.roof);
    addBox(root, walkW + 0.4, 0.8, clSize + 0.5, cloisterX - clSize / 2 + walkW / 2, clH + 0.7, cloisterZ, m.roof);
    addBox(root, walkW + 0.4, 0.8, clSize + 0.5, cloisterX + clSize / 2 - walkW / 2, clH + 0.7, cloisterZ, m.roof);

    // Patio interior ajardinado + brocal de piedra + arquerías oscuras hacia el patio
    addBox(root, clSize - walkW * 2, 0.35, clSize - walkW * 1.4, cloisterX, 0.48, cloisterZ + 0.6, m.foliage);
    const well = new THREE.Mesh(
      new THREE.CylinderGeometry(0.9, 1.0, 1.0, 12),
      m.ashlarLight
    );
    well.position.set(cloisterX, 1.0, cloisterZ + 0.6);
    well.castShadow = true;
    root.add(well);

    // Arcadas del claustro mirando al patio
    for (let i = -1; i <= 1; i++) {
      addBox(root, 1.5, 2.8, 0.35, cloisterX + i * 2.4, 2.3, cloisterZ - clSize / 2 + walkW + 0.05, m.windowDark);
      addBox(root, 0.35, 2.8, 1.5, cloisterX - clSize / 2 + walkW + 0.05, 2.3, cloisterZ + i * 2.4, m.windowDark);
      addBox(root, 0.35, 2.8, 1.5, cloisterX + clSize / 2 - walkW - 0.05, 2.3, cloisterZ + i * 2.4, m.windowDark);
    }

    // 4. TORRE RENACENTISTA-PLATERESCA OCCIDENTAL (Siloé 1527 / Salas 1534 / Ondategui 1759)
    const towerGroup = new THREE.Group();
    towerGroup.name = 'iglesia-torre-plateresca';
    this.buildPlateresqueTower(towerGroup, -21.2, 0, m);
    root.add(towerGroup);
    this.churchTowerGroup = towerGroup;

    // 5. FACHADA OCCIDENTAL HIPOTÉTICA ANTERIOR A 1527 (modo 1507: Juana I)
    const preGroup = new THREE.Group();
    preGroup.name = 'iglesia-fachada-pre1527';
    this.buildPre1527WestFacade(preGroup, -16.05, m);
    root.add(preGroup);
    this.churchPre1527Group = preGroup;
  }

  private buildPlateresqueTower(
    group: THREE.Group,
    tx: number,
    tz: number,
    m: StudioMaterials
  ): void {
    const addBox = (
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
      mat: THREE.Material
    ) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.set(tx + x, y, tz + z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
      return mesh;
    };

    // --- CUERPO 1: Pórtico triunfal abierto en arco de medio punto (Diego de Siloé, 1527-1528) ---
    const w1 = 10.4;
    const h1 = 12.4;
    const pierW = 2.6;
    const archWallThickness = 2.2;

    // 4 pilares de esquina
    const pOff = w1 / 2 - pierW / 2;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        addBox(pierW, h1, pierW, sx * pOff, h1 / 2 + 0.3, sz * pOff, m.ashlarLight);
        // Pilastras clásicas pareadas en esquinas exteriores
        addBox(0.55, h1 - 0.8, 0.55, sx * (w1 / 2 + 0.1), h1 / 2 + 0.3, sz * (w1 / 2 - 0.9), m.ashlarDark);
        addBox(0.55, h1 - 0.8, 0.55, sx * (w1 / 2 - 0.9), h1 / 2 + 0.3, sz * (w1 / 2 + 0.1), m.ashlarDark);
      }
    }

    // Arcos triunfales en caras Oeste (-X), Norte (-Z) y Sur (+Z)
    const archOpenW = w1 - pierW * 2; // 5.2 m
    const archSpanMeshW = this.createArchLintelBlock(
      archOpenW,
      h1,
      archWallThickness,
      2.55,
      6.4,
      m.ashlarLight
    );
    // Cara Oeste
    const westArch = archSpanMeshW.clone();
    westArch.rotation.y = Math.PI / 2;
    westArch.position.set(tx - w1 / 2 + archWallThickness / 2, 0.3, tz);
    group.add(westArch);

    // Cara Norte y Cara Sur
    const northArch = archSpanMeshW.clone();
    northArch.position.set(tx, 0.3, tz - w1 / 2 + archWallThickness / 2);
    group.add(northArch);

    const southArch = archSpanMeshW.clone();
    southArch.position.set(tx, 0.3, tz + w1 / 2 - archWallThickness / 2);
    group.add(southArch);

    // Bóveda/techo interior del pórtico + portada interior renacentista
    addBox(w1 - 1.2, 2.2, w1 - 1.2, 0, h1 - 0.8, 0, m.ashlar);
    addBox(0.7, 6.2, 3.6, w1 / 2 - 0.35, 3.6, 0, m.oak);
    // Frontón triangular sobre portada interior
    addBox(0.9, 0.5, 4.4, w1 / 2 - 0.5, 6.9, 0, m.ashlarLight);

    // Entablamento y cornisa potente sobre el primer cuerpo
    addBox(w1 + 0.9, 0.75, w1 + 0.9, 0, h1 + 0.65, 0, m.ashlarDark);
    addBox(w1 + 1.35, 0.45, w1 + 1.35, 0, h1 + 1.15, 0, m.ashlarLight);

    // --- CUERPO 2: Cuerpo intermedio plateresco (Siloé / Juan de Salas) ---
    const y2Base = h1 + 1.38;
    const w2 = 9.5;
    const h2 = 9.2;
    addBox(w2, h2, w2, 0, y2Base + h2 / 2, 0, m.ashlarLight);

    // Pilastras clásicas, hornacinas y ventanales en las 4 caras
    for (let face = 0; face < 4; face++) {
      const fGroup = new THREE.Group();
      fGroup.position.set(tx, y2Base, tz);
      fGroup.rotation.y = (face * Math.PI) / 2;

      const half = w2 / 2;
      for (const px of [-half + 0.7, -half + 1.75, half - 1.75, half - 0.7]) {
        const pil = new THREE.Mesh(
          new THREE.BoxGeometry(0.5, h2 - 0.4, 0.38),
          m.ashlarDark
        );
        pil.position.set(px, h2 / 2, half + 0.12);
        pil.castShadow = true;
        fGroup.add(pil);
      }

      // Hornacina/ventana central renacentista enmarcada
      const niche = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 3.8, 0.35),
        m.windowDark
      );
      niche.position.set(0, h2 * 0.48, half + 0.05);
      fGroup.add(niche);

      const ped = new THREE.Mesh(
        new THREE.BoxGeometry(2.7, 0.42, 0.55),
        m.ashlarDark
      );
      ped.position.set(0, h2 * 0.48 + 2.15, half + 0.18);
      fGroup.add(ped);

      group.add(fGroup);
    }

    // Cornisa + balaustrada corrida con 4 pináculos/jarrones de esquina
    const y2Top = y2Base + h2;
    addBox(w2 + 1.1, 0.7, w2 + 1.1, 0, y2Top + 0.35, 0, m.ashlarDark);
    this.addBalustrade(group, tx, y2Top + 0.7, tz, w2 + 0.4, 1.15, m);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        this.addRenaissanceFinial(
          group,
          tx + sx * (w2 / 2 + 0.2),
          y2Top + 1.85,
          tz + sz * (w2 / 2 + 0.2),
          m
        );
      }
    }

    // --- CUERPO 3: Cuerpo de campanas (Juan de Salas, 1533-1534) ---
    const y3Base = y2Top + 0.7;
    const w3 = 8.4;
    const h3 = 8.4;
    addBox(w3, h3, w3, 0, y3Base + h3 / 2, 0, m.ashlarLight);

    for (let face = 0; face < 4; face++) {
      const fGroup = new THREE.Group();
      fGroup.position.set(tx, y3Base, tz);
      fGroup.rotation.y = (face * Math.PI) / 2;
      const half = w3 / 2;

      // Pilastras de esquina y pilastra central entre los dos vanos de campana
      for (const px of [-half + 0.65, 0, half - 0.65]) {
        const pil = new THREE.Mesh(
          new THREE.BoxGeometry(0.55, h3 - 0.3, 0.42),
          m.ashlarDark
        );
        pil.position.set(px, h3 / 2, half + 0.14);
        fGroup.add(pil);
      }

      // Doble ventanal de campanas con campana de bronce en su interior
      for (const bx of [-1.75, 1.75]) {
        const opening = new THREE.Mesh(
          new THREE.BoxGeometry(1.7, 4.4, 0.45),
          m.windowDark
        );
        opening.position.set(bx, h3 * 0.48, half + 0.02);
        fGroup.add(opening);

        const bell = new THREE.Mesh(
          new THREE.ConeGeometry(0.58, 1.05, 10),
          m.bronze
        );
        bell.position.set(bx, h3 * 0.46, half + 0.08);
        fGroup.add(bell);
      }

      group.add(fGroup);
    }

    const y3Top = y3Base + h3;
    addBox(w3 + 1.0, 0.7, w3 + 1.0, 0, y3Top + 0.35, 0, m.ashlarDark);
    this.addBalustrade(group, tx, y3Top + 0.7, tz, w3 + 0.35, 1.1, m);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        this.addRenaissanceFinial(
          group,
          tx + sx * (w3 / 2 + 0.18),
          y3Top + 1.8,
          tz + sz * (w3 / 2 + 0.18),
          m
        );
      }
    }

    // --- CUERPO 4: Linterna octogonal y cúpula de Domingo de Ondategui (1759) ---
    const y4Base = y3Top + 0.7;
    const drumR = 3.15;
    const drumH = 5.0;

    const drum = new THREE.Mesh(
      new THREE.CylinderGeometry(drumR, drumR + 0.15, drumH, 8),
      m.ashlarLight
    );
    drum.position.set(tx, y4Base + drumH / 2, tz);
    drum.rotation.y = Math.PI / 8;
    drum.castShadow = true;
    group.add(drum);

    // 8 ventanas en el tambor octogonal
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      const win = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 2.7, 0.3),
        m.windowDark
      );
      win.position.set(
        tx + Math.sin(ang) * (drumR - 0.05),
        y4Base + drumH * 0.5,
        tz + Math.cos(ang) * (drumR - 0.05)
      );
      win.rotation.y = ang;
      group.add(win);
    }

    // Cornisa octogonal
    const octCornice = new THREE.Mesh(
      new THREE.CylinderGeometry(drumR + 0.45, drumR + 0.25, 0.55, 8),
      m.ashlarDark
    );
    octCornice.position.set(tx, y4Base + drumH + 0.25, tz);
    octCornice.rotation.y = Math.PI / 8;
    group.add(octCornice);

    // Cúpula octogonal gallonada
    const cupola = new THREE.Mesh(
      new THREE.SphereGeometry(
        drumR + 0.05,
        8,
        10,
        0,
        Math.PI * 2,
        0,
        Math.PI * 0.52
      ),
      m.ashlarDark
    );
    cupola.position.set(tx, y4Base + drumH + 0.45, tz);
    cupola.scale.set(1, 1.15, 1);
    cupola.rotation.y = Math.PI / 8;
    cupola.castShadow = true;
    group.add(cupola);

    // Cupulín, bola y veleta/cruz de hierro forjado
    const cupTopY = y4Base + drumH + 0.45 + (drumR + 0.05) * 1.15;
    const lanternCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.85, 1.2, 8),
      m.ashlarLight
    );
    lanternCap.position.set(tx, cupTopY + 0.4, tz);
    group.add(lanternCap);

    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 10), m.bronze);
    orb.position.set(tx, cupTopY + 1.3, tz);
    group.add(orb);

    const crossV = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.1, 2.5, 6),
      m.iron
    );
    crossV.position.set(tx, cupTopY + 2.6, tz);
    group.add(crossV);

    const crossH = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.14, 0.14),
      m.iron
    );
    crossH.position.set(tx, cupTopY + 3.1, tz);
    group.add(crossH);
  }

  private buildPre1527WestFacade(
    group: THREE.Group,
    fx: number,
    m: StudioMaterials
  ): void {
    // Puerta gótica occidental sobria + rosetón + espadaña medieval (hipótesis artística 1507)
    const doorFrame = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 6.2, 4.4),
      m.ashlarDark
    );
    doorFrame.position.set(fx - 0.5, 3.6, 0);
    doorFrame.castShadow = true;
    group.add(doorFrame);

    const door = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 4.6, 2.8),
      m.oak
    );
    door.position.set(fx - 0.9, 2.9, 0);
    group.add(door);

    const gable = new THREE.Mesh(
      new THREE.ConeGeometry(2.6, 2.4, 4),
      m.ashlarLight
    );
    gable.position.set(fx - 0.5, 7.6, 0);
    gable.rotation.y = Math.PI / 4;
    gable.scale.set(0.35, 1, 1);
    group.add(gable);

    // Óculo/rosetón occidental
    const oculusRim = new THREE.Mesh(
      new THREE.TorusGeometry(1.45, 0.25, 10, 20),
      m.ashlarLight
    );
    oculusRim.rotation.y = Math.PI / 2;
    oculusRim.position.set(fx - 0.15, 11.4, 0);
    group.add(oculusRim);

    const oculusGlass = new THREE.Mesh(
      new THREE.CircleGeometry(1.3, 20),
      m.windowDark
    );
    oculusGlass.rotation.y = -Math.PI / 2;
    oculusGlass.position.set(fx - 0.1, 11.4, 0);
    group.add(oculusGlass);

    // Contrafuertes de esquina occidentales
    for (const sz of [-4.4, 4.4]) {
      const b = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 13.8, 1.3),
        m.ashlarDark
      );
      b.position.set(fx - 0.7, 7.2, sz);
      b.castShadow = true;
      group.add(b);
    }

    // Espadaña medieval discreta en el hastial occidental
    const belfry = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 4.2, 4.2),
      m.ashlarLight
    );
    belfry.position.set(fx - 0.2, 17.5, 0);
    belfry.castShadow = true;
    group.add(belfry);

    for (const bz of [-1.0, 1.0]) {
      const hole = new THREE.Mesh(
        new THREE.BoxGeometry(1.25, 2.0, 1.0),
        m.windowDark
      );
      hole.position.set(fx - 0.2, 17.4, bz);
      group.add(hole);
    }

    const topCap = new THREE.Mesh(
      new THREE.ConeGeometry(2.6, 2.0, 4),
      m.ashlarDark
    );
    topCap.position.set(fx - 0.2, 20.6, 0);
    topCap.rotation.y = Math.PI / 4;
    topCap.scale.set(0.32, 1, 1);
    group.add(topCap);
  }

  // ---------------------------------------------------------------------------
  // MODELO 2: Arco de la Fuente (antigua cárcel concejil)
  // ---------------------------------------------------------------------------

  private buildArcoFuente(root: THREE.Group, m: StudioMaterials): void {
    // Calzada empedrada atravesando el arco (eje Z)
    const road = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 0.26, 26),
      m.cobble
    );
    road.position.set(0, 0.13, 0);
    road.receiveShadow = true;
    root.add(road);

    // Cuerpo inferior con arco de medio punto real pasante en sillería
    const bodyW = 9.4;
    const lowerH = 6.3;
    const depth = 6.2;
    const archRadius = 2.4;
    const springY = 3.1;

    const archBlock = this.createArchLintelBlock(
      bodyW,
      lowerH,
      depth,
      archRadius,
      springY,
      m.ashlar
    );
    archBlock.position.set(0, 0.25, 0);
    root.add(archBlock);

    // Dovelas radiales diferenciadas + impostas en ambas fachadas
    this.addVoussoirsRing(root, 0, springY + 0.25, depth / 2 + 0.08, archRadius, 15, m);
    this.addVoussoirsRing(root, 0, springY + 0.25, -depth / 2 - 0.08, archRadius, 15, m);

    for (const sz of [-1, 1]) {
      for (const sx of [-1, 1]) {
        const impost = new THREE.Mesh(
          new THREE.BoxGeometry(1.1, 0.34, 0.5),
          m.ashlarLight
        );
        impost.position.set(
          sx * (archRadius + 0.45),
          springY + 0.25,
          sz * (depth / 2 + 0.12)
        );
        root.add(impost);
      }
    }

    // Hojas de portón de roble abatidas en el interior del paso
    for (const sx of [-1, 1]) {
      const door = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 3.9, 2.2),
        m.oak
      );
      door.position.set(sx * (archRadius - 0.22), 2.25, 0);
      root.add(door);
    }

    // Cuerpo superior fortificado de planta cuadrada (antigua cárcel concejil)
    const upperH = 4.4;
    const upperY = lowerH + 0.25 + upperH / 2;
    const upperBody = new THREE.Mesh(
      new THREE.BoxGeometry(bodyW - 0.2, upperH, depth - 0.15),
      m.ashlarLight
    );
    upperBody.position.set(0, upperY, 0);
    upperBody.castShadow = true;
    upperBody.receiveShadow = true;
    root.add(upperBody);

    // Esquinales de sillería marcada y línea de imposta
    const stringCourse = new THREE.Mesh(
      new THREE.BoxGeometry(bodyW + 0.45, 0.34, depth + 0.45),
      m.ashlarDark
    );
    stringCourse.position.set(0, lowerH + 0.28, 0);
    root.add(stringCourse);

    // Ventanucos enrejados de la antigua cárcel en caras Norte y Sur
    for (const sz of [-1, 1]) {
      for (const wx of [-2.1, 2.1]) {
        this.addBarredPrisonWindow(
          root,
          wx,
          upperY + 0.15,
          sz * (depth / 2 - 0.04),
          sz > 0 ? 0 : Math.PI,
          m
        );
      }
    }

    // Cubierta a cuatro aguas con alero pronunciado de teja árabe
    const roofBaseY = lowerH + 0.25 + upperH;
    const eaves = new THREE.Mesh(
      new THREE.BoxGeometry(bodyW + 1.0, 0.26, depth + 1.0),
      m.oak
    );
    eaves.position.set(0, roofBaseY + 0.12, 0);
    root.add(eaves);

    const roofPy = new THREE.Mesh(
      new THREE.ConeGeometry(Math.max(bodyW, depth) * 0.72, 2.6, 4),
      m.roof
    );
    roofPy.position.set(0, roofBaseY + 1.5, 0);
    roofPy.rotation.y = Math.PI / 4;
    roofPy.scale.set(1.06, 1, (depth + 1.2) / (bodyW + 1.2));
    roofPy.castShadow = true;
    root.add(roofPy);

    // Tramos laterales de muralla en mampostería y tapial
    this.addFlankingWalls(root, bodyW / 2, 5.2, 6.2, 2.2, m);
  }

  // ---------------------------------------------------------------------------
  // MODELO 3: Arco de la Costana y restos almenados (escudo picado de 1608)
  // ---------------------------------------------------------------------------

  private buildArcoCostana(root: THREE.Group, m: StudioMaterials): void {
    // Calzada empedrada
    const road = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 0.26, 26),
      m.cobble
    );
    road.position.set(0, 0.13, 0);
    road.receiveShadow = true;
    root.add(road);

    const bodyW = 8.8;
    const totalH = 9.4;
    const depth = 6.0;
    const archRadius = 2.25;
    const springY = 3.0;

    // Puerta robusta en sillería de un solo cuerpo macizo
    const archBlock = this.createArchLintelBlock(
      bodyW,
      totalH,
      depth,
      archRadius,
      springY,
      m.ashlar
    );
    archBlock.position.set(0, 0.25, 0);
    root.add(archBlock);

    this.addVoussoirsRing(root, 0, springY + 0.25, depth / 2 + 0.08, archRadius, 15, m);
    this.addVoussoirsRing(root, 0, springY + 0.25, -depth / 2 - 0.08, archRadius, 15, m);

    // Escudo heráldico deliberadamente picado/erosionado sobre la clave (duque de Lerma, 1608)
    const shieldGroup = new THREE.Group();
    shieldGroup.position.set(0, 7.35, depth / 2 + 0.16);

    const cartouche = new THREE.Mesh(
      new THREE.BoxGeometry(1.85, 2.2, 0.28),
      m.ashlarLight
    );
    cartouche.castShadow = true;
    shieldGroup.add(cartouche);

    const chiseledCore = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 1.55, 0.18),
      m.rubble
    );
    chiseledCore.position.set(0, -0.05, 0.12);
    shieldGroup.add(chiseledCore);

    // Surcos diagonales de picado simbólico
    for (let i = -1; i <= 1; i++) {
      const gouge = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 0.12, 0.14),
        m.ashlarDark
      );
      gouge.position.set(0, i * 0.42, 0.19);
      gouge.rotation.z = 0.28;
      shieldGroup.add(gouge);
    }

    // Corona timbrada erosionada sobre el escudo
    const crest = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.42, 0.35, 6),
      m.ashlarDark
    );
    crest.position.set(0, 1.25, 0.04);
    shieldGroup.add(crest);
    root.add(shieldGroup);

    // Cornisa superior y almenas prismáticas
    const topY = totalH + 0.25;
    const cornice = new THREE.Mesh(
      new THREE.BoxGeometry(bodyW + 0.5, 0.38, depth + 0.5),
      m.ashlarDark
    );
    cornice.position.set(0, topY + 0.18, 0);
    root.add(cornice);

    this.addCrenellations(root, bodyW, depth, topY + 0.36, 1.35, m);

    // Lienzos laterales de la cerca
    this.addFlankingWalls(root, bodyW / 2, 4.9, 6.4, 2.3, m);
  }

  // ---------------------------------------------------------------------------
  // MODELO 4: Arco de la Vega o de Negrillos (contrafuertes y torreón almenado)
  // ---------------------------------------------------------------------------

  private buildArcoVega(root: THREE.Group, m: StudioMaterials): void {
    // Calzada de la cañada ganadera
    const road = new THREE.Mesh(
      new THREE.BoxGeometry(7.8, 0.26, 28),
      m.cobble
    );
    road.position.set(0, 0.13, 0);
    road.receiveShadow = true;
    root.add(road);

    const bodyW = 9.8;
    const lowerH = 6.2;
    const depth = 6.6;
    const archRadius = 2.6;
    const springY = 3.0;

    // Gran arco de entrada desde la vega
    const archBlock = this.createArchLintelBlock(
      bodyW,
      lowerH,
      depth,
      archRadius,
      springY,
      m.ashlar
    );
    archBlock.position.set(0, 0.25, 0);
    root.add(archBlock);

    this.addVoussoirsRing(root, 0, springY + 0.25, depth / 2 + 0.08, archRadius, 17, m);
    this.addVoussoirsRing(root, 0, springY + 0.25, -depth / 2 - 0.08, archRadius, 17, m);

    // 4 contrafuertes laterales macizos escalonados
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const bLow = new THREE.Mesh(
          new THREE.BoxGeometry(1.65, 3.8, 1.8),
          m.ashlarDark
        );
        bLow.position.set(sx * (bodyW / 2 - 0.45), 2.15, sz * (depth / 2 + 0.85));
        bLow.castShadow = true;
        bLow.receiveShadow = true;
        root.add(bLow);

        const bMid = new THREE.Mesh(
          new THREE.BoxGeometry(1.45, 2.7, 1.2),
          m.ashlar
        );
        bMid.position.set(sx * (bodyW / 2 - 0.45), 5.3, sz * (depth / 2 + 0.55));
        bMid.castShadow = true;
        root.add(bMid);
      }
    }

    // Imposta divisoria + torreón superior almenado (custodia tradicional del archivo)
    const midY = lowerH + 0.25;
    const band = new THREE.Mesh(
      new THREE.BoxGeometry(bodyW + 0.55, 0.36, depth + 0.55),
      m.ashlarDark
    );
    band.position.set(0, midY + 0.16, 0);
    root.add(band);

    const towerH = 4.1;
    const towerW = bodyW - 0.6;
    const towerD = depth - 0.4;
    const towerBody = new THREE.Mesh(
      new THREE.BoxGeometry(towerW, towerH, towerD),
      m.ashlarLight
    );
    towerBody.position.set(0, midY + 0.34 + towerH / 2, 0);
    towerBody.castShadow = true;
    towerBody.receiveShadow = true;
    root.add(towerBody);

    // Vano central en arco y saeteras en el torreón superior
    for (const sz of [-1, 1]) {
      const centralWin = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 1.85, 0.3),
        m.windowDark
      );
      centralWin.position.set(0, midY + 2.4, sz * (towerD / 2 + 0.02));
      root.add(centralWin);

      for (const sx of [-2.8, 2.8]) {
        const slit = new THREE.Mesh(
          new THREE.BoxGeometry(0.32, 1.4, 0.3),
          m.windowDark
        );
        slit.position.set(sx, midY + 2.4, sz * (towerD / 2 + 0.02));
        root.add(slit);
      }
    }

    const topY = midY + 0.34 + towerH;
    const topCornice = new THREE.Mesh(
      new THREE.BoxGeometry(towerW + 0.48, 0.34, towerD + 0.48),
      m.ashlarDark
    );
    topCornice.position.set(0, topY + 0.16, 0);
    root.add(topCornice);

    this.addCrenellations(root, towerW, towerD, topY + 0.32, 1.28, m);

    // Lienzos laterales de muralla en mampostería y tapial
    this.addFlankingWalls(root, bodyW / 2, 4.7, 6.2, 2.2, m);
  }

  // ---------------------------------------------------------------------------
  // Primitivas arquitectónicas reutilizables
  // ---------------------------------------------------------------------------

  /** Crea un bloque de sillería con un arco de medio punto real perforado a lo largo de Z. */
  private createArchLintelBlock(
    width: number,
    height: number,
    depth: number,
    archRadius: number,
    springY: number,
    material: THREE.Material
  ): THREE.Mesh {
    const hw = width / 2;
    const shape = new THREE.Shape();
    shape.moveTo(-hw, 0);
    shape.lineTo(-archRadius, 0);
    shape.lineTo(-archRadius, springY);
    shape.absarc(0, springY, archRadius, Math.PI, 0, true);
    shape.lineTo(archRadius, 0);
    shape.lineTo(hw, 0);
    shape.lineTo(hw, height);
    shape.lineTo(-hw, height);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: false,
      curveSegments: 20,
    });
    geo.translate(0, 0, -depth / 2);
    geo.computeVertexNormals();

    const mesh = new THREE.Mesh(geo, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  private addVoussoirsRing(
    parent: THREE.Object3D,
    cx: number,
    cy: number,
    cz: number,
    radius: number,
    count: number,
    m: StudioMaterials
  ): void {
    const step = Math.PI / count;
    const midIdx = Math.floor(count / 2);
    for (let i = 0; i < count; i++) {
      const ang = step * (i + 0.5);
      const isKeystone = i === midIdx;
      const vLen = isKeystone ? 0.96 : i % 2 === 0 ? 0.78 : 0.68;
      const vThick = (Math.PI * radius) / count * 0.92;
      const vDepth = isKeystone ? 0.42 : 0.28;

      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(vLen, vThick, vDepth),
        isKeystone ? m.ashlarLight : i % 2 === 0 ? m.ashlarDark : m.ashlarLight
      );
      const rMid = radius + vLen * 0.42;
      mesh.position.set(
        cx + Math.cos(ang) * rMid,
        cy + Math.sin(ang) * rMid,
        cz
      );
      mesh.rotation.z = ang;
      mesh.castShadow = true;
      parent.add(mesh);
    }
  }

  private addBarredPrisonWindow(
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    rotY: number,
    m: StudioMaterials
  ): void {
    const wg = new THREE.Group();
    wg.position.set(x, y, z);
    wg.rotation.y = rotY;

    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(1.45, 1.55, 0.22),
      m.ashlarDark
    );
    wg.add(frame);

    const recess = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 1.15, 0.28),
      m.windowDark
    );
    wg.add(recess);

    // Reja de hierro forjado (barrotes verticales y horizontales)
    for (const bx of [-0.32, 0, 0.32]) {
      const bar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.035, 1.15, 6),
        m.iron
      );
      bar.position.set(bx, 0, 0.14);
      wg.add(bar);
    }
    for (const by of [-0.28, 0.28]) {
      const barH = new THREE.Mesh(
        new THREE.BoxGeometry(1.05, 0.06, 0.06),
        m.iron
      );
      barH.position.set(0, by, 0.14);
      wg.add(barH);
    }

    parent.add(wg);
  }

  private addCrenellations(
    parent: THREE.Object3D,
    width: number,
    depth: number,
    baseY: number,
    merlonH: number,
    m: StudioMaterials
  ): void {
    const merlonW = 1.05;
    const merlonD = 0.65;
    const addMerlon = (x: number, z: number, rotY: number, scaleH = 1) => {
      const h = merlonH * scaleH;
      const merlon = new THREE.Mesh(
        new THREE.BoxGeometry(merlonW, h, merlonD),
        m.ashlarLight
      );
      merlon.position.set(x, baseY + h / 2, z);
      merlon.rotation.y = rotY;
      merlon.castShadow = true;
      parent.add(merlon);

      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(merlonW + 0.12, 0.18, merlonD + 0.12),
        m.ashlarDark
      );
      cap.position.set(x, baseY + h + 0.09, z);
      cap.rotation.y = rotY;
      parent.add(cap);
    };

    const countX = Math.max(3, Math.floor(width / 1.8));
    for (let i = 0; i < countX; i++) {
      const t = countX === 1 ? 0 : i / (countX - 1) - 0.5;
      const x = t * (width - merlonW);
      const wear = i % 3 === 1 ? 0.92 : 1.0;
      addMerlon(x, depth / 2 - merlonD / 2, 0, wear);
      addMerlon(x, -depth / 2 + merlonD / 2, 0, wear);
    }

    const countZ = Math.max(2, Math.floor(depth / 1.9));
    for (let i = 1; i < countZ - 1; i++) {
      const t = i / (countZ - 1) - 0.5;
      const z = t * (depth - merlonW);
      addMerlon(width / 2 - merlonD / 2, z, Math.PI / 2, 0.96);
      addMerlon(-width / 2 + merlonD / 2, z, Math.PI / 2, 0.96);
    }
  }

  private addFlankingWalls(
    parent: THREE.Object3D,
    startX: number,
    height: number,
    length: number,
    thickness: number,
    m: StudioMaterials
  ): void {
    for (const sx of [-1, 1]) {
      // Tramo principal de tapial y mampostería
      const wall = new THREE.Mesh(
        new THREE.BoxGeometry(length, height, thickness),
        m.rubble
      );
      wall.position.set(sx * (startX + length / 2 - 0.1), height / 2 + 0.25, 0);
      wall.castShadow = true;
      wall.receiveShadow = true;
      parent.add(wall);

      // Remate escalonado desgastado en el extremo libre del lienzo
      const ruinStep = new THREE.Mesh(
        new THREE.BoxGeometry(2.1, height * 0.62, thickness * 0.92),
        m.rubble
      );
      ruinStep.position.set(
        sx * (startX + length + 0.9),
        height * 0.31 + 0.25,
        0
      );
      ruinStep.castShadow = true;
      parent.add(ruinStep);

      // Albardilla / hilada de piedra superior
      const cope = new THREE.Mesh(
        new THREE.BoxGeometry(length + 0.1, 0.32, thickness + 0.2),
        m.ashlarDark
      );
      cope.position.set(sx * (startX + length / 2 - 0.1), height + 0.4, 0);
      parent.add(cope);
    }
  }

  private createPitchedRoofMesh(
    lengthX: number,
    widthZ: number,
    ridgeH: number,
    mat: THREE.Material
  ): THREE.Mesh {
    const shape = new THREE.Shape();
    shape.moveTo(-widthZ / 2, 0);
    shape.lineTo(0, ridgeH);
    shape.lineTo(widthZ / 2, 0);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: lengthX,
      bevelEnabled: false,
    });
    geo.rotateY(Math.PI / 2);
    geo.translate(-lengthX / 2, 0, 0);
    geo.computeVertexNormals();

    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  private createLeanToRoofMesh(
    lengthX: number,
    widthZ: number,
    riseH: number,
    slopeToPositiveZ: boolean,
    mat: THREE.Material
  ): THREE.Mesh {
    const shape = new THREE.Shape();
    if (slopeToPositiveZ) {
      shape.moveTo(-widthZ / 2, 0);
      shape.lineTo(-widthZ / 2, riseH);
      shape.lineTo(widthZ / 2, 0);
    } else {
      shape.moveTo(-widthZ / 2, 0);
      shape.lineTo(widthZ / 2, riseH);
      shape.lineTo(widthZ / 2, 0);
    }
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: lengthX,
      bevelEnabled: false,
    });
    geo.rotateY(Math.PI / 2);
    geo.translate(-lengthX / 2, 0, 0);
    geo.computeVertexNormals();

    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  private addGothicPinnacle(
    parent: THREE.Object3D,
    x: number,
    baseY: number,
    z: number,
    height: number,
    m: StudioMaterials
  ): void {
    const shaft = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, height * 0.45, 0.75),
      m.ashlarLight
    );
    shaft.position.set(x, baseY + height * 0.225, z);
    shaft.castShadow = true;
    parent.add(shaft);

    const spire = new THREE.Mesh(
      new THREE.ConeGeometry(0.54, height * 0.55, 4),
      m.ashlarLight
    );
    spire.position.set(x, baseY + height * 0.45 + height * 0.275, z);
    spire.rotation.y = Math.PI / 4;
    spire.castShadow = true;
    parent.add(spire);
  }

  private addGothicPortal(
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    dirZ: 1 | -1,
    ornate: boolean,
    m: StudioMaterials
  ): void {
    const pg = new THREE.Group();
    pg.position.set(x, y, z);
    if (dirZ < 0) pg.rotation.y = Math.PI;

    const jambW = ornate ? 5.0 : 4.2;
    const jambH = ornate ? 6.8 : 5.8;

    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(jambW, jambH, 1.0),
      m.ashlarLight
    );
    frame.position.set(0, jambH / 2, 0.4);
    frame.castShadow = true;
    pg.add(frame);

    const door = new THREE.Mesh(
      new THREE.BoxGeometry(2.5, 4.2, 0.45),
      m.oak
    );
    door.position.set(0, 2.1, 0.78);
    pg.add(door);

    const gablet = new THREE.Mesh(
      new THREE.ConeGeometry(jambW * 0.56, ornate ? 3.2 : 2.3, 4),
      m.ashlarDark
    );
    gablet.position.set(0, jambH + (ornate ? 1.5 : 1.05), 0.45);
    gablet.rotation.y = Math.PI / 4;
    gablet.scale.set(1, 1, 0.26);
    pg.add(gablet);

    if (ornate) {
      for (const sx of [-jambW / 2 + 0.3, jambW / 2 - 0.3]) {
        this.addGothicPinnacle(pg, sx, jambH - 0.2, 0.55, 2.8, m);
      }
    }

    parent.add(pg);
  }

  private addBalustrade(
    parent: THREE.Object3D,
    cx: number,
    baseY: number,
    cz: number,
    width: number,
    height: number,
    m: StudioMaterials
  ): void {
    const half = width / 2;
    const railH = 0.24;
    const postCount = 7;

    for (let side = 0; side < 4; side++) {
      const sg = new THREE.Group();
      sg.position.set(cx, baseY, cz);
      sg.rotation.y = (side * Math.PI) / 2;

      const topRail = new THREE.Mesh(
        new THREE.BoxGeometry(width, railH, 0.38),
        m.ashlarLight
      );
      topRail.position.set(0, height - railH / 2, half);
      sg.add(topRail);

      for (let i = 0; i < postCount; i++) {
        const px = -half + 0.45 + (i / (postCount - 1)) * (width - 0.9);
        const bal = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.14, height - railH, 6),
          m.ashlarDark
        );
        bal.position.set(px, (height - railH) / 2, half);
        sg.add(bal);
      }

      parent.add(sg);
    }
  }

  private addRenaissanceFinial(
    parent: THREE.Object3D,
    x: number,
    baseY: number,
    z: number,
    m: StudioMaterials
  ): void {
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.5, 0.62),
      m.ashlarDark
    );
    base.position.set(x, baseY + 0.25, z);
    parent.add(base);

    const urn = new THREE.Mesh(
      new THREE.ConeGeometry(0.32, 1.35, 8),
      m.ashlarLight
    );
    urn.position.set(x, baseY + 1.15, z);
    parent.add(urn);
  }

  // ---------------------------------------------------------------------------
  // Modo histórico Pre-1527 (1507) y Anotaciones 3D interactivas
  // ---------------------------------------------------------------------------

  private isAnnotationActive(ann: MonumentAnnotation): boolean {
    if (this.currentModel !== 'iglesia-asuncion') return true;
    if (this.pre1527Mode) {
      return ann.visibleInPre1527;
    }
    return !ann.onlyInPre1527;
  }

  private applyPre1527State(): void {
    if (this.currentModel === 'iglesia-asuncion') {
      if (this.churchTowerGroup) {
        this.churchTowerGroup.visible = !this.pre1527Mode;
      }
      if (this.churchPre1527Group) {
        this.churchPre1527Group.visible = this.pre1527Mode;
      }
    }

    for (const mk of this.annotationMarkers) {
      const visible = this.isAnnotationActive(mk.annotation);
      mk.mesh.visible = visible;
      mk.ring.visible = visible;
      mk.hitMesh.visible = visible;
    }

    if (
      this.selectedAnnotationId &&
      !this.getAnnotations().some((a) => a.id === this.selectedAnnotationId)
    ) {
      this.selectedAnnotationId = null;
      this.onSelectAnnotation?.(null);
    }
  }

  private buildAnnotationMarkers(annotations: MonumentAnnotation[]): void {
    if (!this.scene) return;
    const isChurch = this.currentModel === 'iglesia-asuncion';
    const orbR = isChurch ? 0.85 : 0.42;

    for (const ann of annotations) {
      const pos = new THREE.Vector3(...ann.worldPosition);

      const orbGeo = new THREE.SphereGeometry(orbR, 14, 14);
      const orbMat = new THREE.MeshStandardMaterial({
        color: 0xc9963b,
        emissive: 0x9e6c1d,
        emissiveIntensity: 0.35,
        roughness: 0.28,
        metalness: 0.65,
      });
      const mesh = new THREE.Mesh(orbGeo, orbMat);
      mesh.position.copy(pos);
      this.scene.add(mesh);

      const ringGeo = new THREE.RingGeometry(orbR * 1.35, orbR * 1.8, 24);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xf4e3b8,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.copy(pos);
      this.scene.add(ring);

      const hitGeo = new THREE.SphereGeometry(orbR * 2.6, 10, 10);
      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.position.copy(pos);
      hitMesh.userData = { annotationId: ann.id };
      this.scene.add(hitMesh);

      this.annotationMarkers.push({ annotation: ann, mesh, ring, hitMesh });
    }
  }

  private updateMarkerVisuals(): void {
    for (const mk of this.annotationMarkers) {
      const isSelected = mk.annotation.id === this.selectedAnnotationId;
      const isHovered = mk.annotation.id === this.hoveredAnnotationId;
      const mat = mk.mesh.material as THREE.MeshStandardMaterial;

      if (isSelected) {
        mat.emissiveIntensity = 0.85;
        mk.mesh.scale.setScalar(1.38);
      } else if (isHovered) {
        mat.emissiveIntensity = 0.6;
        mk.mesh.scale.setScalar(1.22);
      } else {
        mat.emissiveIntensity = 0.35;
        mk.mesh.scale.setScalar(1);
      }
    }
  }

  private emitProjectedAnnotations(force = false): void {
    if (!this.onAnnotationsProject || !this.camera || !this.renderer) return;
    const now = performance.now();
    if (!force && now - this.lastProjectionEmit < 32) return;
    this.lastProjectionEmit = now;

    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (w === 0 || h === 0) return;

    const projected: ProjectedAnnotation[] = [];
    for (const mk of this.annotationMarkers) {
      const active = this.isAnnotationActive(mk.annotation);
      if (!active) continue;

      this.tmpVec.set(...mk.annotation.worldPosition);
      this.tmpVec.project(this.camera);

      const inFront = this.tmpVec.z >= -1 && this.tmpVec.z <= 1;
      const x = (this.tmpVec.x * 0.5 + 0.5) * w;
      const y = (-this.tmpVec.y * 0.5 + 0.5) * h;

      projected.push({
        ...mk.annotation,
        x,
        y,
        visible: inFront && x >= -24 && x <= w + 24 && y >= -24 && y <= h + 24,
      });
    }

    this.onAnnotationsProject(projected);
  }

  // ---------------------------------------------------------------------------
  // Interacción, animación y ciclo de vida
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
    const w = Math.max(this.container.clientWidth, 1);
    const h = Math.max(this.container.clientHeight, 1);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.emitProjectedAnnotations(true);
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

  private pickAnnotation(event: PointerEvent): MonumentAnnotation | null {
    if (!this.renderer || !this.camera) return null;
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;

    this.pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.annotationMarkers
      .filter((mk) => mk.hitMesh.visible)
      .map((mk) => mk.hitMesh);
    const intersects = this.raycaster.intersectObjects(hits, false);
    if (intersects.length === 0) return null;

    const id = intersects[0].object.userData?.annotationId as
      | string
      | undefined;
    return (
      this.annotationMarkers.find((mk) => mk.annotation.id === id)
        ?.annotation ?? null
    );
  }

  private readonly handlePointerMove = (event: PointerEvent): void => {
    if (!this.renderer || this.disposed) return;
    const ann = this.pickAnnotation(event);
    const nextId = ann ? ann.id : null;
    if (nextId !== this.hoveredAnnotationId) {
      this.hoveredAnnotationId = nextId;
      this.renderer.domElement.style.cursor = ann ? 'pointer' : 'grab';
      this.updateMarkerVisuals();
      this.onHoverAnnotation?.(ann);
    }
  };

  private readonly handlePointerDown = (event: PointerEvent): void => {
    this.isPointerDown = true;
    this.pointerDownPos = { x: event.clientX, y: event.clientY };
    if (this.renderer && !this.hoveredAnnotationId) {
      this.renderer.domElement.style.cursor = 'grabbing';
    }
  };

  private readonly handlePointerUp = (event: PointerEvent): void => {
    if (!this.isPointerDown) return;
    this.isPointerDown = false;
    if (this.renderer) {
      this.renderer.domElement.style.cursor = this.hoveredAnnotationId
        ? 'pointer'
        : 'grab';
    }

    const moved = Math.hypot(
      event.clientX - this.pointerDownPos.x,
      event.clientY - this.pointerDownPos.y
    );
    if (moved > 5) return;

    const ann = this.pickAnnotation(event);
    if (ann) {
      this.selectedAnnotationId = ann.id;
      this.updateMarkerVisuals();
      this.onSelectAnnotation?.(ann);
    }
  };

  private readonly handlePointerLeave = (): void => {
    this.isPointerDown = false;
    if (this.hoveredAnnotationId !== null) {
      this.hoveredAnnotationId = null;
      this.updateMarkerVisuals();
      this.onHoverAnnotation?.(null);
    }
  };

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

    // Orientar anillos de anotaciones hacia la cámara con latido suave
    if (this.camera) {
      for (let i = 0; i < this.annotationMarkers.length; i++) {
        const mk = this.annotationMarkers[i];
        if (!mk.ring.visible) continue;
        mk.ring.quaternion.copy(this.camera.quaternion);
        if (!this.reducedMotion) {
          const s = 1 + Math.sin(elapsed * 2.4 + i) * 0.1;
          mk.ring.scale.setScalar(s);
        }
      }
    }

    this.controls?.update();

    if (this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
      this.emitProjectedAnnotations(false);
    }
  };
}
