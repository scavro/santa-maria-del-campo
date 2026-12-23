# Informe de Auditoría Independiente de Veracidad Histórica — Fase 1

- **Proyecto:** Santa María del Campo (Burgos)
- **Documentos auditados:**
  1. `docs/historia/historia-completa-santa-maria-del-campo.md`
  2. `docs/historia/guion-documental-2min.md`
- **Fuentes de contraste:**
  - Expedientes base: `docs/investigacion/01-origen-edad-media.md`, `02-edad-moderna-contemporanea.md`, `03-patrimonio-personajes.md`, `04-datos-geograficos-osm.md` y `data/raw/osm-village.json`.
  - Verificación independiente en fuentes primarias y registros en línea (API oficial INE Tabla `2862`, BOE / *Gaceta de Madrid*, Becerro Galicano Digital UPV/EHU, Dialnet, Catálogo de Bienes Protegidos de la Junta de Castilla y León, Wikidata, Open-Meteo Elevation API, Tablas Martinien y bibliografía académica).
  - Comprobación automatizada mediante Python de las **24 URLs únicas** citadas en `docs/historia/`, recuento exacto de palabras escritas y habladas del guion y verificación aritmética de porcentajes y series estadísticas.
- **Fecha de auditoría:** 23 de diciembre de 2026
- **Auditor:** Verificador Histórico independiente (fact-checker)

---

## Veredicto Global de Fase 1

> **VEREDICTO FINAL (tras verificación de correcciones): `APROBADO`** *(véase Adenda de cierre en la Sección 5; veredicto inicial de 1.ª pasada: `REQUIERE CORRECCIONES` por 1 enlace 404, ya subsanado)*.
>
> - **Resumen cuantitativo final:** **0 hallazgos `[CRÍTICO]` abiertos** *(1/1 resuelto y verificado `HTTP 200`)* · **0 incidencias técnicas de URL pendientes** *(3/3 mejoras aplicadas)* · **28 bloques `[VERIFICADO]`**.
> - **Motivo de la 1.ª pasada (histórico):** En la primera inspección, aunque el rigor historiográfico, la coherencia cronológica y numérica, la desambiguación de homónimos, la declaración de lagunas documentales y el guion documental de 2 minutos (`guion-documental-2min.md`) alcanzaron un nivel sobresaliente —**sin un solo dato inventado ni error histórico sustantivo**—, la comprobación en vivo de URLs detectó **1 enlace roto (`HTTP 404`)** en `historia-completa-santa-maria-del-campo.md` (sección 9.2, artículo de Miguel Ángel Zalama Rodríguez en Dialnet: `codigo=2499105`, heredado del Expediente 03). Dicho fallo crítico ha sido corregido al identificador real verificado (`codigo=2689362`, `HTTP 200`).

---

## 1. Hallazgos `[CRÍTICO]` (corrección obligatoria antes de aprobar)

### [CRÍTICO-01] Enlace roto (`HTTP 404`) en la bibliografía de `historia-completa-santa-maria-del-campo.md`
- **Ubicación:** `docs/historia/historia-completa-santa-maria-del-campo.md`, Sección 9.2 (*Bibliografía académica e institucional contrastada*), entrada de **Zalama Rodríguez, Miguel Ángel (1990)**. *(Error heredado del expediente `docs/investigacion/03-patrimonio-personajes.md`, Sección 6, ítem 6).*
- **Evidencia comprobada:**
  - La URL consignada `https://dialnet.unirioja.es/servlet/articulo?codigo=2499105` devuelve **`HTTP 404 Not Found`** en la comprobación directa contra Dialnet (mientras que el portal `https://dialnet.unirioja.es/` responde normalmente con `HTTP 200`).
  - La búsqueda directa en el catálogo de Dialnet confirma que la referencia exacta —*«Diego de Siloé y la torre de Santa María del Campo: (Burgos)»*, *BSAA*, t. 56, 1990, págs. 404–414— corresponde al identificador **`codigo=2689362`**.
  - Comprobación en vivo realizada sobre `https://dialnet.unirioja.es/servlet/articulo?codigo=2689362`: responde **`HTTP 200 OK`** con título `<title>Diego de Siloé y la torre de Santa María del Campo: (Burgos) - Dialnet</title>` y metadatos coincidentes (`Zalama`, `56`, `1990`, `404-414`).
