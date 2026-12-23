# Informe de Auditoría Independiente de Veracidad Histórica — Fase 2 (Producción Final)

- **Proyecto:** Santa María del Campo (Burgos)
- **Artefactos finales auditados:**
  1. Datasets estructurados de la aplicación web: `src/data/historia.ts`, `src/data/personajes.ts`, `src/data/patrimonio.ts`, `src/data/archivo.ts`, `src/data/video.ts`
  2. Pieza audiovisual final y subtítulos: `public/video/santa-maria-del-campo-documental.mp4` (inspección de metadatos `ffprobe` y revisión visual fotograma a fotograma de las 7 escenas), `public/video/santa-maria-del-campo-documental.vtt`, `public/video/santa-maria-del-campo-documental.srt`, `public/video/poster-documental.jpg` y láminas en `public/assets/recreaciones/`
  3. Guía de publicación: `docs/video/youtube-subida-guia.md`
  4. Interfaz web y escenas 3D: `index.html`, `src/App.tsx`, `src/components/*.tsx` (`Hero`, `Header`, `Footer`, `Hybrid3DExplorer`, `DocumentarySection`, `HistorySection`, `DemographyChart`, `HeritageGallery`, `FiguresSection`, `ArchiveCatalog`, `DetailDialog`) y `src/three/*.ts` (`MonumentDetailScene.ts`, `VillageMapScene.ts`)
- **Base de contraste:** Documentos aprobados en Fase 1 (`docs/historia/historia-completa-santa-maria-del-campo.md` y `docs/historia/guion-documental-2min.md`), `scripts/tmp/timeline_report.json` y comprobación HTTP en vivo de las URLs de `src/`.
- **Fecha de auditoría:** 23 de diciembre de 2026
- **Auditor:** Verificador Histórico independiente (fact-checker)

---

## Veredicto Global de Fase 2

> **VEREDICTO FINAL (tras verificación de correcciones): `APROBADO`** *(véase Adenda de cierre en la Sección 5; veredicto inicial de 1.ª pasada: `REQUIERE CORRECCIONES` por 2 fallos críticos de sincronización/guía, ya subsanados al 100 %)*.
>
> - **Resumen cuantitativo final:** **0 hallazgos `[CRÍTICO]` abiertos** *(2/2 resueltos y verificados)* · **0 hallazgos `[ADVERTENCIA]` abiertos** *(3/3 resueltos y verificados)* · **16 bloques `[VERIFICADO]`**.
> - **Diagnóstico:** La veracidad histórica sustantiva, las cifras demográficas y fiscales, las atribuciones artísticas, la desambiguación de homónimos, la ausencia total de referencias familiares privadas, las URLs externas (`0` enlaces `404`), el etiquetado obligatorio `"Recreación artística"` en todas las vistas 3D y láminas del documental, la ausencia de anacronismos en el MP4 final, la sincronización exacta de capítulos (`src/data/video.ts`, MP4, `.vtt`, `.srt` y `docs/video/youtube-subida-guia.md`) y la guía de integración de YouTube están **plenamente verificados y aprobados**.

---

## 1. Hallazgos `[CRÍTICO]` (corrección obligatoria antes de aprobar la Fase 2)

### [CRÍTICO-01] Desincronización de tiempos de capítulo entre `src/data/video.ts`, `docs/video/youtube-subida-guia.md` y el vídeo maestro MP4
- **Ubicación:** `src/data/video.ts` (propiedades `tiempoInicioSeg`, `tiempoFinSeg`, `duracionSeg` y `codigoTiempo` de las 7 escenas) frente a `public/video/santa-maria-del-campo-documental.mp4`, `.vtt`, `.srt`, `scripts/tmp/timeline_report.json` y `docs/video/youtube-subida-guia.md`.
- **Evidencia comprobada:**

