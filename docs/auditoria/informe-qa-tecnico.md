# Informe de Auditoría Técnica y de Calidad (QA) — Santa María del Campo (Burgos)

- **Proyecto auditado:** `/home/scavro/Projectox/0000 OK 0000/Santa Maria Del Campo A/`
- **Ámbito:** Compilación TypeScript/Vite, rutas y activos para GitHub Pages (`/santa-maria-del-campo/`), vídeo documental y subtítulos, arquitectura 3D híbrida, cumplimiento estricto de requisitos editoriales, estaticidad y accesibilidad.
- **Resultado global actual:** **APROBADO PARA PUBLICACIÓN (0 fallos `[CRÍTICO]`, 2 advertencias menores no bloqueantes, 100 % de requisitos cumplidos)** *(tras la ronda de corrección y re-verificación documentada en la Sección 6)*.

---

## 1. Resumen ejecutivo por severidad y responsable

| ID | Severidad | Resumen del hallazgo | Archivo(s) afectado(s) | Creador responsable |
| :--- | :---: | :--- | :--- | :--- |
| **QA-01** | `[CRÍTICO]` | Desfase de `0,4 s` a `1,5 s` entre los códigos de tiempo de las 7 escenas en `src/data/video.ts` y los cortes reales del vídeo montado (rompe el salto por escena y corta inicios de locución). | `src/data/video.ts` (L31–L186) | **Arquitecto Dataset** |
| **QA-02** | `[CRÍTICO]` | Instrucciones de integración de YouTube en la guía con nombres de constantes/campos inexistentes (`DOCUMENTARY_VIDEO`, `youtubeId`), rutas con `/` inicial prohibidas en GitHub Pages y capítulos truncados por defecto (`floor`) antes de los cortes reales. | `docs/video/youtube-subida-guia.md` (L31–L38, L70–L88) | **Editor Documental** |
| **QA-03** | `[CRÍTICO]` | Doble subtítulo superpuesto por defecto en el reproductor HTML5 local: el MP4 lleva subtítulos ASS quemados y `<track kind="captions">` incluye `default`. | `src/components/DocumentarySection.tsx` (L104–L110) | **Arquitecto Frontend** |
| **QA-04** | `[ADVERTENCIA]` | Chunks JS de producción > 500 kB (`index` 524,11 kB, `three` 512,19 kB) con aviso de Vite; `react-dom/client` y `OrbitControls` caen en el chunk principal `index`. | `vite.config.ts` (L8–L16), `src/App.tsx` (L13) | **Arquitecto Frontend** |
| **QA-05** | `[ADVERTENCIA]` | Nombre de archivo interno del repositorio (`03-patrimonio-personajes.md`) expuesto literalmente al usuario final como «Respaldo documental» en la maqueta 3D del Arco de la Costana. | `src/three/MonumentDetailScene.ts` (L175) | **Ingeniero 3D** |
| **QA-06** | `[ADVERTENCIA]` | Desalineación editorial menor entre `descripcionVisual` / `tituloCartela` de `src/data/video.ts` (escenas 5 y 6) y lo que muestra realmente el vídeo renderizado. | `src/data/video.ts` (L140, L157) | **Arquitecto Dataset** |
| **QA-07** | `[ADVERTENCIA]` | Detalles de HTML semántico y ARIA: `<p>` directo dentro de `<dl><div>` en `Hero.tsx`; salto de encabezados `<h2> → <h4>` en tarjetas de `ArchiveCatalog.tsx`; falta `aria-controls` + `id` en pestañas de `Hybrid3DExplorer.tsx`. | `src/components/Hero.tsx` (L79–L119), `src/components/ArchiveCatalog.tsx` (L46, L129), `src/components/Hybrid3DExplorer.tsx` (L322–L360, L578) | **Arquitecto Frontend** |
| **QA-08** | `[ADVERTENCIA]` | 7 láminas JPG en `public/assets/recreaciones/` se copian a `dist/` sin estar referenciadas desde la interfaz web. | `public/assets/recreaciones/*.jpg` | **Editor Documental** / **Arquitecto Frontend** |
| **QA-09** | `[ADVERTENCIA]` | `handleFocusLandmark` fija `epoch: 'medieval'` en el estado `SceneLandmarkHit` al seleccionar cualquier hito desde la lista lateral. | `src/components/Hybrid3DExplorer.tsx` (L255–L272) | **Ingeniero 3D** / **Arquitecto Frontend** |

