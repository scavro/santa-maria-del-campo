#!/usr/bin/env python3
"""Descarga y optimiza localmente los archivos verificados de Wikimedia Commons con metadatos de licencia."""

from __future__ import annotations

import json
import time
from io import BytesIO
from pathlib import Path
import requests
from PIL import Image

OUT_DIR = Path("public/assets/archivo")
OUT_DIR.mkdir(parents=True, exist_ok=True)

HEADERS = {
    "User-Agent": "SantaMariaDelCampoHistorialBot/1.0 (https://github.com/scavro/santa-maria-del-campo; educational heritage archive)"
}

ASSETS = [
    {
        "id": "vista-general",
        "filename": "vista-general.jpg",
        "title": "Vista general de Santa María del Campo (zona oeste)",
        "commonsPage": "https://commons.wikimedia.org/wiki/File:135_Santa_Mar%C3%ADa_del_Campo._Vista_general_de_la_localidad_(_zona_oeste_).JPG",
        "sourceUrl": "https://upload.wikimedia.org/wikipedia/commons/5/54/135_Santa_Mar%C3%ADa_del_Campo._Vista_general_de_la_localidad_%28_zona_oeste_%29.JPG",
        "author": "Elpata33",
        "license": "CC BY-SA 4.0",
        "isArtisticRecreation": False,
    },
    {
        "id": "planta-lamperez-1920",
        "filename": "planta-lamperez-1920.jpg",
        "title": "Planta de la Iglesia de Nuestra Señora de la Asunción (Vicente Lampérez, 1920)",
        "commonsPage": "https://commons.wikimedia.org/wiki/File:1920-06,_Bolet%C3%ADn_de_la_Sociedad_Espa%C3%B1ola_de_Excursiones,_Santa_Mar%C3%ADa_del_Campo,_planta_de_la_iglesia,_Vicente_Lamp%C3%A9rez.jpg",
        "sourceUrl": "https://upload.wikimedia.org/wikipedia/commons/0/05/1920-06%2C_Bolet%C3%ADn_de_la_Sociedad_Espa%C3%B1ola_de_Excursiones%2C_Santa_Mar%C3%ADa_del_Campo%2C_planta_de_la_iglesia%2C_Vicente_Lamp%C3%A9rez.jpg",
        "author": "Vicente Lampérez y Romea (1920)",
        "license": "Dominio público",
        "isArtisticRecreation": False,
    },
    {
        "id": "escudo-villa",
        "filename": "escudo-villa.svg",
        "title": "Escudo heráldico de Santa María del Campo (Burgos)",
        "commonsPage": "https://commons.wikimedia.org/wiki/File:Escudo_de_Santa_Mar%C3%ADa_del_Campo_(Burgos).svg",
        "sourceUrl": "https://upload.wikimedia.org/wikipedia/commons/f/f0/Escudo_de_Santa_Mar%C3%ADa_del_Campo_%28Burgos%29.svg",
        "author": "Erlenmeyer",
        "license": "CC BY-SA 4.0",
        "isArtisticRecreation": False,
    },
    {
        "id": "iglesia-asuncion-sur",
        "filename": "iglesia-asuncion-sur.jpg",
        "title": "Iglesia de Nuestra Señora de la Asunción, vista meridional",
        "commonsPage": "https://commons.wikimedia.org/wiki/File:NuestraSe%C3%B1oraDeLaAsunci%C3%B3nDesdeElBalc%C3%B3n-rectangular.jpg",
        "sourceUrl": "https://upload.wikimedia.org/wikipedia/commons/c/ce/NuestraSe%C3%B1oraDeLaAsunci%C3%B3nDesdeElBalc%C3%B3n-rectangular.jpg",
        "author": "Rowanwindwhistler",
        "license": "CC BY-SA 3.0",
        "isArtisticRecreation": False,
    },
    {
        "id": "torre-siloe",
        "filename": "torre-siloe.jpg",
        "title": "Torre renacentista-plateresca de Diego de Siloé y Juan de Salas",
        "commonsPage": "https://commons.wikimedia.org/wiki/File:TorreDeNuestraSe%C3%B1oraDelaAsunci%C3%B3n-2-rectangular.jpg",
        "sourceUrl": "https://upload.wikimedia.org/wikipedia/commons/2/22/TorreDeNuestraSe%C3%B1oraDelaAsunci%C3%B3n-2-rectangular.jpg",
        "author": "Rowanwindwhistler",
        "license": "CC BY-SA 3.0",
        "isArtisticRecreation": False,
    },
    {
        "id": "portada-occidental",
        "filename": "portada-occidental.jpg",
        "title": "Portada occidental renacentista bajo la torre de Siloé",
        "commonsPage": "https://commons.wikimedia.org/wiki/File:Santa_Maria_del_Campo_-_Iglesia_de_la_Asunci%C3%B3n_de_Nuestra_Se%C3%B1ora_08.jpg",
        "sourceUrl": "https://upload.wikimedia.org/wikipedia/commons/c/c7/Santa_Maria_del_Campo_-_Iglesia_de_la_Asunci%C3%B3n_de_Nuestra_Se%C3%B1ora_08.jpg",
        "author": "Zarateman",
        "license": "CC BY-SA 3.0 es",
        "isArtisticRecreation": False,
    },
    {
        "id": "portada-norte",
        "filename": "portada-norte.jpg",
        "title": "Portada norte tardogótica de la Iglesia de la Asunción",
        "commonsPage": "https://commons.wikimedia.org/wiki/File:105_Santa_Mar%C3%ADa_del_Campo._Portada_norte_de_la_iglesia.JPG",
        "sourceUrl": "https://upload.wikimedia.org/wikipedia/commons/e/ec/105_Santa_Mar%C3%ADa_del_Campo._Portada_norte_de_la_iglesia.JPG",
        "author": "Elpata33",
        "license": "CC BY-SA 4.0",
        "isArtisticRecreation": False,
    },
    {
        "id": "retablo-mayor",
        "filename": "retablo-mayor.jpg",
        "title": "Retablo mayor barroco (José Valdán y Joaquín de Villandiego, s. XVIII)",
        "commonsPage": "https://commons.wikimedia.org/wiki/File:Santa_Maria_del_Campo_-_Iglesia_de_la_Asunci%C3%B3n_de_Nuestra_Se%C3%B1ora_39.jpg",
        "sourceUrl": "https://upload.wikimedia.org/wikipedia/commons/f/f2/Santa_Maria_del_Campo_-_Iglesia_de_la_Asunci%C3%B3n_de_Nuestra_Se%C3%B1ora_39.jpg",
        "author": "Zarateman",
        "license": "CC0",
        "isArtisticRecreation": False,
    },
    {
        "id": "trascoro-berruguete",
        "filename": "trascoro-berruguete.jpg",
        "title": "Trascoro con las tablas atribuidas a Pedro Berruguete y obras de Juan Sánchez",
        "commonsPage": "https://commons.wikimedia.org/wiki/File:Santa_Maria_del_Campo_-_Iglesia_de_la_Asunci%C3%B3n_de_Nuestra_Se%C3%B1ora_23.jpg",
        "sourceUrl": "https://upload.wikimedia.org/wikipedia/commons/0/0b/Santa_Maria_del_Campo_-_Iglesia_de_la_Asunci%C3%B3n_de_Nuestra_Se%C3%B1ora_23.jpg",
        "author": "Zarateman",
        "license": "CC BY-SA 3.0 es",
        "isArtisticRecreation": False,
    },
    {
        "id": "pulpito-mudejar",
        "filename": "pulpito-mudejar.jpg",
        "title": "Púlpito gótico-mudéjar en yesería (siglo XVI)",
        "commonsPage": "https://commons.wikimedia.org/wiki/File:Santa_Maria_del_Campo_-_Iglesia_de_la_Asunci%C3%B3n_de_Nuestra_Se%C3%B1ora_13.jpg",
        "sourceUrl": "https://upload.wikimedia.org/wikipedia/commons/9/90/Santa_Maria_del_Campo_-_Iglesia_de_la_Asunci%C3%B3n_de_Nuestra_Se%C3%B1ora_13.jpg",
        "author": "Zarateman",
        "license": "CC BY-SA 3.0 es",
        "isArtisticRecreation": False,
    },
    {
        "id": "sepulcro-barahona",
        "filename": "sepulcro-barahona.jpg",
        "title": "Sepulcro renacentista de Francisco de Barahona y María de Herrera (h. 1513–1515)",
        "commonsPage": "https://commons.wikimedia.org/wiki/File:Santa_Mar%C3%ADa_del_Campo_Asunci%C3%B3n_de_Nuestra_Se%C3%B1ora_589.jpg",
        "sourceUrl": "https://upload.wikimedia.org/wikipedia/commons/0/00/Santa_Mar%C3%ADa_del_Campo_Asunci%C3%B3n_de_Nuestra_Se%C3%B1ora_589.jpg",
        "author": "GFreihalter",
        "license": "CC BY-SA 3.0",
        "isArtisticRecreation": False,
    },
    {
        "id": "claustro-gotico",
        "filename": "claustro-gotico.jpg",
        "title": "Claustro gótico de la Iglesia de la Asunción (siglo XV)",
        "commonsPage": "https://commons.wikimedia.org/wiki/File:Santa_Maria_del_Campo_-_Iglesia_de_la_Asunci%C3%B3n_de_Nuestra_Se%C3%B1ora_32_-_claustro.jpg",
        "sourceUrl": "https://upload.wikimedia.org/wikipedia/commons/8/85/Santa_Maria_del_Campo_-_Iglesia_de_la_Asunci%C3%B3n_de_Nuestra_Se%C3%B1ora_32_-_claustro.jpg",
        "author": "Zarateman",
        "license": "CC BY-SA 3.0 es",
        "isArtisticRecreation": False,
    },
    {
        "id": "arco-fuente",
        "filename": "arco-fuente.jpg",
        "title": "Arco de la Fuente de la muralla medieval",
        "commonsPage": "https://commons.wikimedia.org/wiki/File:106_Santa_Mar%C3%ADa_del_Campo._Arco_de_la_Fuente_de_la_muralla.JPG",
        "sourceUrl": "https://upload.wikimedia.org/wikipedia/commons/6/61/106_Santa_Mar%C3%ADa_del_Campo._Arco_de_la_Fuente_de_la_muralla.JPG",
        "author": "Elpata33",
        "license": "CC BY-SA 4.0",
        "isArtisticRecreation": False,
    },
    {
        "id": "arco-vega",
        "filename": "arco-vega.jpg",
        "title": "Arco de la Vega (o de Negrillos) de la cerca medieval",
        "commonsPage": "https://commons.wikimedia.org/wiki/File:Santa_Mar%C3%ADa_del_Campo_(24100263647).jpg",
        "sourceUrl": "https://upload.wikimedia.org/wikipedia/commons/7/75/Santa_Mar%C3%ADa_del_Campo_%2824100263647%29.jpg",
        "author": "santiago lopez-pastor",
        "license": "CC BY-SA 2.0",
        "isArtisticRecreation": False,
    },
    {
        "id": "casa-cordon",
        "filename": "casa-cordon.jpg",
        "title": "Casa del Cordón de Santa María del Campo (siglo XVI)",
        "commonsPage": "https://commons.wikimedia.org/wiki/File:Santa_Mar%C3%ADa_del_Campo_(38091296645).jpg",
        "sourceUrl": "https://upload.wikimedia.org/wikipedia/commons/9/98/Santa_Mar%C3%ADa_del_Campo_%2838091296645%29.jpg",
        "author": "santiago lopez-pastor",
        "license": "CC BY-SA 2.0",
        "isArtisticRecreation": False,
    },
    {
        "id": "casa-inquisidor",
        "filename": "casa-inquisidor.jpg",
        "title": "Casa del Inquisidor (calle San Pedro)",
        "commonsPage": "https://commons.wikimedia.org/wiki/File:062_Santa_Mar%C3%ADa_del_Campo._Casa_del_Inquisidor._%C3%81ngulo_noroeste.jpg",
        "sourceUrl": "https://upload.wikimedia.org/wikipedia/commons/5/5b/062_Santa_Mar%C3%ADa_del_Campo._Casa_del_Inquisidor._%C3%81ngulo_noroeste.jpg",
        "author": "Elpata1",
        "license": "CC BY-SA 4.0",
        "isArtisticRecreation": False,
    },
    {
        "id": "ayuntamiento-plaza-mayor",
        "filename": "ayuntamiento-plaza-mayor.jpg",
        "title": "Ayuntamiento de Santa María del Campo en la Plaza Mayor",
        "commonsPage": "https://commons.wikimedia.org/wiki/File:Santa_Mar%C3%ADa_del_Campo_-_Ayuntamiento.jpg",
        "sourceUrl": "https://upload.wikimedia.org/wikipedia/commons/d/d5/Santa_Mar%C3%ADa_del_Campo_-_Ayuntamiento.jpg",
        "author": "Zarateman",
        "license": "CC0",
        "isArtisticRecreation": False,
    },
    {
        "id": "ermita-escuderos",
        "filename": "ermita-escuderos.jpg",
        "title": "Ermita de Nuestra Señora de Escuderos (vista aérea)",
        "commonsPage": "https://commons.wikimedia.org/wiki/File:SantaMar%C3%ADaDelCampo_ErmitaEscuderos_A%C3%A9rea.jpg",
        "sourceUrl": "https://upload.wikimedia.org/wikipedia/commons/e/e7/SantaMar%C3%ADaDelCampo_ErmitaEscuderos_A%C3%A9rea.jpg",
        "author": "TurismoRuralArlanza",
        "license": "CC BY-SA 4.0",
        "isArtisticRecreation": False,
    },
]