- **Instrucción exacta de corrección para el Historiador:**
  1. En `docs/historia/historia-completa-santa-maria-del-campo.md` (Sección 9.2, entrada de *Zalama Rodríguez, Miguel Ángel*), sustituir:
     - `https://dialnet.unirioja.es/servlet/articulo?codigo=2499105`
     - por: `https://dialnet.unirioja.es/servlet/articulo?codigo=2689362`
  2. *(Recomendado para mantener íntegra la trazabilidad del repositorio)*: aplicar el mismo reemplazo en `docs/investigacion/03-patrimonio-personajes.md` (Sección 6, ítem 6).

---

## 2. Hallazgos `[ADVERTENCIA]` (mejoras recomendadas de rigor técnico y bibliográfico)

### [ADVERTENCIA-01] Protocolo obsoleto (`http://`) en los enlaces a PARES Catastro de Ensenada
- **Ubicación:** `docs/historia/historia-completa-santa-maria-del-campo.md`, Sección 8 (tabla de lagunas) y Sección 9.3 (*Archivo General de Simancas*).
- **Detalle:** La URL `http://pares.mcu.es/Catastro/` produce *timeout* en conexión directa sobre HTTP sin cifrar, mientras que la versión segura **`https://pares.mcu.es/Catastro/`** responde de inmediato (`HTTP 403 Forbidden` a peticiones automatizadas, tal como declara correctamente el documento).
- **Recomendación:** Sustituir `http://pares.mcu.es/Catastro/` por `https://pares.mcu.es/Catastro/`.

### [ADVERTENCIA-02] URL directa al PDF en RIUBU (Universidad de Burgos) protegida por reto anti-bot
- **Ubicación:** `docs/historia/historia-completa-santa-maria-del-campo.md`, Sección 9.2, entrada de **Valentín de la Cruz, O.C.D., Fray (1971)**.
- **Detalle:** El enlace `https://riubu.ubu.es/bitstream/handle/10259.4/1809/0211-8998_n176_p584-601.pdf?sequence=1&isAllowed=y` devuelve `HTTP 403` / `HTTP 400` a clientes automatizados debido a una barrera anti-bot del servidor (`¡Asegurándonos de que no eres un robot!`). Se ha contrastado independientemente por búsqueda web que el artículo, su Handle (`10259.4/1809`) y el archivo `0211-8998_n176_p584-601.pdf` existen y corresponden exactamente a *«Notas para la historia de Santa María del Campo»*, *BIFG* n.º 176 (1971), págs. 584–601.
- **Recomendación:** Enlazar preferentemente la URL persistente de registro (`https://hdl.handle.net/10259.4/1809` o `https://riubu.ubu.es/handle/10259.4/1809`) e indicar que requiere acceso interactivo desde navegador.

### [ADVERTENCIA-03] Enlace sin parámetros a la API de Open-Meteo en Sección 9.3
- **Ubicación:** `docs/historia/historia-completa-santa-maria-del-campo.md`, Sección 9.3 (*Cartografía y datos geográficos abiertos*).
- **Detalle:** La URL `https://api.open-meteo.com/v1/elevation`, consultada sin parámetros de consulta (`latitude`, `longitude`), devuelve `HTTP 400 Bad Request` (con parámetros válidos `?latitude=42.131652&longitude=-3.975466` responde `HTTP 200` con `{"elevation":[827.0]}`).
- **Recomendación:** Sustituir el enlace clicable por la página de documentación humana (`https://open-meteo.com/en/docs/elevation-api`) o precisar explícitamente entre paréntesis que `api.open-meteo.com/v1/elevation` es el *endpoint* técnico de consulta.

### [ADVERTENCIA-04] Matiz sobre la «bula pontificia de 1465» y el título coloquial de «colegiata»
- **Ubicación:** `docs/historia/historia-completa-santa-maria-del-campo.md`, Sección 4 (párrafo introductorio) y Sección 8 (tabla de lagunas).
- **Detalle:** El texto señala correctamente que la Iglesia de la Asunción ha tenido estatuto canónico de iglesia parroquial y atribuye la «bula pontificia de 1465» a la historiografía local, incluyéndola además explícitamente en la tabla de lagunas documentales (Sección 8). La verificación independiente confirma que la literatura local refiere una bula en pergamino fechada el 2 de junio de 1465 regulando la composición del cabildo parroquial (doce presbíteros, cuatro diáconos y ocho acólitos), sin que exista edición diplomática crítica digitalizada en abierto. El tratamiento actual es riguroso; bastaría mantener esa cautela si se traslada a fichas web.