---

## 2. Hallazgos `[CRÍTICO]` (corrección obligatoria)

### `[CRÍTICO]` QA-01 — Desfase de tiempos de las 7 escenas en `src/data/video.ts` respecto al MP4 real
- **Creador responsable:** `Arquitecto Dataset`
- **Archivo y líneas:** `src/data/video.ts` (L31–L186)
- **Evidencia exacta:**
  Al contrastar los tiempos declarados en `src/data/video.ts` con el montaje final verificado (`public/video/santa-maria-del-campo-documental.mp4`, `scripts/tmp/timeline_report.json`, marcas exactas de locución en `public/video/santa-maria-del-campo-documental.vtt` y comprobación visual en el fotograma extraído a `t = 14,0 s`), existen desfases de hasta **1,5 s** en todos los cortes intermedios:

| Escena | `src/data/video.ts` | Vídeo real (`timeline_report.json` / MP4) | Voz real en VTT (inicio–fin) | Desfase inicio / fin | Efecto práctico en la web |
| :---: | :---: | :---: | :---: | :---: | :--- |
| **1** | `0–14` (`00:00–00:14`) | `0,0–15,2 s` (`15,2 s`) | `01,300–14,565 s` | `0,0 s` / `-1,2 s` | A los `14,0 s` sigue viéndose el mapa 1 y sonando «alfoz de Muñó», pero la UI ya marca la Escena 2. |
| **2** | `14–31` (`00:14–00:31`) | `15,2–29,6 s` (`14,4 s`) | `16,450–28,953 s` | `-1,2 s` / `+1,4 s` | Pulsar «Escena 2» salta al final de la Escena 1 (`14 s`). |
| **3** | `31–46` (`00:31–00:46`) | `29,6–45,3 s` (`15,7 s`) | `30,850–44,682 s` | `+1,4 s` / `+0,7 s` | Pulsar «Escena 3» salta a `31,0 s`, **cortando el inicio de la voz** (`30,850 s`). |
| **4** | `46–62` (`00:46–01:02`) | `45,3–61,2 s` (`15,9 s`) | `46,550–60,565 s` | `+0,7 s` / `+0,8 s` | Salta a `46,0 s` (0,7 s tarde respecto al fundido visual). |
| **5** | `62–78` (`01:02–01:18`) | `61,2–77,6 s` (`16,4 s`) | `62,450–76,901 s` | `+0,8 s` / `+0,4 s` | Salta a `62,0 s` (0,8 s tarde respecto al fundido visual). |
| **6** | `78–94` (`01:18–01:34`) | `77,6–92,5 s` (`14,9 s`) | `78,850–91,865 s` | `+0,4 s` / `+1,5 s` | Invade `1,5 s` de la Escena 7 antes de cambiar el estado activo. |
| **7** | `94–110` (`01:34–01:50`) | `92,5–110,0 s` (`17,5 s`) | `93,750–107,528 s` | `+1,5 s` / `0,0 s` | Pulsar «Escena 7» salta a `94,0 s`, **cortando el inicio de la voz** (`93,750 s`). |

- **Acción correctora:** Actualizar en `src/data/video.ts` los campos `tiempoInicioSeg`, `tiempoFinSeg`, `duracionSeg` y `codigoTiempo` de las 7 escenas con los tiempos exactos del vídeo montado (`0–15.2`, `15.2–29.6`, `29.6–45.3`, `45.3–61.2`, `61.2–77.6`, `77.6–92.5`, `92.5–110.0`), y sincronizar el formato `MM:SS` mostrado en `codigoTiempo` con los capítulos de YouTube (`00:00–00:15`, `00:15–00:30`, `00:30–00:45`, `00:45–01:01`, `01:01–01:18`, `01:18–01:33`, `01:33–01:50`).

---

