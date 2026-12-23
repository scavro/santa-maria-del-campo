# Santa María del Campo (Burgos) · Historia, Archivo Documental y Reconstrucción 3D

Portal histórico estático, archivo documental verificado, reconstrucción 3D híbrida y vídeo documental narrado (≤ 2 minutos) sobre la **Villa de Santa María del Campo (Burgos, comarca del Arlanza)**, histórica **Cabeza de las Behetrías de Castilla**.

## Principios editoriales y rigor documental

- **Cero datos inventados:** Cada fecha, cifra, personaje, atribución arquitectónica y enlace procede de fuentes primarias digitalizadas, estudios académicos contrastados o registros oficiales (BOE, INE, JCYL, *Libro Becerro de las Behetrías* de 1352, Jerónimo Zurita, *Diccionario* de Pascual Madoz de 1846, OpenStreetMap, Copernicus DEM e IGN).
- **Lagunas documentales explícitas:** Todo aquello que no puede probarse en archivos abiertos (ausencia de fundador nominal o carta puebla, cifras internas del Catastro de Ensenada de 1752 en PARES, atribución documental primaria del hospedaje regio de 1507 a la Casa del Cordón, contratos notariales de Berruguete y tapices) figura declarado de forma transparente.
- **Transparencia visual:** Todas las escenas 3D interactivas y todas las láminas ilustradas del documental llevan visiblemente la etiqueta **`Recreación artística`**, diferenciándolas de las fotografías reales con licencia libre de Wikimedia Commons y de la cartografía real.
- **Español de España:** Toda la obra, el guion, los subtítulos y la interfaz están redactados íntegramente en castellano de España.

## Estructura del repositorio

```text
├── data/raw/osm-village.json                # Cartografía real OSM (1.690 edificios, 517 calles, DEM 20×20)
├── docs/
│   ├── investigacion/                       # 4 expedientes archivísticos base (Edad Media, Moderna/Contemp., Patrimonio, OSM)
│   ├── historia/                            # Historia completa verificada y guion del documental de 2 min
│   ├── auditoria/                           # Informes independientes de veracidad histórica (Fases 1 y 2) y QA técnico
│   └── video/youtube-subida-guia.md         # Guía, capítulos y créditos para publicar el documental en YouTube
├── public/
│   ├── assets/archivo/                      # 18 fotografías/planos verificados de Wikimedia Commons + manifest.json
│   ├── assets/recreaciones/                 # 2 mapas cartográficos reales + 5 láminas museísticas del documental
│   ├── data/osm-village.json                # Dataset geográfico servido a la escena 3D real
│   └── video/                               # Documental MP4 (01:50), subtítulos WebVTT/SRT y póster
├── scripts/                                 # Scripts reproducibles de descarga Commons y montaje FFmpeg + TTS
├── src/
│   ├── data/                                # Dataset canónico tipado en TypeScript (fuente única de verdad)
│   ├── three/                               # Motor 3D híbrido en Three.js (terreno OSM+DEM y 4 maquetas detalladas)
│   ├── components/                          # Interfaz editorial accesible en React 19 + TypeScript
│   └── styles/                              # Diseño editorial castellano responsive
└── .github/workflows/deploy-pages.yml       # Despliegue automatizado en GitHub Pages
```

## Desarrollo local y compilación

```bash
npm install
npm run dev      # Servidor de desarrollo local
npm run build    # Comprobación estricta TypeScript + compilación estática en dist/
npm run preview  # Vista previa de la compilación de producción
```

## Incrustación del documental desde YouTube

El documental narrado completo (`01:50`, `1280×720`, H.264/AAC, `16,83 MB`) y los subtítulos en español de España se encuentran listos para subir en:
- `public/video/santa-maria-del-campo-documental.mp4`
- `public/video/santa-maria-del-campo-documental.srt`

Tras subirlo a YouTube siguiendo [docs/video/youtube-subida-guia.md](docs/video/youtube-subida-guia.md), basta con copiar el identificador del vídeo en `src/data/video.ts`:

```ts
export const DOCUMENTAL_VIDEO: ConfiguracionDocumental = {
  youtubeVideoId: 'TU_ID_DE_YOUTUBE',
  ...
```

Mientras `youtubeVideoId` permanezca vacío, la web muestra automáticamente el reproductor HTML5 local de respaldo con la pista de subtítulos WebVTT y una vista previa manual de ID de YouTube.

## Atribuciones principales

- **Cartografía y edificios 3D reales:** `© OpenStreetMap contributors` (ODbL 1.0), `Copernicus DEM GLO-90` vía Open-Meteo (CC BY 4.0) e `IGN`.
- **Fotografías y planos históricos:** Autores de Wikimedia Commons bajo licencias CC0, Dominio público, CC BY-SA 2.0 / 3.0 / 3.0 es / 4.0 (ver detalle completo en `public/assets/archivo/manifest.json` y en la galería de la web).
- **Música del documental:** *Medieval Dream* de Frank Schröter (CC BY 4.0, Wikimedia Commons).
- **Datos oficiales:** Instituto Nacional de Estadística (INE, código `09350`), Boletín Oficial del Estado (BOE, Decretos de 1931, 1949 y Orden de 2008) y Junta de Castilla y León (Catálogo BIC, ficha `3319`).