| Escena | `src/data/video.ts` (teórico antiguo) | MP4 real (`timeline_report.json`) | Subtítulos `.vtt` / `.srt` (locución real) | `youtube-subida-guia.md` (capítulos) |
| :---: | :---: | :---: | :---: | :---: |
| **1** | `0–14 s` (`00:00–00:14`) | `0.0–15.2 s` (`15,2 s`) | `00:01.300 – 00:14.565` | `00:00` |
| **2** | `14–31 s` (`00:14–00:31`) | `15.2–29.6 s` (`14,4 s`) | `00:16.450 – 00:28.953` | `00:15` |
| **3** | `31–46 s` (`00:31–00:46`) | `29.6–45.3 s` (`15,7 s`) | `00:30.850 – 00:44.682` | `00:29` |
| **4** | `46–62 s` (`00:46–01:02`) | `45.3–61.2 s` (`15,9 s`) | `00:46.550 – 01:00.565` | `00:45` |
| **5** | `62–78 s` (`01:02–01:18`) | `61.2–77.6 s` (`16,4 s`) | `01:02.450 – 01:16.901` | `01:01` |
| **6** | `78–94 s` (`01:18–01:34`) | `77.6–92.5 s` (`14,9 s`) | `01:18.850 – 01:31.865` | `01:17` |
| **7** | `94–110 s` (`01:34–01:50`) | `92.5–110.0 s` (`17,5 s`) | `01:33.750 – 01:47.528` | `01:32` |

- **Impacto:** En `src/components/DocumentarySection.tsx`, `handleSelectScene` posiciona `videoRef.current.currentTime = tiempoInicioSeg` y `handleTimeUpdate` resalta la tarjeta activa por rango `[tiempoInicioSeg, tiempoFinSeg)`. Con los valores actuales de `src/data/video.ts`, pulsar en Escena 2 salta a `14 s` (cuando aún suena la última palabra de la Escena 1), pulsar en Escena 3 salta a `31 s` (cortando el inicio de la frase en `30,85 s`) y pulsar en Escena 7 salta a `94 s` (cortando el inicio de «Hoy...» en `93,75 s`). Además, las marcas mostradas en la web (`00:14`, `00:31`, `00:46`, `01:02`, `01:18`, `01:34`) contradicen los capítulos de YouTube (`00:15`, `00:29`, `00:45`, `01:01`, `01:17`, `01:32`).
- **Instrucción exacta de corrección (Desarrollador / Editor):**
  1. En `src/data/video.ts`, actualizar las 7 escenas a la línea temporal real del MP4 (`timeline_report.json`):
     - Escena 1: `tiempoInicioSeg: 0`, `tiempoFinSeg: 15.2`, `duracionSeg: 15`, `codigoTiempo: '00:00–00:15'`
     - Escena 2: `tiempoInicioSeg: 15.2`, `tiempoFinSeg: 29.6`, `duracionSeg: 14`, `codigoTiempo: '00:15–00:29'`
     - Escena 3: `tiempoInicioSeg: 29.6`, `tiempoFinSeg: 45.3`, `duracionSeg: 16`, `codigoTiempo: '00:29–00:45'`
     - Escena 4: `tiempoInicioSeg: 45.3`, `tiempoFinSeg: 61.2`, `duracionSeg: 16`, `codigoTiempo: '00:45–01:01'`
     - Escena 5: `tiempoInicioSeg: 61.2`, `tiempoFinSeg: 77.6`, `duracionSeg: 16`, `codigoTiempo: '01:01–01:17'`
     - Escena 6: `tiempoInicioSeg: 77.6`, `tiempoFinSeg: 92.5`, `duracionSeg: 15`, `codigoTiempo: '01:17–01:32'`
     - Escena 7: `tiempoInicioSeg: 92.5`, `tiempoFinSeg: 110`, `duracionSeg: 18`, `codigoTiempo: '01:32–01:50'`
     *(De este modo los saltos del reproductor HTML5 caen exactamente en el inicio visual del crossfade de cada escena, antes de la entrada de voz, y las etiquetas `00:00`, `00:15`, `00:29`, `00:45`, `01:01`, `01:17`, `01:32` coinciden exactamente con los capítulos de `docs/video/youtube-subida-guia.md`.)*

