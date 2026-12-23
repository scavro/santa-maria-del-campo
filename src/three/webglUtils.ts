import * as THREE from 'three';
import type { WebGLStatus } from './types';

/**
 * Comprueba de forma segura si el navegador dispone de soporte WebGL funcional.
 */
export function checkWebGLSupport(): WebGLStatus {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return {
      supported: false,
      reason: 'Entorno sin DOM disponible para inicializar WebGL.',
    };
  }

  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('experimental-webgl');

    if (!gl) {
      return {
        supported: false,
        reason:
          'Tu navegador o dispositivo no tiene habilitada la aceleración WebGL necesaria para mostrar la reconstrucción 3D.',
      };
    }

    const loseExt = (gl as WebGLRenderingContext).getExtension?.(
      'WEBGL_lose_context'
    );
    loseExt?.loseContext();

    return { supported: true };
  } catch (err) {
    return {
      supported: false,
      reason:
        err instanceof Error
          ? `No se pudo inicializar WebGL: ${err.message}`
          : 'No se pudo inicializar el contexto WebGL.',
    };
  }
}

/**
 * Respeta la preferencia de accesibilidad `prefers-reduced-motion`.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Libera recursivamente geometrías, materiales y texturas de un subárbol Three.js.
 */
export function disposeObject3D(root: THREE.Object3D): void {
  const disposedGeometries = new Set<THREE.BufferGeometry>();
  const disposedMaterials = new Set<THREE.Material>();
  const disposedTextures = new Set<THREE.Texture>();

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry && !disposedGeometries.has(mesh.geometry)) {
      mesh.geometry.dispose();
      disposedGeometries.add(mesh.geometry);
    }

    const matProp = mesh.material;
    if (!matProp) return;

    const materials = Array.isArray(matProp) ? matProp : [matProp];
    for (const mat of materials) {
      if (!mat || disposedMaterials.has(mat)) continue;
      for (const value of Object.values(mat)) {
        if (value instanceof THREE.Texture && !disposedTextures.has(value)) {
          value.dispose();
          disposedTextures.add(value);
        }
      }
      mat.dispose();
      disposedMaterials.add(mat);
    }
  });
}

/**
 * Normaliza una geometría para fusión segura con `mergeGeometries`:
 * - Convierte a no indexada
 * - Asegura normales
 * - Elimina `uv` opcionalmente para compatibilidad homogénea
 * - Aplica color de vértice RGB uniforme
 */
export function prepareGeometryForMerge(
  source: THREE.BufferGeometry,
  color: THREE.Color
): THREE.BufferGeometry {
  const geom = source.index ? source.toNonIndexed() : source.clone();
  if (geom.getAttribute('uv')) {
    geom.deleteAttribute('uv');
  }
  if (!geom.getAttribute('normal')) {
    geom.computeVertexNormals();
  }
  const posAttr = geom.getAttribute('position');
  const count = posAttr.count;
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }
  geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geom;
}

/**
 * Genera una textura procedural de sillería caliza castellana (100 % offline).
 */