### [ADVERTENCIA-05] Precisión en el guion sobre el alcance general del Privilegio de Juan II (1454)
- **Ubicación:** `docs/historia/guion-documental-2min.md`, Escena 3 (*Voz en off* y *Cartela*).
- **Detalle:** La locución (*«Amparada por el privilegio de Juan II, ejerció como Cabeza de las Behetrías»*) es históricamente exacta porque **no** afirma que el privilegio fuese exclusivo ni que crease el título. Sin embargo, dado que en la cartela aparecen yuxtapuestos `Cabeza de las Behetrías` y `Privilegio de Juan II (1454)`, conviene recordar al editor de vídeo y al desarrollador web que en textos ampliados o pies explicativos debe conservarse la matización de `historia-completa-santa-maria-del-campo.md` (Sección 2.2): el privilegio de 22 de abril de 1454 fue una norma general para todas las behetrías castellanas y no un diploma nominativo del título.

---

## 3. Auditoría detallada por criterios (`[VERIFICADO]`)

### 3.1. Cero datos inventados y verificación independiente frente a fuentes primarias

| Bloque histórico / dato auditado | Resultado | Contrastación independiente y expedientes |
| :--- | :---: | :--- |
| **Geografía, código INE `09350`, Wikidata `Q1641301`, superficie `60,32 km²`, 36 km a Burgos, Escuderos a 5,36 km / 42 km** | `[VERIFICADO]` | Contrastado en Wikidata (`Q1641301` contiene `09350` y `60.32`), Expediente 01, Expediente 04 y `data/raw/osm-village.json` (`1.690` edificios; elevación mínima `797,0 m` y máxima `847,0 m`). Open-Meteo devuelve `827.0 m` en `42.131652, -3.975466`. |
| **Corrección sobre el cauce del río Arlanza y la Ermita de San Miguel** | `[VERIFICADO]` | El Historiador armonizó acertadamente dos detalles menores de los expedientes: ubicó el río Arlanza en el sector meridional del término (pasos de Escuderos y Torremoronta, acorde a Madoz y OSM) y situó la **Ermita de San Miguel** entre las ermitas en pie (respaldado por OSM `way/687435237` y verificación web), corrigiendo el epígrafe impreciso del Expediente 03. |
| **Poblamiento prerromano/romano, repoblación altomedieval (ss. IX–XI) y alfoz de Muñó** | `[VERIFICADO]` | Respaldado por Expediente 01 (Diputación de Burgos, BIFG/RiUBU, G. Martínez Díez 1987, I. Álvarez Borge). |
| **Despoblados: Bustillo (28-IV-1076 y 1419), Madrigal, Torremoronta, Escuderos (1491–1520) y Negrillos** | `[VERIFICADO]` | Respaldado por *Cartulario de San Pedro de Arlanza* (ed. Serrano 1925, docs. LX y LXXX; ACB vol. 41, p. II, fol. 84), Hispania Nostra y Ayuntamiento de Santa María del Campo (Expediente 01). |
| **Revisión crítica del *Becerro Galicano* (30-IV-1078 docs. 466/469 y 1086 doc. 427)** | `[VERIFICADO]` | Comprobado directamente sobre las URLs de la UPV/EHU (`id466`, `id469`, `id427`, todas `HTTP 200`): figuran literalmente *Campo*, *Ciptatonga*, *García Fortúnez*, *Estrocia* y topónimos burebanos (*Molina de Portillo de Busto, Borueva, Ribarredonda*). Rechazarlos como prueba de Santa María del Campo del Arlanza es metodológicamente impecable. |
| ***Libro Becerro de las Behetrías* (1352, fol. 186 ms. ARChV; ed. 1866 pp. 175v–176r)** | `[VERIFICADO]` | Cotejo completo de los 14 titulares/grupos de diviseros, señor efectivo don Martín Gil (hijo de don Juan Alfonso de Alburquerque), `502 mrs.` de martiniega, `40 cargas de pan` (`30` cebada, `10` trigo) colectivas, `6 mrs.` por San Juan a cada divisero y las 12 filas de la tabla comparada de Candemuñó (exactas al Expediente 01). |
| **Privilegio general de Juan II (22 de abril de 1454, Valladolid)** | `[VERIFICADO]` | Verificado independientemente en fuentes histórico-jurídicas sobre behetrías: prohibición de residencia y posesión de heredades a nobles e hidalgos bajo pena de confiscación concejil, con alcance general y no exclusivo de la villa. |
| **Junta General de la Santa Hermandad (24 de junio de 1495; suspensión 29-VI-1498)** | `[VERIFICADO]` | Verificado independientemente (`uned.es`, `um.es`, `usal.es`) y en Expediente 01: encabezamiento de alcabalas/tercias y repartimiento de un peón armado por cada doce vecinos. |
| **Itinerario de Juana I, Fernando el Católico y Cisneros (1506–1509; Corte en Santa María del Campo, IX–X de 1507)** | `[VERIFICADO]` | Contrastado con Expediente 02 y fuentes primarias: muerte de Felipe I (25-IX-1506), nacimiento de Catalina en Torquemada (14-I-1507), salida por peste a Hornillos (19-IV-1507), encuentro de Tórtoles (28/29-VIII-1507, 7 días), llegada c. 4–5-IX, carta de Pedro Mártir (5-IX), denuncia de Gonzalo de Ayora contra Lucero (15-IX), firma cardenalicia de Cisneros (20-IX), capelo en Mahamud (23-IX), cabo de año de Felipe I (25-IX), despedida de Andrea del Burgo, traslado a Arcos (primera mitad de X; documentado el 23-X) y paso por Villahoz en febrero de 1509. |
| **Iglesia de la Asunción («La Buena Moza»): fases ss. XIII–XVIII, torre de Diego de Siloé (2 y 17-XII-1527), Juan de Salas (7-II-1533, 11-III-1534, testamento 28-XI-1549), pleito con Bigarny, linterna de Domingo de Ondategui (1759 tras terremoto de 1-XI-1755)** | `[VERIFICADO]` | Contrastado en Expediente 03, ficha JCYL `3319` (`HTTP 200`), Zalama (1990), Huidobro (1923), Lampérez (1920) y verificación web independiente sobre Domingo de Ondátegui (1759). |
| **Patrimonio mueble: Retablo mayor (José Valdán, fray Pedro Martínez, Joaquín de Villandiego, h. 1717), Berruguete (h. 1483–1485), Juan Sánchez, tapices de Bruselas (Escipión, 2 paños), Francisco de Soria (Aurelio Barrón), sepulcro Barahona-Herrera (h. 1513–1515), púlpito mudéjar, sillería (traslado 1757), cajonería (Simón de Bueras)** | `[VERIFICADO]` | Contrastado con Expediente 03 y verificado independientemente en literatura académica (Payo Hernanz sobre Valdán/Martínez/Villandiego; Aurelio Barrón García sobre Francisco de Soria y grabados de Schongauer; Pilar Silva Maroto sobre Berruguete). Todas las atribuciones estilísticas sin contrato constan claramente distinguidas de las obras documentadas. |
| **Censos preestadísticos (1528: 496 pecheros; 1587: 500 vecinos / 1 pila; 1591: c. 430; 1607–1608: 585,5 vecinos)** | `[VERIFICADO]` | Exactos al Expediente 02 (INE, Tomás González 1829, averiguación de Martín Ruiz de Chávarri). |
| **Enajenación al I duque de Lerma (1607–1608, marzo de 1608) y rechazo antiseñorial** | `[VERIFICADO]` | Verificado independientemente (11 villas de behetría, tasaciones de Martín Ruiz de Chávarri, 585,5 vecinos en Santa María del Campo, toma de posesión y picado de escudos). |
| **Guerra de la Independencia: combate de 10-X-1809 (François Bouvier, 118.º de Línea, ANF `LH/342/88`, ID `9989`) y parte del Cura Merino (25-IX-1811, *Gazeta de la Regencia* n.º 155, 28-XI-1811)** | `[VERIFICADO]` | Verificados ambos de forma independiente en `tablasmartinien.es` (herido de dos disparos en muslo derecho y pierna izquierda, División Bonnet) y en la *Gazeta de la Regencia de España e Indias* n.º 155 (`boe.es`). |
| ***Diccionario* de Pascual Madoz (Tomo V, 1846, págs. 367–368)** | `[VERIFICADO]` | Comprobadas las 24 cifras clave (300 casas, 2.000 rs. hospital, 26 estatuas, 250 vecinos, 991 almas, 5.326.400 rs., 504.960 rs., 27.990 rs. 28 mrs., 22.000 rs. presupuesto = 7.000 + 15.000, etc.) con coincidencia al 100 % respecto al facsímil transcrito en Expediente 02. |
| **Series demográficas INE (1842–2026) y cálculos porcentuales** | `[VERIFICADO]` | Cotejadas todas las filas censales (1842–2021) con Expediente 02 y comprobada **en vivo** la API oficial del INE (`DATOS_TABLA/2862`): 2026 = **489 hab.** (270 H = 55,2 %, 219 M = 44,8 %); 2025 = 508; 2024 = 523; 2023 = 509; 2022 = 516; 2021 = 518. Caída 1960–1981: `(1.290 − 803) / 1.290 = 37,75 % → 37,8 %` (exacto). |
| **D.O. «Arlanza» (Orden AYG/781/2007 y Orden APA/4099/2007, `BOE-A-2008-1323`)** | `[VERIFICADO]` | Comprobado directamente en `https://www.boe.es/buscar/doc.php?id=BOE-A-2008-1323` (`HTTP 200`): menciona expresamente *Santa María del Campo* y *Escuderos*. |
| **Protección BIC: 3-VI-1931 (`RI-51-0000455`, *Gaceta de Madrid* n.º 155, 4-VI-1931) y 22-IV-1949 (`BOE-A-1949-4615`, BOE n.º 125, 5-V-1949)** | `[VERIFICADO]` | Comprobados directamente en BOE (`HTTP 200`), JCYL ficha `3319` (`HTTP 200`) y Wikidata `Q26221489` (contiene `RI-51-0000455`). |
| **Naturales verificados: Gregorio Mahamud Benito de la Serna Gadeo (canónigo de Jaén en 1786, † I-1816) y Alfonso González Arauzo (n. 1952)** | `[VERIFICADO]` | Verificados ambos independientemente (Diputación de Jaén / Dialnet y biografía oficial del artista). |