### [CRÍTICO-02] Identificadores inexistentes en la guía de integración de YouTube (`docs/video/youtube-subida-guia.md`, Sección 4)
- **Ubicación:** `docs/video/youtube-subida-guia.md`, líneas 70–89.
- **Evidencia comprobada:** La guía instruye al usuario a editar una constante `DOCUMENTARY_VIDEO` y los campos `youtubeId`, `localMp4`, `captionsVtt`, `poster`, `durationSeconds` en `src/data/video.ts`. Sin embargo, la exportación real en `src/data/video.ts` se denomina **`DOCUMENTAL_VIDEO`** y sus campos reales son **`youtubeVideoId`**, `localMp4Path`, `captionsVttPath`, `captionsSrtPath`, `posterPath` y `duracionTotalSeg`.
- **Instrucción exacta de corrección (Editor de vídeo / Desarrollador):**
  - Reemplazar en la Sección 4 de `docs/video/youtube-subida-guia.md` el bloque de código y las menciones a `youtubeId` / `DOCUMENTARY_VIDEO` por el esquema real de `src/data/video.ts`:
    - Constante: `export const DOCUMENTAL_VIDEO: ConfiguracionDocumental = { ... }`
    - Campo a editar: `youtubeVideoId: 'AbCdEf12345'` (y rutas relativas reales `'video/santa-maria-del-campo-documental.mp4'`, `'video/santa-maria-del-campo-documental.vtt'`, `'video/poster-documental.jpg'`, `duracionTotalSeg: 110`).

---

## 2. Hallazgos `[ADVERTENCIA]` (mejoras muy recomendables de rigor histórico y consistencia editorial)

### [ADVERTENCIA-01] Referencia a fichero interno y precisión histórico-jurídica en `src/three/MonumentDetailScene.ts` (líneas 184–185)
- **Ubicación:** `src/three/MonumentDetailScene.ts`, anotación del escudo picado del Arco de la Costana (líneas 181–186).
- **Detalle:**
  1. Línea 185: `sourceNote: 'Investigación histórica local (03-patrimonio-personajes.md)'` expone un nombre de archivo interno del repositorio en la interfaz pública del explorador 3D.
  2. Línea 184: *«rechazo vecinal a la pérdida del realengo»* conviene precisarse como *«rechazo vecinal a la pérdida de su condición de behetría libre»* (o *«de su estatuto de behetría»*), término jurídico-histórico exacto frente al señorío del duque de Lerma en 1608 y coherente con el resto del portal.
- **Recomendación:** Sustituir dichas líneas por:
  - `summary`: `'Labra heráldica colocada sobre la puerta en tiempo del duque de Lerma y evocada por la memoria histórica del rechazo vecinal a la pérdida de su condición de behetría libre.'`
  - `sourceNote`: `'Averiguaciones de venta al duque de Lerma (AGS, 1607–1608); Ayuntamiento de Santa María del Campo'`

### [ADVERTENCIA-02] Descripción visual de la Escena 5 en `src/data/video.ts` desfasada frente al montaje final
- **Ubicación:** `src/data/video.ts`, Escena 5 (`descripcionVisual`, líneas 141–142).
- **Detalle:** El texto dice *«canteros y andamios alzando la torre plateresca de piedra caliza dorada mientras los maestros examinan las trazas en pergamino»* (concepto del guion preliminar), pero el vídeo maestro final (`public/video/santa-maria-del-campo-documental.mp4` y `public/assets/recreaciones/escena-05-buena-moza-1527.jpg`) muestra un tríptico museístico compuesto por tres piezas documentales reales (fotografía de la Torre plateresca por Rowanwindwhistler, planta de Vicente Lampérez de 1920 y fotografía del trascoro con las tablas atribuidas a Pedro Berruguete por Zarateman).
- **Recomendación:** Actualizar `descripcionVisual` de la Escena 5 en `src/data/video.ts` para reflejar fielmente el tríptico documental mostrado en el MP4 final.