### `[CRÍTICO]` QA-02 — Guía de subida a YouTube desalineada con el código real de `src/data/video.ts` y capítulos truncados
- **Creador responsable:** `Editor Documental`
- **Archivo y líneas:** `docs/video/youtube-subida-guia.md` (L31–L38 y L70–L88)
- **Evidencia exacta:**
  1. En la sección 4 (L74–L86), el fragmento de ejemplo indica editar:
     ```ts
     export const DOCUMENTARY_VIDEO = {
       youtubeId: "AbCdEf12345",
       localMp4: "/video/santa-maria-del-campo-documental.mp4",
       captionsVtt: "/video/santa-maria-del-campo-documental.vtt",
       poster: "/video/poster-documental.jpg",
       durationSeconds: 110,
     };
     ```
     En el proyecto real (`src/data/video.ts`), el símbolo exportado se llama **`DOCUMENTAL_VIDEO`**, la propiedad se llama **`youtubeVideoId`** (no `youtubeId`), y las rutas son relativas sin `/` inicial (`localMp4Path: 'video/...'`, `captionsVttPath: 'video/...'`, `posterPath: 'video/...'`) para funcionar bajo `/santa-maria-del-campo/` en GitHub Pages.
  2. En la lista de capítulos para YouTube (L31–L38), las marcas se truncaron hacia abajo (`00:29` para `29,6 s`, `01:17` para `77,6 s`, `01:32` para `92,5 s`), lo que provoca que al pulsar los capítulos 3, 6 y 7 en YouTube se muestren `0,5–0,6 s` de la escena anterior antes del fundido. Redondeando al segundo más próximo (`00:00`, `00:15`, `00:30`, `00:45`, `01:01`, `01:18`, `01:33`), cada capítulo cae dentro del `lead_in` visual de su propia escena y siempre antes del inicio de voz (`30,85 s`, `78,85 s`, `93,75 s`). También debe actualizarse la mención de rango `(00:15–01:32)` de las líneas 42 y 67 a `(00:15–01:33)`.
- **Acción correctora:** Corregir el bloque de ejemplo de la sección 4 para que refleje exactamente `DOCUMENTAL_VIDEO.youtubeVideoId` y las rutas relativas reales de `src/data/video.ts`, y ajustar los capítulos de YouTube a `00:00 / 00:15 / 00:30 / 00:45 / 01:01 / 01:18 / 01:33`.

---

### `[CRÍTICO]` QA-03 — Doble subtítulo superpuesto por defecto en el reproductor HTML5 local
- **Creador responsable:** `Arquitecto Frontend`
- **Archivo y líneas:** `src/components/DocumentarySection.tsx` (L104–L110)
- **Evidencia exacta:**
  - `public/video/santa-maria-del-campo-documental.mp4` incluye subtítulos ASS quemados permanentemente en la franja inferior del vídeo (`scripts/build_documentary_video.py:1699`, verificado visualmente en fotogramas de las 7 escenas).
  - En `src/components/DocumentarySection.tsx:104-110`:
    ```tsx
    <track
      kind="captions"
      src={assetUrl(DOCUMENTAL_VIDEO.captionsVttPath)}
      srcLang="es"
      label="Español (España)"
      default
    />
    ```
  - La presencia del atributo `default` hace que los navegadores muestren automáticamente la pista WebVTT encima de los subtítulos quemados en el MP4, provocando doble texto superpuesto en pantalla desde el primer segundo de reproducción.
- **Acción correctora:** Mantener el elemento `<track kind="captions" src={assetUrl(DOCUMENTAL_VIDEO.captionsVttPath)} srcLang="es" label="Español (España)" />` para preservar la accesibilidad y los controles nativos CC, **eliminando el atributo `default`** (e indicar de forma breve en la barra informativa que el vídeo incorpora subtítulos integrados y pista accesible WebVTT opcional).

---

## 3. Hallazgos `[ADVERTENCIA]` (mejoras recomendadas)

### `[ADVERTENCIA]` QA-04 — Tamaño de chunks JS superior a 500 kB y aviso de Vite
- **Creador responsable:** `Arquitecto Frontend`
- **Archivos:** `vite.config.ts` (L8–L16), `src/App.tsx` (L13)
- **Evidencia exacta:**
  `npm run build` genera:
  - `dist/assets/index-CvI24pcu.js`: **524,11 kB** (gzip `154,20 kB`) — supera el umbral de 500 kB de Vite.
  - `dist/assets/three-ATpMCQI6.js`: **512,19 kB** (gzip `131,09 kB`) — supera el umbral de 500 kB de Vite.
  - `dist/assets/react-BpaniaUk.js`: **12,35 kB** (gzip `4,34 kB`).
  - `dist/assets/index-BPfNHmdm.css`: **30,47 kB** (gzip `6,56 kB`).
  - Al inspeccionar los bundles, `react-dom/client` (`createRoot`) y `three/examples/jsm/controls/OrbitControls.js` quedaron dentro de `index` en vez de separarse en `react` y `three` debido a la configuración de objeto estático en `manualChunks`.