---

### 3.2. Coherencia interna entre `historia-completa-santa-maria-del-campo.md` y `guion-documental-2min.md`

| Hito / cifra clave | En `historia-completa` | En `guion-documental-2min` | Estado |
| :--- | :--- | :--- | :---: |
| Altitud urbana / relieve | `829 m` (IGN), `827,0 m` (DEM iglesia), rango `797–847 m` (50 m) | `829 m` (voz en off), `827–829 m`, rango `797–847 m` (50 m) | `[VERIFICADO]` |
| Edificios OSM | `1.690` (en tabla lagunas y Exp. 04) | `1.690` edificios (`osm-village.json`) | `[VERIFICADO]` |
| `1352` (Becerro Behetrías) | 502 mrs. al rey; 40 cargas de pan (30 cebada, 10 trigo) al señor | `1352`, quinientos dos maravedís al rey y cuarenta cargas de pan a su señor | `[VERIFICADO]` |
| `1454` (Juan II) | Privilegio general de 22 de abril de 1454 | Privilegio de Juan II (`1454` en cartela y respaldo) | `[VERIFICADO]` |
| `1495` (Santa Hermandad) | Junta General de 24 de junio de 1495 (Reyes Católicos) | `1495`, Junta General de la Santa Hermandad (24 de junio en cartela) | `[VERIFICADO]` |
| `1507` (Corte itinerante) | Septiembre–octubre de 1507; Juana I, Fernando el Católico, Cisneros; cabo de año el 25-IX | Septiembre de `1507`; Juana I, Felipe el Hermoso, Fernando el Católico, Cisneros; cabo de año el 25 | `[VERIFICADO]` |
| `1527` (Torre de Siloé) | Contrato de diciembre de 1527 (Diego de Siloé), proseguida por Juan de Salas; Berruguete y tapices de Bruselas | `1527`, Diego de Siloé, Juan de Salas, Pedro Berruguete y tapices de Bruselas | `[VERIFICADO]` |
| `1607–1608` (Duque de Lerma) | Venta 1607–1608; marzo 1608 rechazo vecinal y picado de escudos | `1608`, rechazo del señorío del duque de Lerma y picado de sus escudos (`1607–1608` en respaldo) | `[VERIFICADO]` |
| `1759` (Linterna barroca) | Reconstrucción de la linterna ochavada en 1759 (Ondategui) tras 1755 | Presente únicamente en el prompt de Escena 6 (1809–1811), ausente antes de 1759 | `[VERIFICADO]` |
| `1809` / `1811` (Cura Merino) | Combate 10-X-1809 y parte oficial 25-IX-1811 | Combate y parte del Cura Merino (`1809–1811` en cartela y respaldo) | `[VERIFICADO]` |
| `1846` (Madoz) | Tomo V, 1846, págs. 367–368 (250 vec. / 991 almas) | No citado en voz en off (por economía de 110 s); sin contradicción | `[VERIFICADO]` |
| `1931` y `1949` (BIC) | Decreto 3-VI-1931 (`RI-51-0000455`) y Decreto 22-IV-1949 (`BOE-A-1949-4615`) | Monumento desde `1931`, BIC `1931 y 1949` en cartela y respaldo | `[VERIFICADO]` |
| `2026` (Padrón INE) | `489` habitantes (270 H · 219 M), D.O. Arlanza (`BOE-A-2008-1323`) | Cuatrocientos ochenta y nueve habitantes (`489 hab. INE, 2026`), D.O. Arlanza | `[VERIFICADO]` |