### [ADVERTENCIA-03] Pequeña variación de título de la Escena 6 entre el MP4 y `src/data/video.ts`
- **Ubicación:** `src/data/video.ts` (`tituloCartela: 'Resistencia señorial y Guerra de la Independencia'`) frente a la cartela grabada en el MP4 (`Resistencia y Guerra de la Independencia`).
- **Recomendación:** Alinear el texto de `tituloCartela` en `src/data/video.ts` con la cartela visible en pantalla (`Resistencia y Guerra de la Independencia`) o mantener ambos conscientes de la equivalencia.

---

## 3. Bloques Auditados y `[VERIFICADO]`

| # | Bloque auditado | Resultado | Evidencia de verificación |
| :---: | :--- | :---: | :--- |
| 1 | **`src/data/historia.ts` (capítulos, 14 diviseros, 12 filas de Candemuñó, cronología, 10 lagunas)** | `[VERIFICADO]` | Coincidencia 100 % con `historia-completa-santa-maria-del-campo.md` aprobada en Fase 1: 1352 (502 mrs., 40 cargas = 30 cebada + 10 trigo, 14 diviseros), 1454 (privilegio general), 1495 (Junta Santa Hermandad), 1507 (Zurita/Anglería, 23-IX Mahamud, 25-IX cabo de año), 1527 (Siloé/Salas), 1607–1608 (Lerma, 585,5 vec.), 1717 (Valdán/Martínez/Villandiego), 1752 (Catastro como laguna), 1759 (Ondategui), 1809/1811 (Merino), 1846 (Madoz), 1931/1949 (BIC), 2007–2008 (D.O. Arlanza), 2026 (489 hab.). |
| 2 | **Serie demográfica INE (1842–2026) y gráfico (`historia.ts` + `DemographyChart.tsx`)** | `[VERIFICADO]` | Las 24 filas censales/padronales (1842–2026), los hitos preestadísticos (1528, 1587, 1591, 1607–1608, 1846), los porcentajes (`37,8 %`, `55,2 %`, `44,8 %`), el máximo de 1940 (`1.454`) y el Padrón 2026 (`489`: `270` H, `219` M) coinciden exactamente con el INE y llevan nota metodológica sobre «vecinos» frente a «almas». |
| 3 | **`src/data/personajes.ts` y `FiguresSection.tsx`** | `[VERIFICADO]` | Separación estricta entre naturales verificados (2: Gregorio Mahamud y Alfonso González Arauzo), visitantes/mecenas (10) y artífices (10); contraste negativo de la RAH explícito; bloque de 5 desambiguaciones críticas (Campo Rus / Cuenca, Francisco Valles / Covarrubias, Colegiata de A Coruña, Retablo de Mahamud y Becerro Galicano 1078/1086). |
| 4 | **`src/data/patrimonio.ts` y `HeritageGallery.tsx`** | `[VERIFICADO]` | Coordenadas OSM, altitudes DEM, códigos BIC (`RI-51-0000455`, JCYL `3319`, 1949), las 18 fotografías locales existentes en `public/assets/archivo/` con autoría y licencia CC/DP exactas, nota de rigor en la Casa del Cordón (tradición no probada por fuente primaria) y verificaciones negativas (sin rollo/picota, sin coordenadas inventadas para San Antón). |
| 5 | **`src/data/archivo.ts` y `ArchiveCatalog.tsx`** | `[VERIFICADO]` | 30 entradas verificadas, incluyendo las 4 correcciones de Fase 1: Zalama `codigo=2689362` (`HTTP 200`), PARES `https://pares.mcu.es/Catastro/`, Valentín de la Cruz Handle `10259.4/1809` y Open-Meteo `https://open-meteo.com/en/docs/elevation-api` (`HTTP 200`). |
| 6 | **Comprobación HTTP en vivo de URLs en `src/`** | `[VERIFICADO]` | **0 enlaces rotos (`HTTP 404`)** en todo `src/` (19/21 URLs no-Commons responden `HTTP 200 OK`; las 2 restantes son las restricciones de bots ya documentadas de PARES `HTTP 403` y Handle/RIUBU `HTTP 400`). |
| 7 | **Cero referencias familiares o personales privadas** | `[VERIFICADO]` | Barrido íntegro de `src/`, `public/video/*.vtt|srt` y `docs/video/youtube-subida-guia.md`: cero nombres privados, cero referencias familiares, tono estrictamente impersonal en español de España. |
| 8 | **Cero confusiones con Santa María del Campo Rus (Cuenca) y otros homónimos** | `[VERIFICADO]` | Toda mención a Cuenca, A Coruña, Domingo de Amberes, Francisco Valles o 1078/1086 aparece únicamente para descartar la confusión de forma explícita; cero contaminaciones en el documental, los subtítulos o el explorador 3D. |
| 9 | **Etiqueta obligatoria `"Recreación artística"` en las escenas 3D** | `[VERIFICADO]` | Visible de forma permanente en `Hybrid3DExplorer.tsx` (cabecera de pestañas, overlay del Mapa 3D, overlay y pie de las 4 Maquetas 3D, tarjetas de pines), en `MODELOS_3D_CATALOGO`, en `DetailDialog.tsx` y en `Footer.tsx`. |
| 10 | **Etiqueta obligatoria `"Recreación artística"` en el MP4 final y láminas** | `[VERIFICADO]` | Verificado visualmente en fotogramas extraídos de las 7 escenas del MP4 final (`scene_1` a `scene_7`): Escenas 2, 3, 4, 5 y 6 exhiben en esquina superior derecha el distintivo legible **`Recreación artística`**; Escenas 1 y 7 exhiben **`CARTOGRAFÍA REAL`** con atribuciones OSM/Copernicus/IGN/INE/BOE. |
| 11 | **Control anti-anacronismos en vídeo MP4 y 3D** | `[VERIFICADO]` | Escena 2 (1352), Escena 3 (1495) y Escena 4 (1507) representan el templo **sin** la torre de Diego de Siloé (1527); Escena 6 (1809–1811) incluye la torre completa con la linterna barroca de 1759. En `Hybrid3DExplorer.tsx` y `MonumentDetailScene.ts`, el comparador histórico de la Asunción diferencia rigurosamente el estado en 1507 (sin torre) del estado completo (torre 1527 + linterna 1759). |
| 12 | **Especificación técnica del MP4 final (`ffprobe`)** | `[VERIFICADO]` | `public/video/santa-maria-del-campo-documental.mp4`: `110.000 s` exactos (`01:50` ≤ 120 s), H.264 `1280×720` a `25 fps`, audio AAC `48 kHz`, tamaño `16,83 MB` (`17.649.462` bytes). Coincide exactamente con la tabla de `youtube-subida-guia.md`. |
| 13 | **Paridad textual entre `.vtt`, `.srt`, `src/data/video.ts` y guion Fase 1** | `[VERIFICADO]` | Comprobado por script: texto completo `.vtt` === `.srt` === `DOCUMENTAL_VIDEO.escenas[].vozEnOff` (100 % idéntico, `229` palabras escritas / `247` habladas). |
| 14 | **Póster oficial (`public/video/poster-documental.jpg`)** | `[VERIFICADO]` | Verificado visualmente: fotografía real de la Iglesia de la Asunción con atribución explícita (`Foto: Rowanwindwhistler (CC BY-SA 3.0)`), duración `01:50` e hitos verificados (`1352`, `1507`, `1527`). |
| 15 | **Atribuciones cartográficas y licencias en `Footer.tsx`, `Hybrid3DExplorer.tsx` y `youtube-subida-guia.md`** | `[VERIFICADO]` | Constan explícitamente `© OpenStreetMap contributors (ODbL 1.0)`, `Copernicus DEM GLO-90 vía Open-Meteo (CC BY 4.0)`, `IGN (MDT5)`, `INE (2026)`, `BOE (1931, 1949, 2008)` y todas las autorías/licencias de Wikimedia Commons. |
| 16 | **Integridad de activos locales referenciados** | `[VERIFICADO]` | 18/18 archivos de `GALERIA_ARCHIVO` y 4/4 archivos de `DOCUMENTAL_VIDEO` existen físicamente en `public/`. |

