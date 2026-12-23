# 04 — Datos geográficos, cartográficos y topográficos reales de Santa María del Campo (Burgos)

> **Propósito:** Base cartográfica y altimétrica verificada para construir la vista 3D híbrida de Santa María del Campo (terreno real, trazado urbano, huella de edificaciones y ubicación exacta de hitos patrimoniales).  
> **Archivo de datos generado:** [`data/raw/osm-village.json`](../../data/raw/osm-village.json) (`549,3 KB`, listo para consumo directo en frontend).  
> **Fecha de extracción y verificación:** 23 de diciembre de 2026.  
> **Criterio de rigor:** Cero coordenadas inventadas. Todo elemento lleva identificador de origen verificable (OpenStreetMap / Wikidata / Open-Meteo Copernicus DEM / IGN vía etiquetas OSM). Las ausencias o elementos sin etiquetar se declaran explícitamente.

---

## 1. Identificación geográfica y coordenadas oficiales confirmadas

### Fuentes consultadas
- **[FUENTE PRIMARIA DIGITALIZADA / DATOS ABIERTOS]** OpenStreetMap — API v0.6 (`/api/0.6/map.json`) y Nominatim (`https://nominatim.openstreetmap.org/search`). Relación administrativa municipal `relation/343388` y nodo de entidad de población `node/278515365` (con metadatos procedentes del **Instituto Geográfico Nacional — IGN**, Nomenclátor Geográfico de Municipios y Entidades de Población y MDT5).
- **[FUENTE SECUNDARIA FIABLE / BASE DE CONOCIMIENTO ABIERTA]** Wikidata — Entidad municipal [`Q1641301`](https://www.wikidata.org/wiki/Q1641301) (*Santa María del Campo*, municipio) y entidades patrimoniales vinculadas vía SPARQL (`https://query.wikidata.org/sparql`).
- **[FUENTE PRIMARIA DIGITALIZADA / MDT]** Open-Meteo Elevation API (`https://api.open-meteo.com/v1/elevation`), basada en **Copernicus DEM GLO-90** (resolución nativa ~90 m).

### Parámetros confirmados de la villa

| Parámetro | Valor verificado | Fuente / Referencia |
|---|---|---|
| Nombre oficial | **Santa María del Campo** | IGN / INE / OSM (`relation/343388`) |
| Provincia / Comunidad | Burgos, Castilla y León (España) | OSM / INE |
| Código INE municipal | `09350` (`09350000000` municipio; `09350000101` núcleo) | Nominatim / OSM / Wikidata (`P772`) |
| Identificador Wikidata | [`Q1641301`](https://www.wikidata.org/wiki/Q1641301) (municipio) / [`Q24010363`](https://www.wikidata.org/wiki/Q24010363) (localidad) | Wikidata |
| Superficie municipal | `60,32 km²` | Wikidata (`P2046`) |
| Población registrada en OSM (2025) | `502 hab.` (municipio) / `488 hab.` (núcleo) | OSM (`population:date=2025`) |
| Coordenadas nodo localidad OSM (Plaza Mayor / centro) | `42.131965° N, -3.975456° O` | OSM `node/278515365` / Nominatim |
| Coordenadas centroide Iglesia de la Asunción *(origen 3D)* | `42.131652° N, -3.975466° O` | OSM `rel/3126366` (centroide ponderado por área) |
| Coordenadas Wikidata municipio (`P625`) | `42.131944° N, -3.974167° O` | Wikidata `Q1641301` |
| Altitud de referencia | **`829 m`** (IGN MDT5 en nodo urbano OSM) · **`827,0 m`** (Copernicus DEM en Iglesia de la Asunción) · **`815 m`** (valor municipal genérico en Wikidata `P2044`) | IGN vía OSM / Open-Meteo / Wikidata |

> **Nota sobre la discrepancia altimétrica (815 m vs. 827–829 m):** No constituye un error, sino una diferencia de punto de medida y resolución. El núcleo histórico se asienta sobre una loma cuya cima (Iglesia de la Asunción y Plaza Mayor) alcanza los **827–829 m** según Copernicus DEM e IGN MDT5, mientras que los barrios periféricos y la cota media municipal recogida en Wikidata (`815 m`) reflejan las cotas más bajas de las laderas y la vega circundante.

---

## 2. Metodología de extracción y cobertura espacial

- **Nota técnica sobre OpenStreetMap:** En el momento de la consulta, las instancias públicas de Overpass API (`overpass-api.de`, `overpass.kumi.systems`, `maps.mail.ru`) devolvieron errores HTTP `502 Bad Gateway` / `504 Gateway Time-out` por saturación de servicio. Para garantizar la descarga íntegra sin pérdida de geometrías, se utilizó la **API oficial de OpenStreetMap v0.6** (`https://api.openstreetmap.org/api/0.6/map.json?bbox=-3.9880,42.1225,-3.9630,42.1405`), que devuelve exactamente la misma base vectorial viva de OSM (`19.161` elementos brutos: `15.562` nodos, `3.583` vías y `16` relaciones).
- **Centro y radio del recorte urbano:** Centrado en el centroide de la **Iglesia de Nuestra Señora de la Asunción** (`42.131652, -3.975466`) con un radio de **`800 m`**, suficiente para abarcar la totalidad del casco histórico, las tres puertas de la muralla, las dos ermitas urbanas (San Miguel y Vera Cruz), el silo, las tres zonas de bodegas tradicionales y el caserío periférico completo.
- **Proyección local para motor 3D:** En `metadata.projection` se incluyen las constantes de plano tangente equirectangular centradas en la Iglesia de la Asunción:
  - `meters_per_deg_lat = 111320.0`
  - `meters_per_deg_lon = 82561.71` (a `42.131652° N`)
  - Conversión directa: `x_este_m = (lon - origin_lon) * meters_per_deg_lon`, `y_norte_m = (lat - origin_lat) * meters_per_deg_lat`.

---

## 3. Inventario cuantitativo extraído de OpenStreetMap (radio 800 m)

| Capa vectorial en `osm-village.json` | Cantidad | Detalles verificados |
|---|---|---|
| **Edificios (`buildings`)** | **1.690** | `1.688` polígonos simples (`way`) + `2` relaciones multipolígono (`rel/3126366` Iglesia de la Asunción con patio interior del claustro; `rel/9536947` almacén). |
| — Edificios con etiqueta `name` | **22** | Monumentos, ermitas, arcos, casonas, equipamientos y naves nombradas. |
| — Edificios con etiqueta `building:levels` | **2** | Únicamente el Silo (`way/232803865`, 9 plantas) y un edificio residencial/genérico (`way/445490345`, 2 plantas). |
| **Red viaria (`streets`)** | **517 segmentos** | Calles, caminos, sendas, escalinatas y carreteras (incluida la autonómica `BU-101`). |
| — Calles y plazas con nombre único | **95** | Toponimia urbana real completa (véase resumen en §3.2). |
| **Plazas poligonadas (`squares`)** | **14** | Polígonos reales `place=square` (`11` vías + `3` multipolígonos con jardines/pilones interiores). |
| **Hitos patrimoniales urbanos (`landmarks`)** | **25** | Monumentos religiosos, arcos de muralla, casonas, memoriales, fuentes históricas y barrios de bodegas dentro del radio de 800 m. |
| **Hitos extraurbanos verificados (`outlying_landmarks`)** | **1** | Ermita de Nuestra Señora de Escuderos (a 5,36 km al SSO). |
| **Hidrografía y agua (`water`)** | **18** | Tramos de arroyo menor (a cielo abierto y entubados), manantial, fuentes nombradas, pilones y balsas. |
| **Zonas culturales y paisajísticas (`zones`)** | **7** | 3 zonas de bodegas tradicionales, Parque Miguel Delibes Setién, Cementerio, bosque de La Isa y CEIP Virgen de Escuderos. |

### 3.1 Desglose de tipologías edificatorias (`building=*`)
- `detached`: **476** · `farm_auxiliary`: **349** · `yes` (sin subtipo): **296** · `shed`: **190** · `warehouse`: **152** · `garage`: **87** · `roof`: **47** · `house`: **28** · `ruins`: **21** · `barn`: **8** · `industrial`: **7** · `commercial`: **6** · `residential`: **5** · `service`: **4** · `construction`: **4** · `church`: **2** (Iglesia de la Asunción y Ermita de la Vera Cruz) · `public`: **2** · `semidetached_house`: **2** · `chapel`: **1** (Ermita de San Miguel) · `silo`: **1** · `farm`: **1** · `terrace`: **1**.

### 3.2 Desglose de la red viaria (`highway=*`) y plazas
- **Segmentos viarios:** `residential` (171), `track` (113), `footway` (110), `service` (38), `steps` (25), `living_street` (20), `path` (18), `tertiary` (13), `secondary` (4, carretera `BU-101`), `secondary_link` (2), `unclassified` (2), `pedestrian` (1).
- **Plazas con polígono propio (`place=square`, 14):**
  1. `Plaza Mayor` (`way/499141521`, pavimento `cobblestone`)
  2. `Atrio` (`way/453977040`, junto a la iglesia, `paving_stones`)
  3. `Plaza Juan Polanco` (`rel/8025116`, multipolígono con jardines y Centro Cultural)
  4. `Plaza San Miguel` (`way/549957351`)
  5. `Plaza del Corro` (`rel/9574825`, multipolígono con jardín interior)
  6. `Plaza la Vega` (`way/453984275`)
  7. `Plaza Arco de la Fuente` (`way/502926992`)
  8. `Plaza Arco de la Costana` (`way/532775401`)
  9. `Plaza Arco la Vega` (`way/499188016`)
  10. `Plaza del Oro` (`way/489648237`)
  11. `Plaza la Arquilla` (`rel/9540766`, multipolígono con pilón interior)
  12. `Plaza la Trinidad` (`way/453980015`, `cobblestone`)
  13. `Plaza los Aperos` (`way/503093396`)
  14. `Plaza los Caserones` (`way/499355366`, `paving_stones`)
- **Muestra de calles históricas destacadas en la toponimia real de OSM:** *Calle Behetrías*, *Calle Cordón*, *Calle Arco de la Fuente*, *Calle Arco de la Costana*, *Calle Arco la Vega*, *Calle Hospital*, *Calle la Trinidad*, *Calle San Miguel*, *Calle San Antón*, *Calle San Andrés*, *Calle San Pedro*, *Calle Tahonas*, *Calle Herreros*, *Calle Batanes*, *Calle Mesón*, *Calle Portillo*, *Calle Caserón*, *Calle los Trillos*, *Calle Arados*, *Calle Carretas*.

---

## 4. Catálogo de monumentos e hitos patrimoniales geolocalizados (verificados)

Todas las coordenadas proceden directamente de **OpenStreetMap** (y contrastadas con **Wikidata** cuando existe entrada) y las altitudes proceden de **Open-Meteo Elevation API (Copernicus DEM GLO-90)**.

### 4.1 Hitos dentro del casco urbano (radio ≤ 800 m)

| # | Hito patrimonial | Categoría | ID OSM | Wikidata / BIC | Latitud (°N) | Longitud (°O) | Altitud DEM (m) | Dist. al centro (m) |
|---|---|---|---|---|---:|---:|---:|---:|
| 1 | **Iglesia de Nuestra Señora de la Asunción** | Monumento religioso | `rel/3126366` | [`Q26221489`](https://www.wikidata.org/wiki/Q26221489) · BIC `RI-51-0000455-00000` | `42.131652` | `-3.975466` | `827,0` | `0,0` |
| 2 | **Torre-campanario de la Asunción** | Torre monumental | `node/6349639311` | `Q26221489` · BIC `RI-51-0000455-00000` | `42.131637` | `-3.975737` | `827,0` | `22,4` |
| 3 | **Plaza Mayor** | Plaza histórica | `way/499141521` | — | `42.131913` | `-3.975399` | `823,0` | `29,6` |
| 4 | **Ayuntamiento / Casa Consistorial** | Edificio civil | `node/14064477652` *(en `way/453991935`)* | [`Q126820623`](https://www.wikidata.org/wiki/Q126820623) *(edificio)* / `Q126480384` *(inst.)* | `42.132122` | `-3.975572` | `823,0` | `53,0` |
| 5 | **Arco de la Fuente** | Muralla / Puerta | `way/455705133` | — | `42.132972` | `-3.972995` | `815,0` | `251,4` |
| 6 | **Arco de la Costana** | Muralla / Puerta | `way/452289827` | — | `42.132028` | `-3.978221` | `819,0` | `231,3` |
| 7 | **Arco de la Vega** | Muralla / Puerta | `way/453374981` | — | `42.129599` | `-3.975865` | `811,0` | `230,9` |
| 8 | **Casa del Cordón** | Casa-palacio | `way/489937968` | [`Q5755443`](https://www.wikidata.org/wiki/Q5755443) | `42.130623` | `-3.976112` | `815,0` | `126,4` |
| 9 | **Casa del Inquisidor** | Casa-palacio | `way/453973750` | — | `42.130860` | `-3.975084` | `827,0` | `93,6` |
| 10 | **Casa del Beneficiado Aguado** | Casa-palacio | `way/489407208` | — | `42.132131` | `-3.975291` | `823,0` | `55,2` |
| 11 | **Casa blasonada** (entorno Plaza Mayor) | Casa-palacio | `way/453992407` | — | `42.131795` | `-3.975960` | `821,0` | `43,8` |
| 12 | **Antigua Tercia** | Patrimonio civil | `way/489118107` | — | `42.131569` | `-3.975011` | `829,0` | `38,7` |
| 13 | **Arcos (restos de muralla / arquería)** | Restos muralla | `way/489118117` | Adyacente a [`Q141449956`](https://www.wikidata.org/wiki/Q141449956) (*Murallas*) | `42.131287` | `-3.975694` | `827,0` | `44,8` |
| 14 | **Monumento a la Reina Juana de Castilla** | Memorial (busto) | `node/4506141001` | — | `42.131387` | `-3.975676` | `827,0` | `34,2` |
| 15 | **Ermita de San Miguel** | Ermita | `way/687435237` | — | `42.130490` | `-3.977645` | `814,0` | `221,6` |
| 16 | **Ermita de la Vera Cruz** | Ermita | `way/232803864` | — | `42.126726` | `-3.974359` | `805,0` | `555,9` |
| 17 | **Silo de Santa María del Campo** | Patrimonio industrial | `way/232803865` | [`Q99438734`](https://www.wikidata.org/wiki/Q99438734) | `42.128436` | `-3.972898` | `808,0` | `416,1` |
| 18 | **Busto de Miguel Delibes** (Parque homónimo) | Memorial | `node/9622037304` | — | `42.130500` | `-3.977782` | `814,0` | `230,2` |
| 19 | **Oficina de Turismo** | Servicio turístico | `node/1020904065` | — | `42.131834` | `-3.975595` | `823,0` | `22,9` |
| 20 | **Fuente de la Arquilla** (y pilón) | Patrimonio hidráulico | `node/4489025544` | — | `42.133153` | `-3.976096` | `817,0` | `175,0` |
| 21 | **Fuentemingo** (manantial y abrevadero) | Patrimonio hidráulico | `node/1475291461` | — | `42.130983` | `-3.978868` | `818,0` | `290,6` |
| 22 | **Fuente de los Tres Pilones** | Patrimonio hidráulico | `node/4497139823` | — | `42.127876` | `-3.980496` | `818,0` | `590,9` |
| 23 | **Bodegas de Marichica** | Patrimonio etnográfico | `way/502760894` | — | `42.134177` | `-3.976045` | `828,0` | `285,1` |
| 24 | **Bodegas de la Fuente** | Patrimonio etnográfico | `way/502760895` | — | `42.134982` | `-3.971949` | `824,0` | `470,9` |
| 25 | **Bodegas de Hoyos** | Patrimonio etnográfico | `way/502760893` | — | `42.131017` | `-3.970143` | `815,0` | `445,1` |

### 4.2 Hito patrimonial verificado fuera del radio urbano (contexto territorial)

| Hito patrimonial | ID OSM | Wikidata (entorno) | Latitud (°N) | Longitud (°O) | Altitud DEM (m) | Distancia al centro |
|---|---|---|---:|---:|---:|---:|
| **Ermita de Nuestra Señora de Escuderos** *(antiguo convento en el despoblado de Escuderos)* | `way/232683191` | [`Q123664046`](https://www.wikidata.org/wiki/Q123664046) *(despoblado de Escuderos)* | `42.083946` | `-3.983850` | `809,0` | `5.355,5 m` (5,36 km al SSO) |

---

## 5. Relieve y malla real de elevación (`elevation`, 20×20)

Se obtuvo una malla regular de **`20 × 20` (`400` puntos)** mediante **Open-Meteo Elevation API** (`https://api.open-meteo.com/v1/elevation`, modelo **Copernicus DEM GLO-90**), cubriendo `±900 m` alrededor de la Iglesia de la Asunción (`1.800 m × 1.800 m`, paso de malla `94,7 m`, acorde a la resolución nativa de ~90 m del DEM).

- **Extensión de la malla:** Latitud `42.123567° N` a `42.139737° N`; Longitud `-3.986367° O` a `-3.964565° O`.
- **Rango de altitudes real en la malla:**
  - **Mínima:** **`797,0 m`** (extremo SE, `42.123567° N, -3.968007° O`, descenso hacia la vega/cuenca del Arlanza).
  - **Máxima:** **`847,0 m`** (extremo NO, `42.138886° N, -3.980630° O`, lomas septentrionales).
  - **Media:** **`819,3 m`**.
  - **Amplitud total de relieve en la escena 3D:** **`50,0 m`**.
- **Morfología real por cuadrantes (promedios de la malla):**
  - Cuadrante **NO**: `832,6 m` (altos y laderas norte/oeste)
  - Promontorio central (**Iglesia / Antigua Tercia / Plaza Mayor**): `823–829 m`
  - Cuadrante **NE**: `820,9 m` (Bodegas de la Fuente y Arco de la Fuente a `815 m`)
  - Cuadrante **SO**: `817,2 m` (descenso por Ermita de San Miguel `814 m` y Arco de la Vega `811 m`)
  - Cuadrante **SE**: `806,6 m` (descenso marcado por el Silo `808 m` y Ermita de la Vera Cruz `805 m` hacia la llanura en `797 m`).

Este perfil topográfico reproduce fielmente la implantación castellana tradicional de la villa: el conjunto monumental de la Iglesia de la Asunción y la Plaza Mayor corona el espolón/loma central, mientras que las calles descienden radialmente hacia las tres puertas de la muralla (`811–819 m`), las zonas de bodegas excavadas en ladera y la vega meridional.

---

## 6. Hidrografía y referencias naturales en el entorno

- **Arroyo menor en el borde suroeste (sin nombre en OSM):** Naciente/alimentado en el entorno del manantial de **Fuentemingo** (`node/1475291461`, `42.130983, -3.978868`), discurre hacia el SE bordeando el Parque Miguel Delibes y el entorno del Arco de la Vega alternando tramos abiertos (`waterway=stream`: `way/454054170`, `1356797319`, `454054129`, `454054016`, `454054080`) y tramos soterrados/entubados (`tunnel=culvert`: `way/1356797320`, `688978589`, `688885488`, `688885487`), junto a una pequeña lámina de agua (`way/453374910`).
- **Fuentes y pilones:** `Fuente de la Arquilla` (`node/4489025544` + `Pilón` `way/687628776`), `Fuentemingo` (`node/1475291461` + abrevadero `way/1046305634`) y `Fuente de los Tres Pilones` (`node/4497139823` + tres pilones `way/690261357`, `690261359`, `690261360`).
- **Río Arlanza:** **No pasa dentro del radio urbano de 800 m.** El cauce principal del río Arlanza discurre más al sur/sureste (en el entorno de Tordómar, Villahoz y Mahamud, a ~9–10 km del casco urbano), si bien la pendiente general de Santa María del Campo desciende hacia su cuenca.

---

## 7. Limitaciones, elementos sin etiquetar en OSM y lagunas documentales

En cumplimiento estricto del criterio de cero datos inventados, se documentan las siguientes limitaciones de las fuentes abiertas consultadas:

1. **Ausencia casi total de alturas (`building:levels` / `height`) en OSM:** Solo `2` de `1.690` edificios (`0,12 %`) tienen etiqueta `building:levels` (el Silo con 9 plantas y un edificio aislado con 2 plantas). Ningún monumento histórico (ni la Iglesia de la Asunción ni su torre) lleva etiqueta `height` en OSM. **Implicación para la vista 3D:** las huellas en planta son 100 % reales de OSM, pero las alturas de extrusión del caserío genérico deberán inferirse por tipología (p. ej., `detached`/`house` ~2 plantas, `shed`/`garage` ~1 planta) y las alturas monumentales (como la torre renacentista de Diego de Siloé) deberán tomarse de bibliografía arquitectónica verificada, nunca atribuirse a OSM.
2. **`[LAGUNA DOCUMENTAL / PENDIENTE DE GEOLOCALIZACIÓN EN OSM]` Ermita de San Antón:** Mencionada en fuentes patrimoniales secundarias sobre la villa y evocada por la calle existente (`Calle San Antón`), pero **no consta ningún nodo ni polígono etiquetado como Ermita de San Antón en OpenStreetMap ni en Wikidata**. No se han inventado coordenadas para ella.
3. **`[LIMITACIÓN DE ETIQUETADO EN OSM]` Trazado completo de la muralla medieval:** Aunque los tres arcos/puertas conservados (`Arco de la Fuente`, `Arco de la Costana`, `Arco de la Vega`) y el tramo de ruinas `Arcos` (`way/489118117`) sí están poligonados, el perímetro histórico completo de la cerca/muralla medieval no está vectorizado en OSM (`barrier=city_wall` no arroja elementos).
4. **`[LIMITACIÓN DE ETIQUETADO EN OSM]` Polígono de la Casa Consistorial:** El Ayuntamiento está mapeado en OSM como punto (`node/14064477652`) dentro del polígono de edificio `way/453991935` (`building=yes`, sin etiqueta `name`). En `osm-village.json` se ha preservado esa relación de forma explícita mediante `linked_node` / `building_osm_id` sin alterar los atributos originales.
5. **Resolución del MDT (Copernicus DEM GLO-90):** Con ~90 m de resolución horizontal, la malla 20×20 capta con exactitud el relieve del cerro y la orientación de las laderas (desnivel de 50 m en 1,8 km), pero suaviza microdesniveles urbanos (muros de contención del atrio de la iglesia, escaleras o desniveles de callejón de 2–4 m). Si en una fase futura se necesitara precisión submétrica, podría complementarse con el MDT02/MDT05 (LiDAR) descargable del Centro de Descargas del CNIG/IGN.
6. **Elementos extraurbanos fuera del radio de 800 m:** La **Ermita de Nuestra Señora de Escuderos** (`way/232683191`, 5,36 km al SSO) y los despoblados históricos de **Escuderos** (`Q123664046`) y **Torremoronta** (`Q60607197`) quedan fuera de la escena urbana 3D de 800 m, aunque la ermita queda registrada en `outlying_landmarks` para referencia cartográfica o flecha direccional en la interfaz.

---

## 8. Atribuciones obligatorias para el frontend

El archivo [`data/raw/osm-village.json`](../../data/raw/osm-village.json) incluye el bloque `metadata.attributions`. Toda vista cartográfica o 3D que consuma estos datos debe mostrar de forma visible:
- **Cartografía y edificios:** `© OpenStreetMap contributors` ([ODbL 1.0](https://www.openstreetmap.org/copyright)).
- **Relieve / Elevación:** `Copernicus DEM GLO-90 vía Open-Meteo Elevation API` ([CC BY 4.0](https://open-meteo.com/en/docs/elevation-api)).
- **Identificadores patrimoniales:** `Wikidata` ([CC0 1.0](https://www.wikidata.org/wiki/Q1641301)) e `Instituto Geográfico Nacional (IGN)` (metadatos MDT5 / Nomenclátor en etiquetas OSM).