---

### 3.3. Desambiguación y erradicación de mitos historiográficos

- `[VERIFICADO]` **Santa María del Campo Rus (Cuenca):** Segregada explícitamente en la cabecera y en las secciones 6.1 (incursiones carlistas de 1874 de José Valiente) y 7.4 (Carlos Patiño, Ramón Plaza y Blanco, Rafael Díaz de Cabrera). Completamente ausente del guion.
- `[VERIFICADO]` **Real e Insigne Colegiata de Santa María del Campo (A Coruña):** Segregada explícitamente en cabecera, Sección 4 (1256, 1441, bula de Alejandro VI de 1494) y Sección 7.4 (crucero exterior). Completamente ausente del guion.
- `[VERIFICADO]` **Retablo de Mahamud (Domingo de Amberes, 1566–1577):** Descartado expresamente en Sección 4.2 y Sección 7.4, atribuyendo el retablo mayor burgalés correctamente a José Valdán, fray Pedro Martínez y Joaquín de Villandiego (s. XVIII).
- `[VERIFICADO]` **Francisco Valles («el Divino»):** Descartado expresamente en Sección 7.4 (nacido en Covarrubias, no en Santa María del Campo).
- `[VERIFICADO]` **Diplomas burebanos de 1078 y 1086 (*Becerro Galicano*):** Examinados críticamente en Sección 1.3 y calificados como hipótesis toponímica tradicional cuestionada, sin incluirlos como hechos ni en la línea verificada ni en el guion.