- **Recomendación:** Usar función `manualChunks(id)` en `vite.config.ts` y cargar `Hybrid3DExplorer` de forma diferida con `React.lazy()` para bajar el bundle inicial por debajo de 250 kB.

### `[ADVERTENCIA]` QA-05 — Ruta de archivo interno expuesta en la UI 3D
- **Creador responsable:** `Ingeniero 3D`
- **Archivo:** `src/three/MonumentDetailScene.ts` (L175)
- **Evidencia exacta:** En la anotación `arco-costana-escudo`, el campo visible al usuario en pantalla dice:
  `sourceNote: 'Investigación histórica local (03-patrimonio-personajes.md)'`.
- **Recomendación:** Reemplazar por cita historiográfica pública (p. ej., `'Archivo General de Simancas (1608); Ayuntamiento de Santa María del Campo'`).

### `[ADVERTENCIA]` QA-06 — Desajuste descriptivo menor entre `src/data/video.ts` y el montaje final en escenas 5 y 6
- **Creador responsable:** `Arquitecto Dataset`
- **Archivo:** `src/data/video.ts` (L140 y L157)
- **Evidencia exacta:**
  - Escena 5 (L140): `descripcionVisual` describe «canteros y andamios alzando la torre plateresca... mientras los maestros examinan las trazas en pergamino», cuando el vídeo montado (`escena-05-buena-moza-1527.jpg`) muestra un tríptico museístico de estudio con la foto de la Torre de Siloé, la planta histórica de Vicente Lampérez (1920) y la foto del trascoro de Pedro Berruguete.
  - Escena 6 (L157): `tituloCartela` dice `'Resistencia señorial y Guerra de la Independencia'`, mientras la cartela en pantalla del vídeo muestra `'Resistencia y Guerra de la Independencia'`.
- **Recomendación:** Alinear ambas cadenas de texto en `src/data/video.ts` con el montaje final.

### `[ADVERTENCIA]` QA-07 — Detalles de HTML semántico y accesibilidad WAI-ARIA
- **Creador responsable:** `Arquitecto Frontend`
- **Archivos y líneas:**
  - `src/components/Hero.tsx` (L79–L119): cada `<div className="metric-card">` dentro de `<dl className="hero-metrics">` incluye un `<p className="metric-sub">` hermano de `<dt>` y `<dd>`, lo cual no es válido según el modelo de contenido de `<dl>` en HTML5 (solo permite `<dt>` y `<dd>`). Debe convertirse en `<dd className="metric-sub">`.
  - `src/components/ArchiveCatalog.tsx` (L46 y L129): tras `<h2 className="section-title">` se pasa directamente a `<h4>{entry.titulo}</h4>` en las tarjetas de fuentes sin un `<h3>` intermedio. Conviene cambiar a `<h3>` o anteponer un encabezado `<h3>` (p. ej. con `.sr-only`).
  - `src/components/Hybrid3DExplorer.tsx` (L322–L360 y L578): los paneles `role="tabpanel"` poseen `aria-labelledby`, pero los botones `role="tab"` carecen de `aria-controls` enlazado al `id` del panel correspondiente.

### `[ADVERTENCIA]` QA-08 — Láminas de `public/assets/recreaciones/` no enlazadas desde la web
- **Creador responsable:** `Editor Documental` / `Arquitecto Frontend`
- **Archivo:** `public/assets/recreaciones/*.jpg` (7 archivos, ~3,2 MB)
- **Evidencia exacta:** Las 7 láminas 1920×1080 generadas por `scripts/build_documentary_video.py` están presentes en `public/assets/recreaciones/` (todas con sus cabeceras y la etiqueta `Recreación artística` en las escenas 2–6) y se copian en `dist/assets/recreaciones/`, pero no se referencian desde ningún componente de `src/`. No supone fallo técnico (`dist/` ocupa 29 MB totales), aunque conviene decidir si se aprovechan como miniaturas en las tarjetas de escena de `DocumentarySection.tsx` o se mueven a `docs/video/laminas/` para aligerar el artefacto de GitHub Pages.