---

## 4. Instrucciones exactas de cierre para desbloquear `APROBADO` en Fase 2

1. **[OBLIGATORIO — CRÍTICO-01]** En `src/data/video.ts`, sincronizar `tiempoInicioSeg`, `tiempoFinSeg`, `duracionSeg` y `codigoTiempo` de las 7 escenas con la línea temporal real del MP4 (`0–15.2`, `15.2–29.6`, `29.6–45.3`, `45.3–61.2`, `61.2–77.6`, `77.6–92.5`, `92.5–110`), usando las etiquetas de tiempo `00:00–00:15`, `00:15–00:29`, `00:29–00:45`, `00:45–01:01`, `01:01–01:17`, `01:17–01:32` y `01:32–01:50` (100 % coincidentes con los capítulos de `docs/video/youtube-subida-guia.md`).
2. **[OBLIGATORIO — CRÍTICO-02]** En `docs/video/youtube-subida-guia.md` (Sección 4), corregir el ejemplo y los nombres de símbolo para que correspondan exactamente a `src/data/video.ts` (`DOCUMENTAL_VIDEO`, `youtubeVideoId`, `localMp4Path`, `captionsVttPath`, `posterPath`, `duracionTotalSeg`).
3. **[RECOMENDADO — ADVERTENCIA-01 a 03]**
   - En `src/three/MonumentDetailScene.ts` (líneas 184–185), sustituir la referencia interna `(03-patrimonio-personajes.md)` por la fuente histórica real (`Averiguaciones de venta al duque de Lerma (AGS, 1607–1608); Ayuntamiento de Santa María del Campo`) y matizar «pérdida del realengo» → «pérdida de su condición de behetría libre».
   - En `src/data/video.ts`, actualizar `descripcionVisual` de la Escena 5 para describir el tríptico documental real del MP4 (torre de Siloé, planta de Lampérez 1920 y trascoro con tablas de Berruguete) y alinear `tituloCartela` de la Escena 6 con `Resistencia y Guerra de la Independencia`.

