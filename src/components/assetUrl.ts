/// <reference types="vite/client" />

/**
 * Resuelve rutas relativas dentro de `public/` respetando `import.meta.env.BASE_URL`
 * (compatible con desarrollo local `/` y despliegue en GitHub Pages `/santa-maria-del-campo/`).
 */
export function assetUrl(relativePath: string): string {
  const rawBase = import.meta.env.BASE_URL || '/';
  const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  return `${base}${relativePath.replace(/^\/+/, '')}`;
}

export function formatCoords(lat: number, lon: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lonDir = lon >= 0 ? 'E' : 'O';
  return `${Math.abs(lat).toFixed(6)}° ${latDir}, ${Math.abs(lon).toFixed(6)}° ${lonDir}`;
}