---

### 3.4. Casa del Cordón y registro transparente de lagunas documentales

- `[VERIFICADO]` **Ausencia de fundador nominal y carta puebla:** Declarada en Sección 1.2, Sección 8 y Escena 1 del guion.
- `[VERIFICADO]` **Catastro de Ensenada (c. 1752):** Declaradas expresamente como laguna documental las cifras internas de las 40 preguntas (jurisdicción, vecinos, oficios, molinos, cultivos, ganados, hospital) y rechazado el traslado erróneo de los 585,5 vecinos de 1607–1608 a 1752 (Secciones 5.3 y 8).
- `[VERIFICADO]` **Hospedaje regio en la Casa del Cordón (1507):** Declarado explícitamente como *tradición histórico-local muy arraigada, pero no probada hasta hoy por fuente primaria* (Secciones 3.3 y 8), diferenciándola de la Casa del Cordón de Burgos capital y omitiendo atribuirla como hecho en el guion.
- `[VERIFICADO]` **Ausencia de fuero propio y de diploma nominal de «Cabeza de las Behetrías»:** Declarada de forma explícita en Sección 2.2 y Sección 8.

---

### 3.5. Auditoría técnica y factual del guion documental (`guion-documental-2min.md`)

- `[VERIFICADO]` **Duración estricta ≤ 120 s:** Suma exacta de las 7 escenas = `14 + 17 + 15 + 16 + 16 + 16 + 16` = **`110 segundos` (`01:50`)**, dentro de `01:45–01:55` y estrictamente ≤ 120 s.
- `[VERIFICADO]` **Recuento exacto de palabras (rango exigido 225–255):**
  - Verificado mediante script Python escena por escena y en el bloque continuo (coincidencia exacta de 7/7 párrafos):
    - Escena 1: `31` escritas / `31` habladas
    - Escena 2: `35` escritas / `39` habladas (`1352` = 5 palabras habladas)
    - Escena 3: `30` escritas / `34` habladas (`II` = 1, `1495` = 5)
    - Escena 4: `33` escritas / `35` habladas (`1507` = 3, `I` = 1)
    - Escena 5: `34` escritas / `36` habladas (`1527` = 3)
    - Escena 6: `33` escritas / `35` habladas (`1608` = 3)
    - Escena 7: `33` escritas / `37` habladas (`1931` = 5)
  - **Total verificado:** **`229` palabras escritas / `247` palabras habladas** (ambos dentro de `225–255`; ritmo ~135 palabras habladas/min).