manifest = []
session = requests.Session()
session.headers.update(HEADERS)

for item in ASSETS:
    target = OUT_DIR / item["filename"]
    print(f"Downloading {item['id']}...", flush=True)
    resp = None
    for attempt in range(3):
        try:
            resp = session.get(item["sourceUrl"], timeout=30)
            if resp.status_code == 200:
                break
            time.sleep(1.5 * (attempt + 1))
        except Exception as exc:
            print(f"  Retry {attempt+1} for {item['id']}: {exc}")
            time.sleep(2)
    if resp is None or resp.status_code != 200:
        print(f"  FAILED {item['id']} status={resp.status_code if resp else 'none'}")
        continue

    if item["filename"].endswith(".svg"):
        target.write_bytes(resp.content)
        w, h = 512, 894
    else:
        img = Image.open(BytesIO(resp.content))
        if img.mode not in ("RGB", "L"):
            img = img.convert("RGB")
        elif img.mode == "L":
            img = img.convert("RGB")
        max_dim = 1600
        if max(img.size) > max_dim:
            img.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
        img.save(target, format="JPEG", quality=84, optimize=True, progressive=True)
        w, h = img.size

    entry = {
        **item,
        "localPath": f"assets/archivo/{item['filename']}",
        "width": w,
        "height": h,
        "sizeKB": round(target.stat().st_size / 1024, 1),
    }
    manifest.append(entry)
    print(f"  OK {item['filename']} ({w}x{h}, {entry['sizeKB']} KB)")
    time.sleep(0.35)

(OUT_DIR / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"\nDone: {len(manifest)}/{len(ASSETS)} assets saved.")