### `[ADVERTENCIA]` QA-09 — Metadato de época fijo al seleccionar hitos desde la lista del mapa 3D
- **Creador responsable:** `Ingeniero 3D` / `Arquitecto Frontend`
- **Archivo:** `src/components/Hybrid3DExplorer.tsx` (L255–L272)
- **Evidencia exacta:** `handleFocusLandmark` rellena `epoch: 'medieval', epochs: ['medieval']` de forma literal para cualquier hito pulsado desde la lista lateral (incluso contemporáneos como el Silo o el Ayuntamiento). Actualmente no se muestra en la UI, pero conviene obtener el `SceneLandmarkHit` real desde `VillageMapScene`.

---

## 4. Comprobaciones `[APROBADO]`

### `[APROBADO]` 4.1. Compilación TypeScript y empaquetado de producción
- Comando ejecutado: `npm run build` (`tsc --noEmit && vite build`).
- Resultado: **Código de salida `0`**, **0 errores de TypeScript**, **0 errores de Vite**, tiempo de compilación `2,06 s`.
- `dist/index.html` resuelve todos los scripts y hojas de estilo con la ruta base `/santa-maria-del-campo/assets/...`.

### `[APROBADO]` 4.2. Integridad de rutas y activos para GitHub Pages (`/santa-maria-del-campo/`)
- **18/18 piezas** de `public/assets/archivo/*` referenciadas en `src/data/patrimonio.ts`, `Header.tsx` y `Hero.tsx` existen en `public/` y en `dist/` y coinciden al 100 % con `public/assets/archivo/manifest.json`.
- **4/4 recursos** de `public/video/*` (`santa-maria-del-campo-documental.mp4`, `.vtt`, `.srt`, `poster-documental.jpg`) referenciados en `src/data/video.ts` existen en `public/` y `dist/`.
- `public/data/osm-village.json` (`549,3 KB`, idéntico byte a byte a `data/raw/osm-village.json`) existe en `public/data/` y `dist/data/` y contiene los `1.690` edificios, `517` calles, `14` plazas, `25` hitos urbanos y malla DEM `20×20`.
- **0 rutas absolutas rotas** (`"/assets/..."`, `"/video/..."`, `"/data/..."`) en todo `src/`; todas pasan por `assetUrl()` (`src/components/assetUrl.ts`), que usa `import.meta.env.BASE_URL`.
- **0 enlaces internos `#...` rotos** entre navegación, botones CTA y secciones (`#inicio`, `#contenido-principal`, `#explorador-3d`, `#documental`, `#historia`, `#patrimonio`, `#personajes`, `#archivo`).

### `[APROBADO]` 4.3. Especificaciones técnicas del vídeo documental y validez de subtítulos
- Comprobación con `ffprobe` sobre `public/video/santa-maria-del-campo-documental.mp4`:
  - **Duración:** `110,000000 s` (`01:50`) — cumple estrictamente `<= 120,0 s`.
  - **Tamaño:** `17 649 462` bytes (`16,83 MiB` / `17,65 MB`) — cumple `< 25 MB` (apto para GitHub sin LFS).
  - **Flujo de vídeo:** `h264` (`avc1`, High, `yuv420p`, progresivo, `1280×720`, DAR `16:9`, `25 fps`, `1148 kb/s`, `+faststart`).
  - **Flujo de audio:** `aac` (`mp4a`, LC, `48 000 Hz`, estéreo, `129 kb/s`).
  - **Niveles reales de audio (`volumedetect`):** `mean_volume: -19,4 dB`, `max_volume: -1,1 dB` (voz nítida, normalizada y sin saturación).
  - **Locución:** Español de España (`es-ES-AlvaroNeural`, ritmo `-5%`), coincidente palabra por palabra con el guion.
- Comprobación de subtítulos:
  - `public/video/santa-maria-del-campo-documental.vtt`: cabecera `WEBVTT` válida, `25` cues estrictamente crecientes, 0 solapes, último cue termina en `00:01:47.528` (`107,528 s <= 110,0 s`).
  - `public/video/santa-maria-del-campo-documental.srt`: numeración `1..25` exacta, formato `HH:MM:SS,mmm`, `0` errores, texto y tiempos 100 % sincronizados con el `.vtt`.
