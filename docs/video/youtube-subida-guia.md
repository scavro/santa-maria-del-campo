# Guía de subida a YouTube — Documental *Santa María del Campo, memoria viva de Castilla*

Esta guía recoge los metadatos verificados, los capítulos exactos sincronizados con el montaje final, la atribución completa de licencias y los pasos para publicar el documental en YouTube e integrarlo en la web.

---

## 1. Archivos listos para subida

| Recurso | Ruta en el proyecto | Especificación |
| :--- | :--- | :--- |
| **Vídeo maestro (YouTube y web)** | `public/video/santa-maria-del-campo-documental.mp4` | 1280×720 · 30 fps · H.264 (`yuv420p`, `+faststart`) · Audio AAC 160 kbps 48 kHz · Duración exacta `01:50` (`110,0 s`) |
| **Subtítulos YouTube (SRT)** | `public/video/santa-maria-del-campo-documental.srt` | Español (España) `es-ES`, sincronizados con las marcas exactas de locución |
| **Subtítulos Web (WebVTT)** | `public/video/santa-maria-del-campo-documental.vtt` | Formato `<track kind="captions" srclang="es">` para reproductor HTML5 |
| **Miniatura / Póster oficial** | `public/video/poster-documental.jpg` | 1280×720 JPG (Iglesia de la Asunción, «La Buena Moza») |
| **Script reproducible** | `scripts/build_documentary_video.py` | Regenera mapas, láminas, locución, música, subtítulos y MP4 |

---

## 2. Título sugerido para YouTube

> **Santa María del Campo (Burgos): Memoria viva de Castilla | Documental histórico (2 min)**

*Alternativa breve:*
> **Santa María del Campo: Cabeza de las Behetrías, Corte de Juana I y «La Buena Moza»**

---

## 3. Descripción verificada para copiar en YouTube (con capítulos exactos)

```text
En la llanura burgalesa del Arlanza, a 829 metros de altitud, Santa María del Campo guarda más de un milenio de historia castellana: desde la repoblación altomedieval del alfoz de Muñó hasta su papel como Cabeza de las Behetrías, Corte itinerante de Juana I de Castilla en 1507 y joya renacentista de Diego de Siloé.

CAPÍTULOS
00:00 En la llanura del Arlanza: el alfoz de Muñó (ss. IX–XI)
00:15 1352 · Merindad de Candemuñó y Libro Becerro de las Behetrías
00:30 1454–1495 · Cabeza de las Behetrías y Junta General de la Santa Hermandad
00:45 1507 · La Corte itinerante de Juana I, Fernando el Católico y Cisneros
01:01 1527 · Iglesia de la Asunción, «La Buena Moza» (Diego de Siloé y Pedro Berruguete)
01:18 1608 y 1809–1811 · Resistencia al duque de Lerma y el Cura Merino
01:33 Santa María del Campo hoy · 489 habitantes (INE 2026), D.O. Arlanza y BIC

RIGOR HISTÓRICO Y AVISO VISUAL
Todos los datos históricos, fiscales, demográficos y cartográficos proceden de fuentes primarias y registros oficiales verificados (Libro Becerro de las Behetrías de 1352, crónicas de Jerónimo Zurita y Pedro Mártir de Anglería, Gazeta de la Regencia de 1811, INE 2026, BOE 1931/1949/2008, OpenStreetMap, Copernicus DEM e IGN).
Las escenas históricas ilustradas (00:15–01:33) están claramente identificadas en pantalla como «Recreación artística» y respetan estrictamente la cronología arquitectónica de cada época.

CRÉDITOS Y LICENCIAS
• Cartografía y relieve: © OpenStreetMap contributors (ODbL 1.0) · Copernicus DEM GLO-90 vía Open-Meteo (CC BY 4.0) · Instituto Geográfico Nacional (IGN).
• Datos estadísticos y normativos: Instituto Nacional de Estadística (INE, Padrón oficial a 1-I-2026: 489 hab.) · BOE (Decreto de 3-VI-1931, BIC RI-51-0000455; Decreto de 22-IV-1949; Orden APA/4099/2007, D.O. Arlanza).
• Fotografía de archivo integrada (Wikimedia Commons):
  - Iglesia de Ntra. Sra. de la Asunción (póster y Torre de Diego de Siloé): Rowanwindwhistler · CC BY-SA 3.0.
  - Planta histórica de la Iglesia de la Asunción (1920): Vicente Lampérez y Romea · Dominio público.
  - Trascoro con tablas atribuidas a Pedro Berruguete: Zarateman · CC BY-SA 3.0 es.
  - Arco de la Vega: santiago lopez-pastor · CC BY-SA 2.0.
  - Portada norte tardogótica y Arco de la Fuente: Elpata33 · CC BY-SA 4.0.
• Música documental: «Medieval Dream» de Frank Schröter (CC BY 4.0, Wikimedia Commons).

#SantaMariaDelCampo #Burgos #Arlanza #HistoriaDeCastilla #Behetrias #JuanaI #DiegoDeSiloe #PatrimonioDeEspaña
```