export function createLimestoneAshlarTexture(
  baseHex = '#dfd0b4',
  mortarHex = '#b9a688',
  repeatX = 3,
  repeatY = 3
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    // Grano calizo sutil
    let seed = 42131;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const rows = 12;
    const cols = 6;
    const rowH = size / rows;
    const colW = size / cols;

    for (let r = 0; r < rows; r++) {
      const offset = r % 2 === 0 ? 0 : colW * 0.5;
      for (let c = -1; c <= cols; c++) {
        const x = c * colW + offset;
        const y = r * rowH;
        const shade = Math.round((rand() - 0.5) * 18);
        ctx.fillStyle = `rgba(${shade > 0 ? 255 : 110}, ${shade > 0 ? 248 : 94}, ${
          shade > 0 ? 232 : 72
        }, ${Math.abs(shade) / 140})`;
        ctx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);

        ctx.strokeStyle = mortarHex;
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 0.5, y + 0.5, colW - 1, rowH - 1);
      }
    }

    // Pátina y porosidad mineral
    for (let i = 0; i < 2400; i++) {
      const px = rand() * size;
      const py = rand() * size;
      const alpha = 0.03 + rand() * 0.05;
      ctx.fillStyle =
        rand() > 0.5
          ? `rgba(92, 74, 52, ${alpha})`
          : `rgba(255, 250, 238, ${alpha})`;
      ctx.fillRect(px, py, 2, 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  return tex;
}

/**
 * Genera una textura procedural de mampostería y tapial medieval.
 */
export function createRubbleTapialTexture(
  repeatX = 2,
  repeatY = 2
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#c4ae8c';
    ctx.fillRect(0, 0, size, size);

    let seed = 1527;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    // Bandas horizontales de tapial
    for (let y = 0; y < size; y += 64) {
      ctx.fillStyle = `rgba(122, 98, 70, ${0.06 + rand() * 0.08})`;
      ctx.fillRect(0, y, size, 32);
      ctx.strokeStyle = 'rgba(104, 84, 60, 0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y);
      ctx.stroke();
    }

    // Mampuestos irregulares
    for (let i = 0; i < 420; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const w = 14 + rand() * 28;
      const h = 10 + rand() * 18;
      const tone = 165 + Math.round((rand() - 0.5) * 44);
      ctx.fillStyle = `rgb(${tone}, ${tone - 16}, ${tone - 36})`;
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = 'rgba(90, 74, 54, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(x, y, w, h);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  return tex;
}

/**
 * Genera textura procedural de teja árabe castellana en terracota cálida.
 */
export function createTerracottaRoofTexture(
  repeatX = 4,
  repeatY = 4
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#a4573a';
    ctx.fillRect(0, 0, size, size);

    let seed = 1491;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const cols = 16;
    const rows = 10;
    const cw = size / cols;
    const rh = size / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * cw;
        const y = r * rh;
        const delta = Math.round((rand() - 0.5) * 28);
        ctx.fillStyle = `rgb(${164 + delta}, ${88 + Math.round(delta * 0.65)}, ${
          58 + Math.round(delta * 0.45)
        })`;
        ctx.fillRect(x + 1, y + 1, cw - 2, rh - 1);

        // Sombra de cobija/canal
        ctx.fillStyle = 'rgba(58, 28, 16, 0.25)';
        ctx.fillRect(x, y, 2, rh);
        ctx.fillStyle = 'rgba(58, 28, 16, 0.22)';
        ctx.fillRect(x, y + rh - 2, cw, 2);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  return tex;
}

/**
 * Genera textura procedural de calzada empedrada para los arcos de la muralla.
 */
export function createCobblestoneTexture(
  repeatX = 4,
  repeatY = 4
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#9a8e7a';
    ctx.fillRect(0, 0, size, size);

    let seed = 1608;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const rows = 16;
    const cols = 12;
    const rh = size / rows;
    const cw = size / cols;

    for (let r = 0; r < rows; r++) {
      const offset = r % 2 === 0 ? 0 : cw * 0.5;
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + offset;
        const y = r * rh;
        const v = 148 + Math.round((rand() - 0.5) * 34);
        ctx.fillStyle = `rgb(${v + 8}, ${v + 2}, ${v - 10})`;
        ctx.beginPath();
        ctx.roundRect(x + 1.5, y + 1.5, cw - 3, rh - 3, 3);
        ctx.fill();
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  return tex;
}

/**
 * Genera textura de rosa de los vientos discreta para el pedestal circular de museo.
 */
export function createCompassPedestalTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;

    // Piedra caliza cálida con ligero degradado radial
    const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, size * 0.5);
    grad.addColorStop(0, '#e9dfc9');
    grad.addColorStop(0.78, '#dfd2b7');
    grad.addColorStop(1, '#cfc0a0');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Anillos grabados en bronce envejecido
    ctx.strokeStyle = 'rgba(138, 108, 66, 0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.465, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(138, 108, 66, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.44, 0, Math.PI * 2);
    ctx.stroke();

    // Marcas de grados cada 15°
    for (let deg = 0; deg < 360; deg += 15) {
      const rad = (deg * Math.PI) / 180;
      const isCardinal = deg % 90 === 0;
      const rIn = size * (isCardinal ? 0.42 : 0.44);
      const rOut = size * 0.465;
      ctx.strokeStyle = isCardinal
        ? 'rgba(122, 92, 52, 0.65)'
        : 'rgba(138, 108, 66, 0.32)';
      ctx.lineWidth = isCardinal ? 3 : 1.5;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(rad) * rIn, cy + Math.sin(rad) * rIn);
      ctx.lineTo(cx + Math.cos(rad) * rOut, cy + Math.sin(rad) * rOut);
      ctx.stroke();
    }

    // Puntos cardinales (en plano XZ con Norte = -Z = arriba del canvas)
    ctx.fillStyle = 'rgba(104, 78, 44, 0.82)';
    ctx.font = '600 32px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const labelR = size * 0.39;
    ctx.fillText('N', cx, cy - labelR);
    ctx.fillText('S', cx, cy + labelR);
    ctx.fillText('E', cx + labelR, cy);
    ctx.fillText('O', cx - labelR, cy);

    // Pequeña flecha hacia el Norte
    ctx.fillStyle = 'rgba(138, 104, 56, 0.65)';
    ctx.beginPath();
    ctx.moveTo(cx, cy - size * 0.455);
    ctx.lineTo(cx - 8, cy - size * 0.428);
    ctx.lineTo(cx + 8, cy - size * 0.428);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