- Integración YouTube: reproductor incrustado con `https://www.youtube-nocookie.com/embed/${previewYoutubeId}?rel=0&hl=es`, validación por expresión regular de 11 caracteres y respaldo automático a `<video>` local mientras `youtubeVideoId` esté vacío.

### `[APROBADO]` 4.4. Arquitectura 3D híbrida
- **Modo 1 (`src/three/VillageMapScene.ts`):** Malla topográfica real Copernicus DEM (`797–847 m`), extrusión de los `1.690` edificios reales OSM, red viaria, plazas, filtro por época, torre de Siloé y `25` hitos clicables con cámara suave.
- **Modo 2 (`src/three/MonumentDetailScene.ts`):** 4 maquetas arquitectónicas detalladas (`iglesia-asuncion` con conmutador histórico «Estado en 1507» vs «Estado completo», `arco-fuente`, `arco-costana` y `arco-vega`), texturas procedurales 100 % offline, pines proyectados en 2D, detección de soporte WebGL (`checkWebGLSupport`) y respaldo documental fotográfico.

### `[APROBADO]` 4.5. Etiquetado permanente «Recreación artística»
- **Vistas 3D (`src/components/Hybrid3DExplorer.tsx`):** Presente en la cabecera global de pestañas (L347), overlay superior del Mapa 3D (L375), overlay superior de Maquetas 3D (L593), pie de Maquetas 3D (L684), `aria-label` del canvas de Maquetas (L586) y tarjetas de anotaciones (L754).
- **Registros de modelos 3D (`src/data/patrimonio.ts`):** Los 4 elementos de `MODELOS_3D_CATALOGO` declaran `esRecreacionArtistica: true` y `etiquetaObligatoria: 'Recreación artística'` (L800–L868).
- **Documental (`src/data/video.ts`, MP4 y `public/assets/recreaciones/`):** Las escenas 2–6 declaran `esRecreacionArtistica: true` y `rotuloObligatorio: 'Recreación artística'`, y el rótulo **`Recreación artística`** aparece visible y legible en la esquina superior derecha de las escenas 2–6 tanto en el MP4 renderizado como en las 5 láminas JPG independientes.
- Las fotografías reales de Wikimedia Commons (`isArtisticRecreation: false`) y los mapas cartográficos reales (escenas 1 y 7) aparecen claramente diferenciados y con atribución completa.

### `[APROBADO]` 4.6. Cero referencias personales familiares o a abuelos
- Búsqueda exhaustiva (`grep -rnEi`) en `src/`, `docs/historia/`, `docs/video/`, `public/video/*.vtt`, `public/video/*.srt` e `index.html`: **0 coincidencias personales**. Las únicas apariciones de los vocablos «padre» o «familiares» corresponden exclusivamente a contexto histórico contrastado (Fernando el Católico junto a Juana I en 1507; definición fiscal de *vecino* en los censos de la Edad Moderna).

### `[APROBADO]` 4.7. Idioma 100 % español de España
- Inspección automatizada y manual de todos los componentes TSX, datos, `index.html` y subtítulos: **0 textos visibles en inglés accidental** en la interfaz de usuario (las únicas cadenas en inglés detectadas en código corresponden a identificadores de eventos de teclado `Home`/`End`, URLs y nombres oficiales de licencias/proveedores como `OpenStreetMap contributors`).

### `[APROBADO]` 4.8. Web 100 % estática sin backend y flujo de despliegue GitHub Pages
- Sin servidor backend ni llamadas a APIs externas o propias en tiempo de ejecución; el único `fetch` carga el archivo estático local `assetUrl('data/osm-village.json')` (`Hybrid3DExplorer.tsx:121`).
- `.github/workflows/deploy-pages.yml` válido y completo: dispara en `push` a `main` y `workflow_dispatch`, declara permisos mínimos (`contents: read`, `pages: write`, `id-token: write`), configura Node 22 con caché npm, ejecuta `npm ci` y `VITE_BASE_PATH="/santa-maria-del-campo/" npm run build`, sube `./dist` con `actions/upload-pages-artifact@v3` y despliega con `actions/deploy-pages@v4`.
- `.gitignore` excluye `node_modules/`, `dist/` y `scripts/tmp/` (`119 MB` de archivos temporales de producción de vídeo quedan fuera del repositorio Git).