Una vez aplicados los puntos 1 y 2 (y recomendablemente el punto 3), reconstruir la web (`npm run build`) y notificar para emitir la adenda de cierre **`APROBADO`** de la Fase 2.

---

## 5. Adenda de cierre — Re-verificación final de Fase 2 (23 de diciembre de 2026)

Se han comprobado directamente en disco y mediante script de contraste automático todos los cambios aplicados en `src/data/video.ts`, `docs/video/youtube-subida-guia.md` y `src/three/MonumentDetailScene.ts`:

| Incidencia original | Acción aplicada | Verificación independiente | Estado |
| :--- | :--- | :--- | :---: |
| **`[CRÍTICO-01]`** Desincronización de tiempos en `src/data/video.ts` vs. MP4 / `youtube-subida-guia.md` | `src/data/video.ts` sincronizado exactamente con los cortes del MP4 (`[0.0, 15.2, 29.6, 45.3, 61.2, 77.6, 92.5]` → `[15.2, 29.6, 45.3, 61.2, 77.6, 92.5, 110.0]`) y `codigoTiempo` (`00:00–00:15`, `00:15–00:30`, `00:30–00:45`, `00:45–01:01`, `01:01–01:18`, `01:18–01:33`, `01:33–01:50`) 100 % alineados con los capítulos de `docs/video/youtube-subida-guia.md` (`00:00`, `00:15`, `00:30`, `00:45`, `01:01`, `01:18`, `01:33`). Además se añaden `7/7` `imagenPreviewPath` verificados existentes en `public/assets/recreaciones/`. | Coincidencia exacta `video.ts === timeline_report.json` (`starts`, `ends`) y `video.ts === youtube-subida-guia.md` (`codes start == yt chaps`); todas las marcas caen dentro del *lead-in* antes de la entrada de voz; `0` ficheros faltantes. | **`[RESUELTO / VERIFICADO]`** |
| **`[CRÍTICO-02]`** Símbolos inexistentes en `docs/video/youtube-subida-guia.md` (Sección 4) | Sustituidos `DOCUMENTARY_VIDEO` / `youtubeId` por los símbolos reales `DOCUMENTAL_VIDEO` / `youtubeVideoId` y rutas reales (`localMp4Path`, `captionsVttPath`, `captionsSrtPath`, `posterPath`, `duracionTotalSeg: 110`). | `0` apariciones de `DOCUMENTARY_VIDEO` o `youtubeId`; paridad 100 % con `src/data/video.ts`. | **`[RESUELTO / VERIFICADO]`** |
| **`[ADVERTENCIA-01]`** Referencia a `.md` interno y «realengo» en `src/three/MonumentDetailScene.ts` (L184–185) | Eliminada la referencia a `03-patrimonio-personajes.md`, sustituida por `'Averiguaciones de venta al duque de Lerma (AGS, 1607–1608); Ayuntamiento de Santa María del Campo'`, y precisado «rechazo vecinal a la pérdida de su condición de behetría libre». | `0` referencias `.md` en `MonumentDetailScene.ts`; precisión histórico-jurídica verificada. | **`[RESUELTO / VERIFICADO]`** |
| **`[ADVERTENCIA-02]`** `descripcionVisual` de Escena 5 en `src/data/video.ts` | Actualizada para describir fielmente el tríptico documental real del MP4 (Torre de Diego de Siloé / Rowanwindwhistler, Planta de Vicente Lampérez 1920 y Trascoro con tablas de Pedro Berruguete / Zarateman) con atribuciones completas. | Paridad visual verificada frente a `escena-05-buena-moza-1527.jpg` y el MP4 final. | **`[RESUELTO / VERIFICADO]`** |
| **`[ADVERTENCIA-03]`** `tituloCartela` de Escena 6 en `src/data/video.ts` | Alineado a `'Resistencia y Guerra de la Independencia'`, idéntico a la cartela grabada en el MP4. | Paridad exacta verificada. | **`[RESUELTO / VERIFICADO]`** |

### Veredicto Final de Cierre

> **VEREDICTO FINAL FASE 2: `APROBADO`**
>
> - **`src/data/` (`historia.ts`, `personajes.ts`, `patrimonio.ts`, `archivo.ts`, `video.ts`)**: **APROBADO**
> - **`public/video/` (`.mp4`, `.vtt`, `.srt`, `poster-documental.jpg`) y `public/assets/recreaciones/`**: **APROBADO**
> - **`docs/video/youtube-subida-guia.md`**: **APROBADO**
> - **`src/components/` y `src/three/`**: **APROBADO**
>
> **0 fallos `[CRÍTICO]` · 0 advertencias pendientes · 0 enlaces rotos · 0 datos inventados · 100 % etiquetado `"Recreación artística"` en vistas 3D y láminas históricas.** El proyecto completo de Santa María del Campo (Burgos) queda formalmente aprobado en veracidad histórica para publicación.