**Etiquetas (Tags) recomendadas:**
`Santa María del Campo, Burgos, Comarca del Arlanza, historia de Castilla, Libro Becerro de las Behetrías, Juana I de Castilla, Fernando el Católico, Cardenal Cisneros, Diego de Siloé, Pedro Berruguete, La Buena Moza, Cura Merino, Denominación de Origen Arlanza, documental histórico, patrimonio Castilla y León`

**Referencia técnica de montaje:** Los capítulos de YouTube (`00:00`, `00:15`, `00:30`, `00:45`, `01:01`, `01:18`, `01:33`) están redondeados al segundo más próximo dentro del *lead-in* de cada escena para no cortar la locución; las marcas exactas de transición `xfade` del máster son `0.0, 15.2, 29.6, 45.3, 61.2, 77.6, 92.5 → 110.0 s`.

**Configuración recomendada en YouTube Studio:**
- **Categoría:** Educación (o Viajes y eventos)
- **Idioma del vídeo:** Español (España)
- **Miniatura personalizada:** Subir `public/video/poster-documental.jpg`
- **Subtítulos:** En *Subtítulos → Español (España)*, subir `public/video/santa-maria-del-campo-documental.srt` (con marcas de tiempo).
- **Contenido alterado o sintético:** Marcar conforme a las políticas de YouTube indicando que las láminas históricas de `00:15` a `01:33` incluyen recreaciones artísticas ilustradas (ya rotuladas permanentemente en pantalla como *Recreación artística*).

---

## 4. Cómo enlazar el ID de YouTube en `src/data/video.ts` tras la subida

1. Una vez publicado el vídeo en YouTube, copia el **identificador de 11 caracteres** de su URL:
   - Ejemplo: en `https://www.youtube.com/watch?v=AbCdEf12345`, el ID es `AbCdEf12345`.
2. Abre `src/data/video.ts` en el repositorio.
3. Localiza la constante **`DOCUMENTAL_VIDEO`** y sustituye el valor vacío de **`youtubeVideoId`** por el identificador de 11 caracteres entre comillas simples:

```ts
export const DOCUMENTAL_VIDEO: ConfiguracionDocumental = {
  // ...
  duracionTotalSeg: 110,
  // Sustituir '' por el ID de 11 caracteres de YouTube tras subir el MP4:
  youtubeVideoId: 'AbCdEf12345',
  localMp4Path: 'video/santa-maria-del-campo-documental.mp4',
  captionsVttPath: 'video/santa-maria-del-campo-documental.vtt',
  captionsSrtPath: 'video/santa-maria-del-campo-documental.srt',
  posterPath: 'video/poster-documental.jpg',
  // ...
};
```

4. Guarda `src/data/video.ts` y reconstruye/despliega la web (`npm run build`). Mientras `DOCUMENTAL_VIDEO.youtubeVideoId` permanezca vacío (`''`), la web reproducirá automáticamente la copia local optimizada (`video/santa-maria-del-campo-documental.mp4`) con su pista WebVTT sincronizada (`video/santa-maria-del-campo-documental.vtt`) y el póster oficial (`video/poster-documental.jpg`).