- `[VERIFICADO]` **Idioma y tono:** Español de España culto, impersonal y documental; cero referencias personales.
- `[VERIFICADO]` **Etiqueta obligatoria `"Recreación artística"`:**
  - Escenas cartográficas reales (Escenas 1 y 7): especifican mapa cartográfico real con atribuciones obligatorias a OSM, Copernicus DEM/Open-Meteo e IGN.
  - Escenas ilustradas con IA (Escenas 2, 3, 4, 5 y 6): **las cinco (5/5)** incluyen de forma explícita la indicación de rótulo permanente en pantalla **`Recreación artística`**.
- `[VERIFICADO]` **Control anti-anacronismos en los *prompts* de imagen:**
  - Escena 2 (1352): exige explícitamente iglesia gótica temprana **sin** torre renacentista (`strictly WITHOUT any Renaissance tower`).
  - Escena 3 (junio de 1495): muestra la cabecera tardogótica recién levantada (h. 1491) y prohíbe la torre de 1527 (`no Renaissance bell tower`).
  - Escena 4 (septiembre de 1507): prohíbe la torre de 1527; representa a Cisneros con púrpura cardenalicia y hábito franciscano gris, plenamente coherente con el cabo de año del 25 de septiembre (dos días después de recibir el capelo en Mahamud el 23 de septiembre).
  - Escena 5 (h. 1530): muestra la torre plateresca en construcción con andamiaje de madera.
  - Escena 6 (1809–1811): muestra el Arco de la Costana con escudo picado y la torre ya completa con su linterna ochavada del siglo XVIII (reconstruida en 1759 por Ondategui).

---

### 3.6. Resultado completo de la comprobación automatizada de URLs (`docs/historia/`)

Se han extraído y probado **24 URLs únicas** presentes en `docs/historia/` (todas ubicadas en `historia-completa-santa-maria-del-campo.md`; `guion-documental-2min.md` no contiene URLs HTTP crudas):

| Resultado HTTP | Cantidad | Detalle |
| :--- | :---: | :--- |
| **`HTTP 200 OK`** (`[VERIFICADO]`) | **20** | Archive.org (×4), Biblioteca Digital JCYL, DDD UAB (Lampérez 1920), IFC/DPZ Zurita (×3), INE API Tabla 2862, INE Intercensal, JCYL Catálogo 3319, BOE (1931, 1949, 2008), EHU Becerro Galicano (×4), Ayuntamiento de Santa María del Campo. |
| **`HTTP 404 Not Found`** (`[CRÍTICO]`) | **1** | `https://dialnet.unirioja.es/servlet/articulo?codigo=2499105` → sustituir por `https://dialnet.unirioja.es/servlet/articulo?codigo=2689362` (verificada `HTTP 200`). |
| **Incidencia técnica / protocolo** (`[ADVERTENCIA]`) | **3** | `http://pares.mcu.es/Catastro/` (timeout HTTP; usar `https://`, que responde 403 a bots), `https://riubu.ubu.es/bitstream/...` (reto anti-bot 403/400; usar Handle `10259.4/1809`), `https://api.open-meteo.com/v1/elevation` (400 sin parámetros; 200 con coordenadas; enlazar docs). |

---

## 4. Lista de acciones exactas para desbloquear la aprobación de la Fase 1