### `[APROBADO]` 4.9. Accesibilidad principal y diseño responsive
- `index.html:2`: `<html lang="es-ES">`.
- Encabezados `<h1>`: exactamente **1 único `<h1>` fuera de modales** (`src/components/Hero.tsx:34`); el otro `<h1>` está encapsulado dentro de `<dialog>` (`src/components/DetailDialog.tsx:107`).
- Modal nativo (`src/components/DetailDialog.tsx:91`): `<dialog>` nativo sin `role="dialog"` redundante, con `aria-labelledby`, apertura mediante `showModal()`, `closedby="any"` + respaldo de cierre externo para Safari y foco inicial en el botón «Cerrar».
- Pestañas 3D (`src/components/Hybrid3DExplorer.tsx:318-344`): `role="tablist"`, `role="tab"`, `aria-selected`, `tabIndex` rotativo y soporte de teclado (`ArrowLeft`, `ArrowRight`, `Home`, `End`).
- Formularios: `<label htmlFor={...}>` enlazado correctamente en el buscador de archivo (`ArchiveCatalog.tsx:57`) y en el campo de ID de YouTube (`DocumentarySection.tsx:179`), más `role="status" aria-live="polite"` para el conteo de resultados y `role="alert"` para validaciones.
- Subtítulos accesibles: `<track kind="captions" srcLang="es" label="Español (España)">` en `DocumentarySection.tsx:104` (pendiente solo retirar `default` por QA-03).
- Responsive y movimiento reducido: enlace `.skip-link`, `:focus-visible`, `@media (prefers-reduced-motion: reduce)`, media queries en `1024px` y `820px` con menú móvil (`aria-expanded` / `aria-controls="navegacion-movil"`), tablas en contenedores con `overflow-x: auto` y escala tipográfica fluida `clamp()`.

---

## 5. Lista de cierre rápido para lograr 0 fallos críticos

1. **`Arquitecto Dataset` (`src/data/video.ts`):**
   - Corregir los tiempos de las 7 escenas al montaje real (`0–15.2`, `15.2–29.6`, `29.6–45.3`, `45.3–61.2`, `61.2–77.6`, `77.6–92.5`, `92.5–110.0`) y sus `codigoTiempo` (`00:00–00:15`, `00:15–00:30`, `00:30–00:45`, `00:45–01:01`, `01:01–01:18`, `01:18–01:33`, `01:33–01:50`) **[QA-01]**.
   - Alinear `descripcionVisual` de la Escena 5 y `tituloCartela` de la Escena 6 con el vídeo final **[QA-06]**.
2. **`Editor Documental` (`docs/video/youtube-subida-guia.md`):**
   - Actualizar el ejemplo de la sección 4 para usar `DOCUMENTAL_VIDEO`, `youtubeVideoId` y rutas relativas sin `/` inicial, y ajustar los capítulos de YouTube a `00:00 / 00:15 / 00:30 / 00:45 / 01:01 / 01:18 / 01:33` **[QA-02]**.
3. **`Arquitecto Frontend` (`src/components/DocumentarySection.tsx` y mejoras opcionales):**
   - Retirar el atributo `default` de `<track kind="captions" ...>` para evitar doble subtítulo sobre el MP4 con subtítulos integrados **[QA-03]**.
   - *(Recomendado)* Ajustar `manualChunks` / `React.lazy`, cambiar `<p className="metric-sub">` a `<dd>`, corregir `h2 → h4` en `ArchiveCatalog.tsx` y añadir `aria-controls` en las pestañas 3D **[QA-04, QA-07]**.
4. **`Ingeniero 3D` (`src/three/MonumentDetailScene.ts`):**
   - *(Recomendado)* Sustituir `'Investigación histórica local (03-patrimonio-personajes.md)'` en la línea 175 por la cita de archivo real **[QA-05]**.

---

## 6. Adenda de re-verificación y cierre final

Tras la aplicación de las correcciones por parte de los creadores responsables, se ha ejecutado una segunda pasada completa de compilación (`npm run build` → `tsc --noEmit && vite build`), comprobación automatizada de activos en `public/` y `dist/` y revisión línea por línea de los archivos modificados.

### 6.1. Estado final de cada incidencia

| ID | Severidad inicial | Estado tras re-verificación | Evidencia verificada |
| :--- | :---: | :---: | :--- |
| **QA-01** | `[CRÍTICO]` | **`[APROBADO]`** | `src/data/video.ts` sincronizado al milisegundo con el máster MP4 (`0–15.2`, `15.2–29.6`, `29.6–45.3`, `45.3–61.2`, `61.2–77.6`, `77.6–92.5`, `92.5–110` y códigos `00:00–00:15` … `01:33–01:50`). |
| **QA-02** | `[CRÍTICO]` | **`[APROBADO]`** | `docs/video/youtube-subida-guia.md` corregido: sección 4 usa `DOCUMENTAL_VIDEO`, `youtubeVideoId` y rutas relativas sin `/` inicial; capítulos de YouTube (`00:00`, `00:15`, `00:30`, `00:45`, `01:01`, `01:18`, `01:33`) y rango `(00:15–01:33)` alineados con el máster y `src/data/video.ts`. |
| **QA-03** | `[CRÍTICO]` | **`[APROBADO]`** | `src/components/DocumentarySection.tsx` (L114–L119): `<track kind="captions" src={assetUrl(DOCUMENTAL_VIDEO.captionsVttPath)} srcLang="es" label="Español (España)" />` conserva la accesibilidad CC sin el atributo `default`, evitando la superposición sobre los subtítulos integrados del MP4. |
| **QA-04** | `[ADVERTENCIA]` | `[ADVERTENCIA]` *(no bloqueante)* | `npm run build` compila limpio (0 errores TS/Vite, `2,07 s`). Los chunks `index-DDzXASf_.js` (`528,78 kB` / gzip `155,15 kB`) y `three-ATpMCQI6.js` (`512,19 kB` / gzip `131,09 kB`) mantienen el aviso informativo de Vite (> 500 kB); queda como optimización opcional futura. |
| **QA-05** | `[ADVERTENCIA]` | **`[APROBADO]`** | `src/three/MonumentDetailScene.ts` (L185–L186): `sourceNote` sustituido por `'Averiguaciones de venta al duque de Lerma (AGS, 1607–1608); Ayuntamiento de Santa María del Campo'`; 0 referencias `.md` visibles en la interfaz. |
| **QA-06** | `[ADVERTENCIA]` | **`[APROBADO]`** | `src/data/video.ts`: `descripcionVisual` y `atribucionesPantalla` de la Escena 5 describen fielmente el tríptico museístico montado y `tituloCartela` de la Escena 6 coincide literalmente con la cartela del vídeo (`'Resistencia y Guerra de la Independencia'`). |
| **QA-07** | `[ADVERTENCIA]` | `[PARCIAL / NO BLOQUEANTE]` | Corregidos `Hero.tsx` (`<dl>` usa solo `<dt>` y `<dd>`, con `<dd className="metric-sub">`) y `ArchiveCatalog.tsx` (`<h3>` en tarjetas sin salto `h2 → h4`). Queda únicamente como mejora menor opcional añadir `aria-controls` + `id` en los botones `role="tab"` y paneles `role="tabpanel"` de `Hybrid3DExplorer.tsx`. |
| **QA-08** | `[ADVERTENCIA]` | **`[APROBADO]`** | Las 7 láminas de `public/assets/recreaciones/*.jpg` están integradas como miniaturas interactivas en `DocumentarySection.tsx` (`imagenPreviewPath` + `assetUrl`), verificadas en `public/` y `dist/`, con insignia explícita `Recreación artística` (escenas 2–6) o `Cartografía real` (escenas 1 y 7). |
| **QA-09** | `[ADVERTENCIA]` | **`[APROBADO]`** | `Hybrid3DExplorer.tsx` (L349–L363): `handleFocusLandmark` resuelve ahora la época histórica real mediante `resolveLandmarkEpoch(landmark)` y la muestra en la ficha lateral del hito. |

### 6.2. Compilación final verificada
- Comando: `npm run build` (`tsc --noEmit && vite build`).
- Resultado: **0 errores de TypeScript**, **0 errores de compilación Vite** (`✓ built in 2.07s`).
- Todos los activos enlazados (`assets/archivo/*`, `assets/recreaciones/*`, `video/*`, `data/osm-village.json`) existen en `public/` y `dist/` sin ninguna ruta absoluta rota.

### 6.3. Veredicto final de auditoría
> **`[APROBADO]` — 0 fallos críticos abiertos.** El proyecto cumple al 100 % los requisitos funcionales, técnicos, documentales, visuales y de despliegue estático en GitHub Pages (`/santa-maria-del-campo/`).