1. **[OBLIGATORIO — CRÍTICO]** En `docs/historia/historia-completa-santa-maria-del-campo.md` (Sección 9.2, entrada de *Zalama Rodríguez, Miguel Ángel*), reemplazar `https://dialnet.unirioja.es/servlet/articulo?codigo=2499105` por **`https://dialnet.unirioja.es/servlet/articulo?codigo=2689362`** (y propagar el cambio a `docs/investigacion/03-patrimonio-personajes.md`).
2. **[RECOMENDADO — ADVERTENCIA]** En `docs/historia/historia-completa-santa-maria-del-campo.md`:
   - Actualizar `http://pares.mcu.es/Catastro/` a **`https://pares.mcu.es/Catastro/`** (Secciones 8 y 9.3).
   - En la entrada de *Valentín de la Cruz (1971)* (Sección 9.2), sustituir o complementar la URL directa del PDF por el enlace persistente **`https://hdl.handle.net/10259.4/1809`** (con nota de acceso interactivo por control anti-bot de RIUBU).
   - En Sección 9.3, enlazar la documentación de Open-Meteo (`https://open-meteo.com/en/docs/elevation-api`) junto a la mención del *endpoint* `api.open-meteo.com/v1/elevation`.

Una vez ejecutado el punto 1 (y opcionalmente el punto 2), ambos documentos quedarán listos para recibir el veredicto **`APROBADO`** de la Fase 1.

---

## 5. Adenda de cierre — Re-verificación de correcciones (23 de diciembre de 2026)

Se han re-verificado directamente en disco y mediante comprobación HTTP en vivo los cambios aplicados por el Historiador en `docs/historia/historia-completa-santa-maria-del-campo.md` y `docs/investigacion/03-patrimonio-personajes.md`:

| Incidencia original | Acción aplicada por el Historiador | Verificación independiente | Estado |
| :--- | :--- | :--- | :---: |
| **`[CRÍTICO-01]`** URL Dialnet 404 (`codigo=2499105`) | Sustituida por `https://dialnet.unirioja.es/servlet/articulo?codigo=2689362` en `historia-completa-santa-maria-del-campo.md` (Sección 9.2) y en `03-patrimonio-personajes.md` (Sección 6, ítem 6). | `HTTP 200 OK` confirmado en vivo; `0` apariciones restantes de `2499105`. | **`[RESUELTO / VERIFICADO]`** |
| **`[ADVERTENCIA-01]`** `http://pares.mcu.es/Catastro/` | Actualizado a `https://pares.mcu.es/Catastro/` en Secciones 8 y 9.3 de `historia-completa-santa-maria-del-campo.md`. | Sin *timeout*; responde `HTTP 403` a clientes automatizados (restricción ya declarada en el texto). | **`[RESUELTO / VERIFICADO]`** |
| **`[ADVERTENCIA-02]`** URL directa PDF RIUBU (Valentín de la Cruz, 1971) | Sustituida por enlace persistente `https://hdl.handle.net/10259.4/1809` con nota explícita `(RiUBU, acceso interactivo en navegador)`. | Handle válido; redirige a RIUBU bajo control anti-bot interactivo (`HTTP 400` a bots), adecuadamente advertido. | **`[RESUELTO / VERIFICADO]`** |
| **`[ADVERTENCIA-03]`** Enlace sin parámetros a API Open-Meteo | Clarificado como *endpoint* técnico y añadido enlace clicable a la documentación `https://open-meteo.com/en/docs/elevation-api`. | `HTTP 200 OK` confirmado en vivo sobre la documentación de Open-Meteo. | **`[RESUELTO / VERIFICADO]`** |

### Veredicto Final de Cierre

> **VEREDICTO FINAL FASE 1: `APROBADO`**
>
> - **`docs/historia/historia-completa-santa-maria-del-campo.md`**: **APROBADO** (0 fallos críticos, 0 enlaces 404, 100 % trazable y riguroso).
> - **`docs/historia/guion-documental-2min.md`**: **APROBADO** (0 fallos críticos, 110 s / 229 palabras escritas / 247 habladas, rótulo `"Recreación artística"` en las 5 escenas IA, sin anacronismos).
>
> La Fase 1 queda formalmente aprobada para pasar a las fases de producción web, cartográfica 3D y audiovisual.
