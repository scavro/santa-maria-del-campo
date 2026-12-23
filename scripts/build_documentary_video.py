#!/usr/bin/env python3
"""
Productor reproducible del documental histórico de Santa María del Campo (Burgos).

Genera:
  1. Locuciones neuronales es-ES (edge-tts, es-ES-AlvaroNeural, -5%) y medición exacta ffprobe.
  2. Mapas cartográficos reales 1920x1080 desde data/raw/osm-village.json:
       - public/assets/recreaciones/mapa-01-relieve-arlanza.jpg
       - public/assets/recreaciones/mapa-07-trazado-actual.jpg
  3. 5 láminas documentales museísticas 1920x1080 con rótulo obligatorio «Recreación artística»:
       - public/assets/recreaciones/escena-02-behetrias-1352.jpg
       - public/assets/recreaciones/escena-03-junta-1495.jpg
       - public/assets/recreaciones/escena-04-corte-1507.jpg
       - public/assets/recreaciones/escena-05-buena-moza-1527.jpg
       - public/assets/recreaciones/escena-06-resistencia-1608-1811.jpg
  4. Música documental real acústica («Medieval Dream» de Frank Schröter, CC BY 4.0, Wikimedia Commons) con ducking suave bajo voz.
  5. Subtítulos sincronizados exactos (.srt, .vtt y .ass quemado en banda inferior).
  6. Vídeo documental final 1280x720 30fps H.264 + AAC (<25 MB, <=120 s) sin temblores de marco y póster 1280x720:
       - public/video/santa-maria-del-campo-documental.mp4
       - public/video/santa-maria-del-campo-documental.srt
       - public/video/santa-maria-del-campo-documental.vtt
       - public/video/poster-documental.jpg
"""

from __future__ import annotations

import json
import math
import os
import re
import subprocess
import sys
import wave
from dataclasses import dataclass
from pathlib import Path
from typing import Any

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont, ImageOps


def float_zoom(arr: np.ndarray, scale: float | tuple[float, float], bicubic: bool = True) -> np.ndarray:
    h, w = arr.shape
    if isinstance(scale, tuple):
        nh, nw = int(round(h * scale[0])), int(round(w * scale[1]))
    else:
        nh, nw = int(round(h * scale)), int(round(w * scale))
    im = Image.fromarray(arr.astype(np.float32), mode="F")
    res = Image.Resampling.BICUBIC if bicubic else Image.Resampling.BILINEAR
    return np.asarray(im.resize((nw, nh), res), dtype=np.float32)


def float_blur(arr: np.ndarray, sigma: float) -> np.ndarray:
    # Separable 1D Gaussian convolution in pure NumPy
    radius = max(1, int(math.ceil(3.0 * sigma)))
    x = np.arange(-radius, radius + 1, dtype=np.float32)
    k = np.exp(-0.5 * (x / sigma) ** 2)
    k /= k.sum()
    tmp = np.pad(arr.astype(np.float32), ((0, 0), (radius, radius)), mode="edge")
    out = np.apply_along_axis(lambda m: np.convolve(m, k, mode="valid"), axis=1, arr=tmp)
    tmp2 = np.pad(out, ((radius, radius), (0, 0)), mode="edge")
    return np.apply_along_axis(lambda m: np.convolve(m, k, mode="valid"), axis=0, arr=tmp2)

# ---------------------------------------------------------------------------
# Rutas del proyecto
# ---------------------------------------------------------------------------
ROOT = Path(__file__).resolve().parent.parent
DATA_OSM = ROOT / "data" / "raw" / "osm-village.json"
MUSIC_ASSET = ROOT / "scripts" / "assets" / "medieval_dream.ogg"
ARCHIVO_DIR = ROOT / "public" / "assets" / "archivo"
RECREACIONES_DIR = ROOT / "public" / "assets" / "recreaciones"
VIDEO_DIR = ROOT / "public" / "video"
TMP_DIR = ROOT / "scripts" / "tmp"
AUDIO_DIR = TMP_DIR / "audio"
GEN_DIR = TMP_DIR / "gen"
PLATES_DIR = TMP_DIR / "plates"
OVERLAYS_DIR = TMP_DIR / "overlays"
CLIPS_DIR = TMP_DIR / "clips"

for d in (RECREACIONES_DIR, VIDEO_DIR, TMP_DIR, AUDIO_DIR, GEN_DIR, PLATES_DIR, OVERLAYS_DIR, CLIPS_DIR):
    d.mkdir(parents=True, exist_ok=True)

# ---------------------------------------------------------------------------
# Tipografías instaladas en el sistema
# ---------------------------------------------------------------------------
FONT_SERIF_REG = "/usr/share/fonts/opentype/urw-base35/P052-Roman.otf"
FONT_SERIF_BOLD = "/usr/share/fonts/opentype/urw-base35/P052-Bold.otf"
FONT_SERIF_ITAL = "/usr/share/fonts/opentype/urw-base35/P052-Italic.otf"
FONT_SANS_REG = "/usr/share/fonts/truetype/lato/Lato-Regular.ttf"
FONT_SANS_SEMI = "/usr/share/fonts/truetype/lato/Lato-Semibold.ttf"
FONT_SANS_BOLD = "/usr/share/fonts/truetype/lato/Lato-Bold.ttf"
FONT_SANS_ITAL = "/usr/share/fonts/truetype/lato/Lato-Italic.ttf"
FONT_MONO = "/usr/share/fonts/truetype/liberation2/LiberationMono-Regular.ttf"


def get_font(path: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(path, size)


# ---------------------------------------------------------------------------
# Definición de las 7 escenas (guion aprobado en docs/historia/guion-documental-2min.md)
# ---------------------------------------------------------------------------
@dataclass
class SceneSpec:
    index: int
    slug: str
    output_plate_name: str
    is_recreation: bool
    title: str
    era: str
    attribution: str
    voice_text: str
    lead_in: float
    tail_pad: float
    ken_burns: str  # zoom_in, pan_lr, zoom_out, push_left, gentle_in, pan_rl, pull_back


XFADE_DUR = 0.60

SCENES: list[SceneSpec] = [
    SceneSpec(
        index=1,
        slug="escena-01",
        output_plate_name="mapa-01-relieve-arlanza.jpg",
        is_recreation=False,
        title="Santa María del Campo (Burgos)",
        era="Alfoz de Muñó · Repoblación altomedieval (ss. IX–XI)",
        attribution="© OpenStreetMap contributors · Copernicus DEM GLO-90 · IGN",
        voice_text=(
            "En la llanura burgalesa del Arlanza, a ochocientos veintinueve metros, "
            "se alza Santa María del Campo. Sin fundador conocido ni carta puebla, "
            "nació de la repoblación altomedieval del alfoz de Muñó."
        ),
        lead_in=1.20,
        tail_pad=1.232,
        ken_burns="zoom_in",
    ),
    SceneSpec(
        index=2,
        slug="escena-02",
        output_plate_name="escena-02-behetrias-1352.jpg",
        is_recreation=True,
        title="Merindad de Candemuñó",
        era="Libro Becerro de las Behetrías · 1352",
        attribution="Datos fiscales: Libro Becerro de las Behetrías (1352, fol. 186)",
        voice_text=(
            "En 1352, el Libro Becerro de las Behetrías ya la sitúa a la cabeza fiscal "
            "de su entorno: behetría libre que tributaba quinientos dos maravedís al rey "
            "y cuarenta cargas de pan a su señor."
        ),
        lead_in=1.15,
        tail_pad=1.202,
        ken_burns="pan_lr",
    ),
    SceneSpec(
        index=3,
        slug="escena-03",
        output_plate_name="escena-03-junta-1495.jpg",
        is_recreation=True,
        title="Cabeza de las Behetrías",
        era="Privilegio de Juan II (1454) · Junta General (1495)",
        attribution="Foto inserta: Arco de la Vega · santiago lopez-pastor (CC BY-SA 2.0)",
        voice_text=(
            "Amparada por el privilegio de Juan II, ejerció como Cabeza de las Behetrías. "
            "Cercada por muralla, acogió en 1495 la Junta General de la Santa Hermandad "
            "bajo los Reyes Católicos."
        ),
        lead_in=1.15,
        tail_pad=1.182,
        ken_burns="zoom_out",
    ),
    SceneSpec(
        index=4,
        slug="escena-04",
        output_plate_name="escena-04-corte-1507.jpg",
        is_recreation=True,
        title="La Corte itinerante de Juana I",
        era="Septiembre–octubre de 1507 · Cabo de año (25 de septiembre)",
        attribution="Foto inserta: Portada norte · Elpata33 (CC BY-SA 4.0)",
        voice_text=(
            "En septiembre de 1507 fue Corte itinerante de Castilla. Aquí coincidieron "
            "Juana I con el féretro de Felipe el Hermoso, Fernando el Católico y Cisneros, "
            "celebrando el cabo de año real el veinticinco."
        ),
        lead_in=1.15,
        tail_pad=1.214,
        ken_burns="push_left",
    ),
    SceneSpec(
        index=5,
        slug="escena-05",
        output_plate_name="escena-05-buena-moza-1527.jpg",
        is_recreation=True,
        title="Iglesia de la Asunción, «La Buena Moza»",
        era="Siglos XIII–XVIII · Contrato de Diego de Siloé (1527)",
        attribution="Fotos: Rowanwindwhistler · Lampérez (1920, DP) · Zarateman",
        voice_text=(
            "Aquel esplendor engrandeció la Iglesia de la Asunción, «La Buena Moza». "
            "En 1527 Diego de Siloé trazó su torre, proseguida por Juan de Salas; "
            "dentro brillan tablas de Pedro Berruguete y tapices de Bruselas."
        ),
        lead_in=1.15,
        tail_pad=1.258,
        ken_burns="gentle_in",
    ),
    SceneSpec(
        index=6,
        slug="escena-06",
        output_plate_name="escena-06-resistencia-1608-1811.jpg",
        is_recreation=True,
        title="Resistencia y Guerra de la Independencia",
        era="Duque de Lerma (1608) · Cura Merino (1809–1811)",
        attribution="Foto inserta: Arco de la Fuente · Elpata33 (CC BY-SA 4.0)",
        voice_text=(
            "En 1608 los vecinos rechazaron el señorío del duque de Lerma y picaron sus escudos. "
            "Dos siglos después, el Cura Merino combatió en la villa y fechó aquí un parte "
            "contra tropas napoleónicas."
        ),
        lead_in=1.15,
        tail_pad=1.222,
        ken_burns="pan_rl",
    ),
    SceneSpec(
        index=7,
        slug="escena-07",
        output_plate_name="mapa-07-trazado-actual.jpg",
        is_recreation=False,
        title="Santa María del Campo hoy",
        era="489 hab. (INE, 2026) · D.O. Arlanza · BIC 1931 y 1949",
        attribution="© OpenStreetMap contributors · Copernicus DEM · INE (2026) · BOE (1931, 1949, 2008)",
        voice_text=(
            "Hoy, con cuatrocientos ochenta y nueve habitantes y viñedos de la "
            "Denominación de Origen Arlanza, Santa María del Campo guarda en sus tres arcos "
            "y su templo, monumento desde 1931, siglos de historia."
        ),
        lead_in=1.15,
        tail_pad=2.454,
        ken_burns="pull_back",
    ),
]


# ---------------------------------------------------------------------------
# Utilidades de proceso y dibujo
# ---------------------------------------------------------------------------
def run_cmd(cmd: list[str], desc: str = "") -> str:
    if desc:
        print(f"[RUN] {desc}")
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        print("STDOUT:", res.stdout[-1200:])
        print("STDERR:", res.stderr[-2000:])
        raise RuntimeError(f"Command failed ({res.returncode}): {' '.join(cmd)}")
    return res.stdout


def ffprobe_duration(path: Path) -> float:
    out = run_cmd([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", str(path),
    ])
    return float(out.strip())


def draw_rounded_rect(
    draw: ImageDraw.ImageDraw,
    xy: tuple[int, int, int, int],
    radius: int,
    fill: tuple[int, ...] | None = None,
    outline: tuple[int, ...] | None = None,
    width: int = 1,
) -> None:
    draw.rounded_rectangle(xy, radius=radius, fill=fill, outline=outline, width=width)


def wrap_text(draw: ImageDraw.ImageDraw, text: str, font: ImageFont.FreeTypeFont, max_w: int) -> list[str]:
    words = text.split()
    lines: list[str] = []
    cur = ""
    for w in words:
        test = f"{cur} {w}".strip()
        bbox = draw.textbbox((0, 0), test, font=font)
        if bbox[2] - bbox[0] <= max_w or not cur:
            cur = test
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def make_parchment_texture(w: int, h: int, dark: bool = False, seed: int = 42) -> Image.Image:
    rng = np.random.default_rng(seed)
    base_noise = rng.normal(0.0, 1.0, (max(4, h // 4), max(4, w // 4))).astype(np.float32)
    smooth = float_blur(base_noise, sigma=3.5)
    fine = rng.normal(0.0, 1.0, (max(4, h // 2), max(4, w // 2))).astype(np.float32)
    smooth_up = np.asarray(Image.fromarray(smooth, mode="F").resize((w, h), Image.Resampling.BILINEAR), dtype=np.float32)
    fine_up = np.asarray(Image.fromarray(fine, mode="F").resize((w, h), Image.Resampling.BILINEAR), dtype=np.float32)

    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    cx, cy = w * 0.5, h * 0.5
    rad = np.sqrt(((xx - cx) / (w * 0.62)) ** 2 + ((yy - cy) / (h * 0.62)) ** 2)
    vig = np.clip(1.0 - 0.32 * (rad ** 1.8), 0.55, 1.0)

    if dark:
        r = np.clip((31 + smooth_up * 7.5 + fine_up * 2.2) * vig, 12, 65)
        g = np.clip((26 + smooth_up * 6.5 + fine_up * 1.9) * vig, 10, 56)
        b = np.clip((21 + smooth_up * 5.0 + fine_up * 1.6) * vig, 8, 46)
    else:
        r = np.clip((241 + smooth_up * 7.0 + fine_up * 2.5) * vig, 185, 252)
        g = np.clip((232 + smooth_up * 6.5 + fine_up * 2.3) * vig, 175, 246)
        b = np.clip((214 + smooth_up * 6.0 + fine_up * 2.0) * vig, 155, 234)

    arr = np.stack([r, g, b], axis=-1).astype(np.uint8)
    return Image.fromarray(arr, mode="RGB")


def fit_cover(img: Image.Image, target_w: int, target_h: int, center: tuple[float, float] = (0.5, 0.5)) -> Image.Image:
    return ImageOps.fit(img.convert("RGB"), (target_w, target_h), method=Image.Resampling.LANCZOS, centering=center)


def warm_editorial_grade(img: Image.Image, sepia_amt: float = 0.14, contrast: float = 1.05) -> Image.Image:
    arr = np.asarray(img.convert("RGB"), dtype=np.float32)
    r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]
    sr = np.clip(0.393 * r + 0.769 * g + 0.189 * b, 0, 255)
    sg = np.clip(0.349 * r + 0.686 * g + 0.168 * b, 0, 255)
    sb = np.clip(0.272 * r + 0.534 * g + 0.131 * b, 0, 255)
    out = np.stack([
        r * (1 - sepia_amt) + sr * sepia_amt,
        g * (1 - sepia_amt) + sg * sepia_amt,
        b * (1 - sepia_amt) + sb * sepia_amt,
    ], axis=-1).astype(np.uint8)
    res = Image.fromarray(out, mode="RGB")
    res = ImageEnhance.Contrast(res).enhance(contrast)
    return res


def paste_framed(
    canvas: Image.Image,
    photo: Image.Image,
    box: tuple[int, int, int, int],
    border_color: tuple[int, int, int] = (196, 163, 102),
    mat_color: tuple[int, int, int] | None = (242, 234, 217),
    mat_px: int = 8,
    shadow: bool = True,
    center: tuple[float, float] = (0.5, 0.5),
    contain_bg: tuple[int, int, int] | None = None,
) -> None:
    x0, y0, x1, y1 = box
    w, h = x1 - x0, y1 - y0
    if shadow:
        sh = Image.new("RGBA", (w + 36, h + 36), (0, 0, 0, 0))
        sd = ImageDraw.Draw(sh)
        sd.rectangle((18, 20, w + 24, h + 26), fill=(0, 0, 0, 125))
        sh = sh.filter(ImageFilter.GaussianBlur(10))
        canvas.paste(sh, (x0 - 14, y0 - 12), sh)

    draw = ImageDraw.Draw(canvas)
    inner_w = w - 2 * mat_px if mat_color is not None else w
    inner_h = h - 2 * mat_px if mat_color is not None else h
    if contain_bg is not None:
        contained = ImageOps.contain(photo.convert("RGB"), (inner_w, inner_h), method=Image.Resampling.LANCZOS)
        inner = Image.new("RGB", (inner_w, inner_h), contain_bg)
        inner.paste(contained, ((inner_w - contained.width) // 2, (inner_h - contained.height) // 2))
    else:
        inner = fit_cover(photo, inner_w, inner_h, center=center)

    if mat_color is not None:
        draw.rectangle((x0, y0, x1, y1), fill=mat_color, outline=border_color, width=2)
        canvas.paste(inner, (x0 + mat_px, y0 + mat_px))
        draw.rectangle((x0 + mat_px, y0 + mat_px, x1 - mat_px, y1 - mat_px), outline=(92, 74, 52), width=1)
    else:
        canvas.paste(inner, (x0, y0))
        draw.rectangle((x0, y0, x1, y1), outline=border_color, width=2)


# ---------------------------------------------------------------------------
# 1. Generación de locuciones (edge-tts) + parseo de marcas de tiempo
# ---------------------------------------------------------------------------
def generate_tts_tracks() -> dict[int, dict[str, Any]]:
    timings: dict[int, dict[str, Any]] = {}
    for sc in SCENES:
        mp3 = AUDIO_DIR / f"scene_{sc.index:02d}.mp3"
        vtt = AUDIO_DIR / f"scene_{sc.index:02d}.vtt"
        if not mp3.exists() or not vtt.exists():
            run_cmd([
                "uvx", "--from", "edge-tts", "edge-tts",
                "--voice", "es-ES-AlvaroNeural",
                "--rate=-5%",
                "--text", sc.voice_text,
                "--write-media", str(mp3),
                "--write-subtitles", str(vtt),
            ], desc=f"TTS Escena {sc.index:02d}")
        dur = ffprobe_duration(mp3)
        timings[sc.index] = {
            "mp3": mp3,
            "vtt": vtt,
            "speech_dur": dur,
            "clip_dur": round(sc.lead_in + dur + sc.tail_pad, 3),
        }
    return timings


# ---------------------------------------------------------------------------
# 2. Mapas cartográficos reales 1920x1080 desde data/raw/osm-village.json
# ---------------------------------------------------------------------------
def load_osm() -> dict[str, Any]:
    with open(DATA_OSM, encoding="utf-8") as f:
        return json.load(f)


def draw_compass_rose(draw: ImageDraw.ImageDraw, cx: int, cy: int, r: int, fg: tuple[int, int, int], accent: tuple[int, int, int]) -> None:
    draw.ellipse((cx - r, cy - r, cx + r, cy + r), outline=fg, width=2)
    draw.ellipse((cx - r + 5, cy - r + 5, cx + r - 5, cy + r - 5), outline=fg, width=1)
    # North arrow
    draw.polygon([(cx, cy - r + 3), (cx - r // 4, cy), (cx, cy - r // 5)], fill=accent)
    draw.polygon([(cx, cy - r + 3), (cx + r // 4, cy), (cx, cy - r // 5)], fill=fg)
    # South arrow
    draw.polygon([(cx, cy + r - 3), (cx - r // 4, cy), (cx, cy + r // 5)], fill=fg)
    draw.polygon([(cx, cy + r - 3), (cx + r // 4, cy), (cx, cy + r // 5)], outline=fg)
    f_n = get_font(FONT_SANS_BOLD, max(13, r // 2))
    bb = draw.textbbox((0, 0), "N", font=f_n)
    draw.text((cx - (bb[2] - bb[0]) // 2, cy - r - (bb[3] - bb[1]) - 6), "N", fill=accent, font=f_n)


def draw_iberia_inset(canvas: Image.Image, box: tuple[int, int, int, int]) -> None:
    """Esquema cartográfico limpio de España peninsular, Castilla y León y Burgos."""
    x0, y0, x1, y1 = box
    w, h = x1 - x0, y1 - y0
    panel = Image.new("RGBA", (w, h), (26, 22, 18, 225))
    d = ImageDraw.Draw(panel)
    d.rounded_rectangle((0, 0, w - 1, h - 1), radius=12, fill=(24, 21, 18, 228), outline=(196, 163, 102, 220), width=2)

    # Coordenadas simplificadas pero precisas de la Península Ibérica (lon, lat)
    iberia = [
        (-9.30, 42.95), (-8.90, 43.35), (-7.05, 43.55), (-4.50, 43.45), (-1.78, 43.38),
        (0.70, 42.85), (3.25, 42.45), (3.10, 41.80), (1.15, 41.05), (0.55, 40.55),
        (-0.30, 39.45), (-0.05, 38.65), (-0.75, 37.60), (-2.10, 36.75), (-4.40, 36.70),
        (-5.60, 36.02), (-6.35, 36.60), (-7.40, 37.18), (-8.95, 37.02), (-8.80, 38.45),
        (-9.45, 38.75), (-8.85, 40.30), (-8.70, 41.85), (-9.30, 42.95),
    ]
    # Castilla y León aproximada (lon, lat)
    cyl = [
        (-6.95, 42.55), (-5.05, 43.18), (-3.05, 43.05), (-2.15, 42.20), (-1.80, 41.70),
        (-2.25, 41.10), (-3.45, 41.15), (-4.45, 40.25), (-5.80, 40.25), (-6.85, 40.35),
        (-6.50, 41.30), (-6.95, 42.05), (-6.95, 42.55),
    ]
    # Provincia de Burgos aproximada
    burgos = [
        (-4.15, 43.12), (-3.15, 43.12), (-2.90, 42.70), (-3.05, 41.95),
        (-3.55, 41.55), (-4.12, 41.75), (-4.28, 42.35), (-4.15, 43.12),
    ]

    lon_min, lon_max = -10.2, 4.0
    lat_min, lat_max = 35.4, 44.3
    pad_x, pad_top, pad_bot = 22, 42, 46
    mw = w - 2 * pad_x
    mh = h - pad_top - pad_bot

    def proj(lon: float, lat: float) -> tuple[float, float]:
        px = pad_x + (lon - lon_min) / (lon_max - lon_min) * mw
        py = pad_top + (lat_max - lat) / (lat_max - lat_min) * mh
        return (px, py)

    d.polygon([proj(lo, la) for lo, la in iberia], fill=(56, 50, 43, 255), outline=(145, 130, 108, 220))
    d.polygon([proj(lo, la) for lo, la in cyl], fill=(108, 88, 58, 255), outline=(198, 168, 112, 230))
    d.polygon([proj(lo, la) for lo, la in burgos], fill=(176, 98, 56, 255), outline=(238, 210, 152, 255))

    # Punto exacto Santa María del Campo
    sx, sy = proj(-3.9755, 42.1320)
    d.ellipse((sx - 10, sy - 10, sx + 10, sy + 10), fill=(214, 62, 48, 95))
    d.ellipse((sx - 5, sy - 5, sx + 5, sy + 5), fill=(242, 82, 58, 255), outline=(255, 245, 225, 255), width=2)

    f_hdr = get_font(FONT_SANS_BOLD, 16)
    f_sub = get_font(FONT_SANS_REG, 13)
    f_sm = get_font(FONT_SANS_SEMI, 13)
    d.text((16, 12), "LOCALIZACIÓN · BURGOS / ARLANZA", fill=(228, 200, 144, 255), font=f_hdr)
    d.text((sx + 12, sy - 10), "Santa María del Campo", fill=(255, 248, 234, 255), font=f_sm)
    d.text((16, h - 36), "42.1320° N · 3.9755° O  |  Altitud: 829 m (IGN)", fill=(222, 214, 198, 240), font=f_sub)

    canvas.paste(panel, (x0, y0), panel)


def render_map_01_relief(osm: dict[str, Any]) -> tuple[Image.Image, Image.Image]:
    """Escena 1: Mapa topográfico/hipsométrico real (Copernicus DEM + OSM + IGN)."""
    W, H = 1920, 1080
    elev = osm["elevation"]
    bbox = elev["bbox"]
    south, north = bbox["south"], bbox["north"]
    west, east = bbox["west"], bbox["east"]
    grid = np.array(elev["grid"], dtype=np.float32)  # row 0 = south, row -1 = north
    grid_ns = np.flipud(grid)  # row 0 = north

    # Relación métrica real en lat ~ 42.13°
    lat_c = 0.5 * (south + north)
    cos_lat = math.cos(math.radians(lat_c))
    # Ajustar ventana geográfica para cubrir exactamente 16:9 sin deformación
    span_lat = north - south
    span_lon = east - west
    # Expandir ligeramente en longitud en la proyección para llenar 1920x1080 preservando relación real
    # El DEM cubre ~1800x1800 m; lo centramos suavemente y extendemos los bordes con modo 'nearest'
    # o recortamos ligeramente norte-sur (manteniendo todo el pueblo y la vega 797-847 m)
    # Comprobemos extensión de edificios:
    lats_b = [b["centroid"][1] for b in osm["buildings"]]
    lons_b = [b["centroid"][0] for b in osm["buildings"]]
    print(f"[MAP1] DEM lat [{south:.5f}, {north:.5f}], lon [{west:.5f}, {east:.5f}]")
    print(f"[MAP1] Buildings lat [{min(lats_b):.5f}, {max(lats_b):.5f}], lon [{min(lons_b):.5f}, {max(lons_b):.5f}]")

    # Para mostrar todo el DEM (797-847 m) en 16:9 sin distorsión:
    # Mantener ancho completo del DEM en lon? No, el DEM es cuadrado (~1.80 km x 1.80 km).
    # Si usamos una ventana centrada en el pueblo con altura = 0.90 * span_lat y anchura = 16/9 * altura / cos_lat
    # la anchura supera ligeramente el DEM, así que usamos pad de bordes suave o usamos la banda vertical 72% del DEM!
    # Con 62% de span_lat (~1120 m N-S) y 100% de span_lon (~1800 m E-O), 1800 / 1120 = 1.61 (~16:10) -> casi exacto 16:9!
    # Verifiquemos: span_lon_m = (east - west) * 111320 * cos_lat = 0.021804 * 111320 * 0.7416 = 1800.1 m
    # Para 16:9 -> span_lat_m = 1800.1 * 9 / 16 = 1012.6 m -> dlat = 1012.6 / 111132 = 0.00911 deg
    # Buildings span_lat = ~42.126..42.136 (~0.010 deg). ¡Ajustemos con un ligero margen de relieve!
    # Mejor aún: renderizar el DEM cuadrado en alta resolución con un marco cartográfico elegante o rellenar los laterales con gradiente topográfico suavizado del propio DEM.
    # Hagamos full-bleed 16:9 cubriendo TODA la extensión de edificios (dlat = 0.0142 deg -> ~1580 m N-S) y dlon = dlat * (16/9) / cos_lat = 0.0340 deg (~2808 m E-O),
    # donde el DEM de 20x20 se interpola bicúbicamente en su área y se extrapola suavemente en las franjas laterales (con curva de nivel real solo dentro del dominio DEM).
    # Mejor todavía: si centramos el mapa topográfico real en un lienzo cartográfico 1920x1080 donde el mapa ocupa x: 470..1860 (1390 x 980 -> relación 1.42) y la izquierda tiene el panel de localización + perfil altimétrico...
    # ¡ESPERA! Full-bleed queda muchísimo más cinematográfico con Ken Burns! Y si usamos dlat = 0.0128 (~1420 m, cubre TODAS las casas 42.126..42.136 + vega + lomas!) y dlon = 0.02275 (casi exacto al DEM 0.02180!), ¡solo excede el DEM un 2% por lado!
    # Comprobemos: dlat = 0.0124 deg -> height_m = 1378 m. Width_m for 16:9 = 2450 m -> dlon = 0.0296 deg.
    # O con ligera compresión aceptable (1.12x) o extrapolación suave de borde: ¡en un 15% lateral el modo 'nearest' + gaussian_filter mantiene la textura topográfica perfecta sin cortes!
    view_lat_c = 42.1314
    view_lon_c = -3.97546
    # Ajustar exactamente al dominio real del DEM en longitud (cero bandas estiradas en bordes!)
    dlon = (east - west) * 0.995
    dlat = dlon * cos_lat * (H / W)
    v_south, v_north = view_lat_c - dlat / 2, view_lat_c + dlat / 2
    v_west, v_east = view_lon_c - dlon / 2, view_lon_c + dlon / 2

    def geo_to_px(lon: float, lat: float) -> tuple[float, float]:
        x = (lon - v_west) / (v_east - v_west) * W
        y = (v_north - lat) / (v_north - v_south) * H
        return (x, y)

    # Interpolar DEM en malla regular sobre la vista 1920x1080 (a 1/2 res 960x540 y luego upsample)
    gw, gh = W // 2, H // 2
    dem_hi = float_zoom(grid_ns, 24.0, bicubic=True)  # 480x480 suave
    dh, dw = dem_hi.shape
    xs = np.linspace(v_west, v_east, gw)
    ys = np.linspace(v_north, v_south, gh)
    xx, yy = np.meshgrid(xs, ys)
    ix = np.clip((xx - west) / (east - west) * (dw - 1), 0, dw - 1).astype(np.int32)
    iy = np.clip((north - yy) / (north - south) * (dh - 1), 0, dh - 1).astype(np.int32)
    elev_view = float_blur(dem_hi[iy, ix], sigma=1.8)

    # Hillshade analítico (sol NW 315°, altitud 40°)
    dy, dx = np.gradient(elev_view, (dlat * 111132 / gh), (dlon * 111320 * cos_lat / gw))
    slope = np.arctan(np.hypot(dx, dy) * 3.8)  # exageración vertical suave 3.8x para relieve claro
    aspect = np.arctan2(-dx, dy)
    az = math.radians(315)
    alt = math.radians(40)
    shade = np.sin(alt) * np.cos(slope) + np.cos(alt) * np.sin(slope) * np.cos(az - aspect)
    shade = np.clip(shade, 0.25, 1.15)

    # Paleta hipsométrica castellana (797 m vega -> 847 m lomas)
    t = np.clip((elev_view - 797.0) / 50.0, 0.0, 1.0)
    # Paradas de color: verde-oliva vega -> trigo/ocre -> piedra caliza -> siena cálido
    stops = np.array([0.0, 0.28, 0.56, 0.80, 1.0], dtype=np.float32)
    cols = np.array([
        [152, 163, 126],  # 797m vega del Arlanza
        [204, 194, 152],  # 811m transición
        [226, 206, 162],  # 825m promontorio calizo
        [214, 178, 134],  # 837m laderas altas
        [188, 146, 108],  # 847m lomas NW
    ], dtype=np.float32)

    rgb = np.zeros((gh, gw, 3), dtype=np.float32)
    for c in range(3):
        rgb[..., c] = np.interp(t, stops, cols[:, c])

    # Combinar con sombreado de relieve
    hill_factor = 0.68 + 0.44 * shade
    rgb = np.clip(rgb * hill_factor[..., None], 0, 255)

    # Curvas de nivel finas y uniformes (cruce por cero exacto de 1 píxel, sin manchas gruesas)
    in_dem = (xx >= west) & (xx <= east) & (yy >= south) & (yy <= north)
    for level in range(800, 850, 5):
        major = (level % 10 == 0)
        diff = elev_view - float(level)
        cross_h = np.zeros_like(in_dem)
        cross_v = np.zeros_like(in_dem)
        cross_h[:, :-1] = (diff[:, :-1] <= 0) != (diff[:, 1:] <= 0)
        cross_v[:-1, :] = (diff[:-1, :] <= 0) != (diff[1:, :] <= 0)
        mask = (cross_h | cross_v) & in_dem
        alpha = 0.62 if major else 0.30
        line_col = np.array([76, 54, 34], dtype=np.float32) if major else np.array([108, 84, 58], dtype=np.float32)
        rgb[mask] = rgb[mask] * (1 - alpha) + line_col * alpha

    # Sutil viñeta editorial para profundidad cinematográfica
    img_base = Image.fromarray(rgb.astype(np.uint8), mode="RGB").resize((W, H), Image.Resampling.LANCZOS)
    draw = ImageDraw.Draw(img_base, "RGBA")

    # Retícula cartográfica muy sutil
    for lon_g in np.arange(-3.990, -3.960, 0.005):
        gx, _ = geo_to_px(lon_g, view_lat_c)
        draw.line([(gx, 0), (gx, H)], fill=(75, 58, 42, 34), width=1)
    for lat_g in np.arange(42.125, 42.140, 0.003):
        _, gy = geo_to_px(view_lon_c, lat_g)
        draw.line([(0, gy), (W, gy)], fill=(75, 58, 42, 34), width=1)

    # Zonas verdes / bodegas
    for z in osm["zones"]:
        poly = z.get("polygon")
        if not poly:
            continue
        pts = [geo_to_px(p[0], p[1]) for p in poly]
        kind = z.get("kind", "")
        if kind == "winery_district":
            draw.polygon(pts, fill=(146, 86, 62, 55), outline=(122, 68, 48, 120))
        elif kind in ("forest", "park"):
            draw.polygon(pts, fill=(96, 126, 84, 70), outline=(72, 98, 62, 120))

    # Hidrografía real (arroyos y fuentes)
    for wt in osm["water"]:
        geom = wt.get("geometry")
        coords = wt.get("coords")
        if geom == "line" and coords:
            pts = [geo_to_px(p[0], p[1]) for p in coords]
            draw.line(pts, fill=(64, 114, 152, 180), width=3)
        elif geom == "polygon" and coords:
            pts = [geo_to_px(p[0], p[1]) for p in coords]
            draw.polygon(pts, fill=(76, 128, 166, 170), outline=(48, 92, 128, 210))

    # Red viaria real (517 calles y caminos)
    for st in osm["streets"]:
        coords = st.get("coords")
        if not coords or len(coords) < 2:
            continue
        pts = [geo_to_px(p[0], p[1]) for p in coords]
        hw = st.get("highway", "")
        if hw in ("primary", "secondary", "tertiary"):
            draw.line(pts, fill=(116, 86, 56, 200), width=5)
            draw.line(pts, fill=(246, 236, 214, 220), width=2)
        elif hw in ("residential", "unclassified", "living_street"):
            draw.line(pts, fill=(106, 84, 62, 145), width=2)
        else:
            draw.line(pts, fill=(124, 102, 78, 90), width=1)

    # Plazas históricas
    for sq in osm["squares"]:
        poly = sq.get("polygon")
        if poly:
            pts = [geo_to_px(p[0], p[1]) for p in poly]
            draw.polygon(pts, fill=(238, 218, 174, 175), outline=(146, 108, 66, 190))

    # 1.690 edificios reales OSM
    for b in osm["buildings"]:
        poly = b.get("polygon")
        if not poly:
            continue
        pts = [geo_to_px(p[0], p[1]) for p in poly]
        if b.get("id") == "rel/3126366":
            draw.polygon(pts, fill=(176, 54, 38, 245), outline=(58, 22, 16, 255))
        else:
            draw.polygon(pts, fill=(110, 82, 58, 205), outline=(72, 52, 36, 220))

    # Etiquetas de curvas de nivel destacadas (en zona segura, nunca bajo cartelas)
    f_cnt = get_font(FONT_SANS_BOLD, 15)
    for (lon_l, lat_l, txt) in [
        (-3.9698, 42.1282, "797–800 m · Vega suroriental"),
        (-3.9818, 42.1338, "840–847 m · Lomas noroccidentales"),
    ]:
        lx, ly = geo_to_px(lon_l, lat_l)
        bb = draw.textbbox((0, 0), txt, font=f_cnt)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        draw_rounded_rect(draw, (int(lx - tw / 2 - 10), int(ly - th / 2 - 6), int(lx + tw / 2 + 10), int(ly + th / 2 + 6)),
                          radius=6, fill=(32, 26, 21, 185), outline=(198, 168, 114, 190), width=1)
        draw.text((lx - tw / 2, ly - th / 2 - 1), txt, fill=(246, 236, 214, 255), font=f_cnt)

    # Pin principal en el casco histórico / Iglesia (827-829 m)
    cx, cy = geo_to_px(-3.975466, 42.131652)
    draw.ellipse((cx - 26, cy - 26, cx + 26, cy + 26), outline=(176, 54, 38, 200), width=3)
    draw.ellipse((cx - 14, cy - 14, cx + 14, cy + 14), fill=(176, 54, 38, 65), outline=(255, 246, 228, 235), width=2)
    draw.ellipse((cx - 5, cy - 5, cx + 5, cy + 5), fill=(176, 54, 38, 255))

    # Etiqueta del promontorio central
    f_pin_t = get_font(FONT_SERIF_BOLD, 24)
    f_pin_s = get_font(FONT_SANS_SEMI, 15)
    tag_x, tag_y = int(cx + 38), int(cy - 54)
    draw.line([(cx + 18, cy - 12), (tag_x, tag_y + 28)], fill=(44, 28, 18, 230), width=2)
    draw_rounded_rect(draw, (tag_x, tag_y, tag_x + 335, tag_y + 66), radius=8,
                      fill=(26, 22, 18, 225), outline=(212, 178, 112, 240), width=2)
    draw.text((tag_x + 14, tag_y + 8), "Santa María del Campo", fill=(252, 244, 226, 255), font=f_pin_t)
    draw.text((tag_x + 14, tag_y + 39), "Promontorio urbano · 827–829 m (IGN / DEM)", fill=(224, 198, 146, 255), font=f_pin_s)

    # Separar capa de mapa puro (para paneo/zoom subpíxel) de los recuadros flotantes estáticos (0 temblores)
    map_clean = img_base.copy()
    hud_widgets = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    hw_draw = ImageDraw.Draw(hud_widgets, "RGBA")

    # Recuadro de localización España / Castilla y León / Burgos (izquierda, 100 % estático en vídeo)
    draw_iberia_inset(hud_widgets, (92, 505, 452, 865))

    # Leyenda hipsométrica + escala métrica (derecha inferior, 100 % estática en vídeo)
    leg_x, leg_y, leg_w, leg_h = 1485, 585, 345, 280
    draw_rounded_rect(hw_draw, (leg_x, leg_y, leg_x + leg_w, leg_y + leg_h), radius=10,
                      fill=(24, 21, 18, 224), outline=(196, 163, 102, 220), width=2)
    f_lh = get_font(FONT_SANS_BOLD, 16)
    f_lb = get_font(FONT_SANS_REG, 14)
    hw_draw.text((leg_x + 18, leg_y + 14), "RELIEVE REAL · COPERNICUS DEM", fill=(228, 200, 144, 255), font=f_lh)
    # Barra de color hipsométrica
    bx0, by0, bw, bh = leg_x + 18, leg_y + 46, leg_w - 36, 20
    for i in range(bw):
        ft = i / (bw - 1)
        rc = int(np.interp(ft, stops, cols[:, 0]))
        gc = int(np.interp(ft, stops, cols[:, 1]))
        bc = int(np.interp(ft, stops, cols[:, 2]))
        hw_draw.line([(bx0 + i, by0), (bx0 + i, by0 + bh)], fill=(rc, gc, bc, 255))
    hw_draw.rectangle((bx0, by0, bx0 + bw, by0 + bh), outline=(218, 198, 162, 210), width=1)
    for lbl, frac in [("797 m", 0.0), ("815 m", 0.36), ("829 m", 0.64), ("847 m", 1.0)]:
        lx = bx0 + int(frac * bw)
        bb = hw_draw.textbbox((0, 0), lbl, font=f_lb)
        ox = min(max(lx - (bb[2] - bb[0]) // 2, bx0), bx0 + bw - (bb[2] - bb[0]))
        hw_draw.text((ox, by0 + bh + 6), lbl, fill=(235, 228, 214, 245), font=f_lb)

    hw_draw.text((leg_x + 18, leg_y + 104), "Desnivel real en radio urbano: 50 m", fill=(224, 216, 200, 240), font=f_lb)
    hw_draw.text((leg_x + 18, leg_y + 126), "Curvas de nivel: equidistancia 5 m / 10 m", fill=(224, 216, 200, 240), font=f_lb)
    hw_draw.text((leg_x + 18, leg_y + 148), "Huella edificada real: 1.690 inmuebles (OSM)", fill=(224, 216, 200, 240), font=f_lb)

    # Escala métrica exacta (200 m o 250 m, con amplio espacio libre junto a la rosa de los vientos)
    px_per_m = W / (dlon * 111320 * cos_lat)
    scale_m = 200 if int(round(250 * px_per_m)) > 215 else 250
    bar_px = int(round(scale_m * px_per_m))
    sx0, sy0 = leg_x + 18, leg_y + 206
    hw_draw.rectangle((sx0, sy0, sx0 + bar_px, sy0 + 8), fill=(242, 232, 210, 245), outline=(180, 150, 96, 255))
    hw_draw.rectangle((sx0, sy0, sx0 + bar_px // 2, sy0 + 8), fill=(196, 154, 88, 255))
    hw_draw.text((sx0, sy0 + 14), "0", fill=(235, 228, 214, 245), font=f_lb)
    hw_draw.text((sx0 + bar_px // 2 - 16, sy0 + 14), f"{scale_m // 2} m", fill=(235, 228, 214, 245), font=f_lb)
    hw_draw.text((sx0 + bar_px - 22, sy0 + 14), f"{scale_m} m", fill=(235, 228, 214, 245), font=f_lb)

    # Rosa de los vientos en la esquina derecha de la leyenda
    draw_compass_rose(hw_draw, leg_x + leg_w - 42, leg_y + 220, 22, (232, 220, 196), (218, 86, 62))

    # Guardar widgets estáticos escalados a 1280x720 RGBA para superposición pixel-locked
    hud_widgets.resize((1280, 720), Image.Resampling.LANCZOS).save(OVERLAYS_DIR / "map_hud_01.png", "PNG")

    # Versión standalone (con widgets + título cartográfico y atribución visible en archivo JPG)
    standalone = map_clean.copy()
    standalone.paste(hud_widgets, (0, 0), hud_widgets)
    sd = ImageDraw.Draw(standalone, "RGBA")
    draw_rounded_rect(sd, (42, 32, 680, 128), radius=10, fill=(24, 21, 18, 220), outline=(196, 163, 102, 220), width=2)
    sd.text((62, 46), "Santa María del Campo (Burgos)", fill=(252, 244, 226, 255), font=get_font(FONT_SERIF_BOLD, 34))
    sd.text((62, 90), "Mapa topográfico real · Comarca del Arlanza · Alfoz de Muñó", fill=(224, 198, 146, 255), font=get_font(FONT_SANS_SEMI, 18))

    attr = "© OpenStreetMap contributors · Copernicus DEM GLO-90 · IGN"
    f_at = get_font(FONT_SANS_SEMI, 17)
    abb = sd.textbbox((0, 0), attr, font=f_at)
    aw = abb[2] - abb[0]
    draw_rounded_rect(sd, (W - aw - 72, 36, W - 36, 78), radius=8, fill=(24, 21, 18, 215), outline=(196, 163, 102, 200), width=1)
    sd.text((W - aw - 54, 47), attr, fill=(240, 232, 216, 255), font=f_at)

    return standalone, map_clean


def render_map_07_urban_plan(osm: dict[str, Any]) -> tuple[Image.Image, Image.Image]:
    """Escena 7: Mapa vectorial arquitectónico real (1.690 edificios OSM + 5 hitos)."""
    W, H = 1920, 1080
    base = make_parchment_texture(W, H, dark=False, seed=77)

    # Enfoque en el casco histórico y los tres arcos + bodegas
    lat_c = 42.13135
    lon_c = -3.97525
    cos_lat = math.cos(math.radians(lat_c))
    dlat = 0.0086  # ~955 m N-S -> todo el núcleo histórico con gran nitidez!
    dlon = dlat * (W / H) / cos_lat  # ~0.0206 (~1700 m E-O)
    v_south, v_north = lat_c - dlat / 2, lat_c + dlat / 2
    v_west, v_east = lon_c - dlon / 2, lon_c + dlon / 2

    def geo_to_px(lon: float, lat: float) -> tuple[float, float]:
        x = (lon - v_west) / (v_east - v_west) * W
        y = (v_north - lat) / (v_north - v_south) * H
        return (x, y)

    # Superponer curvas de nivel suaves del DEM real sobre el pergamino
    elev = osm["elevation"]
    bbox = elev["bbox"]
    grid_ns = np.flipud(np.array(elev["grid"], dtype=np.float32))
    dem_hi = float_zoom(grid_ns, 24.0, bicubic=True)
    dh, dw = dem_hi.shape
    gw, gh = W // 2, H // 2
    xs = np.linspace(v_west, v_east, gw)
    ys = np.linspace(v_north, v_south, gh)
    xx, yy = np.meshgrid(xs, ys)
    ix = np.clip((xx - bbox["west"]) / (bbox["east"] - bbox["west"]) * (dw - 1), 0, dw - 1).astype(np.int32)
    iy = np.clip((bbox["north"] - yy) / (bbox["north"] - bbox["south"]) * (dh - 1), 0, dh - 1).astype(np.int32)
    ev = float_blur(dem_hi[iy, ix], sigma=2.0)

    arr = np.asarray(base.resize((gw, gh), Image.Resampling.BILINEAR), dtype=np.float32)
    # Tinte muy sutil por altitud
    t = np.clip((ev - 800.0) / 42.0, 0.0, 1.0)
    arr[..., 0] = np.clip(arr[..., 0] - (1 - t) * 10, 0, 255)
    arr[..., 2] = np.clip(arr[..., 2] - t * 8, 0, 255)
    for level in range(800, 848, 5):
        major = (level % 10 == 0)
        diff = ev - float(level)
        cross_h = np.zeros(ev.shape, dtype=bool)
        cross_v = np.zeros(ev.shape, dtype=bool)
        cross_h[:, :-1] = (diff[:, :-1] <= 0) != (diff[:, 1:] <= 0)
        cross_v[:-1, :] = (diff[:-1, :] <= 0) != (diff[1:, :] <= 0)
        mask = cross_h | cross_v
        alpha = 0.34 if major else 0.16
        c_ln = np.array([126, 102, 76], dtype=np.float32)
        arr[mask] = arr[mask] * (1 - alpha) + c_ln * alpha
    img = Image.fromarray(arr.astype(np.uint8), mode="RGB").resize((W, H), Image.Resampling.LANCZOS)
    draw = ImageDraw.Draw(img, "RGBA")

    # Retícula fina arquitectónica
    for x in range(0, W, 120):
        draw.line([(x, 0), (x, H)], fill=(142, 122, 96, 36), width=1)
    for y in range(0, H, 120):
        draw.line([(0, y), (W, y)], fill=(142, 122, 96, 36), width=1)

    # Zonas (bodegas tradicionales, parques, bosques)
    f_zone = get_font(FONT_SERIF_ITAL, 17)
    for z in osm["zones"]:
        poly = z.get("polygon")
        if not poly:
            continue
        pts = [geo_to_px(p[0], p[1]) for p in poly]
        kind = z.get("kind", "")
        if kind == "winery_district":
            draw.polygon(pts, fill=(166, 98, 72, 58), outline=(140, 74, 52, 145))
            c = z.get("centroid")
            if c and z.get("name"):
                zx, zy = geo_to_px(c[0], c[1])
                if 200 < zx < W - 260 and 180 < zy < 840:
                    draw.text((zx - 55, zy - 8), z["name"], fill=(118, 56, 38, 210), font=f_zone)
        elif kind in ("park", "forest"):
            draw.polygon(pts, fill=(118, 148, 102, 65), outline=(88, 118, 76, 130))

    # Hidrografía
    for wt in osm["water"]:
        coords = wt.get("coords")
        if wt.get("geometry") == "line" and coords:
            draw.line([geo_to_px(p[0], p[1]) for p in coords], fill=(78, 124, 156, 160), width=3)

    # Red viaria real
    for st in osm["streets"]:
        coords = st.get("coords")
        if not coords or len(coords) < 2:
            continue
        pts = [geo_to_px(p[0], p[1]) for p in coords]
        hw = st.get("highway", "")
        if hw in ("primary", "secondary", "tertiary"):
            draw.line(pts, fill=(138, 112, 82, 195), width=7)
            draw.line(pts, fill=(250, 244, 232, 235), width=4)
        elif hw in ("residential", "unclassified", "living_street", "pedestrian"):
            draw.line(pts, fill=(154, 132, 104, 180), width=4)
            draw.line(pts, fill=(248, 242, 228, 220), width=2)
        else:
            draw.line(pts, fill=(166, 146, 118, 120), width=2)

    # Plazas (destacando Plaza Mayor)
    for sq in osm["squares"]:
        poly = sq.get("polygon")
        if not poly:
            continue
        pts = [geo_to_px(p[0], p[1]) for p in poly]
        is_pm = (sq.get("id") == "way/499141521" or (sq.get("name") or "").lower() == "plaza mayor")
        if is_pm:
            draw.polygon(pts, fill=(224, 176, 86, 185), outline=(156, 98, 28, 245))
        else:
            draw.polygon(pts, fill=(230, 212, 176, 165), outline=(156, 132, 100, 170))

    # 1.690 edificios reales OSM
    for b in osm["buildings"]:
        poly = b.get("polygon")
        if not poly:
            continue
        pts = [geo_to_px(p[0], p[1]) for p in poly]
        bid = b.get("id", "")
        if bid == "rel/3126366":
            # Iglesia de la Asunción destacada en carmesí/oro
            draw.polygon(pts, fill=(166, 46, 36, 248), outline=(72, 20, 14, 255))
            for hole in b.get("holes", []):
                hpts = [geo_to_px(p[0], p[1]) for p in hole]
                draw.polygon(hpts, fill=(240, 232, 214, 255), outline=(92, 34, 24, 220))
        else:
            draw.polygon(pts, fill=(124, 102, 80, 215), outline=(78, 60, 44, 225))

    # Hitos geolocalizados destacados con cartelas limpias sin solapes
    lm_by_slug = {lm["slug"]: lm for lm in osm["landmarks"]}
    callouts = [
        ("iglesia-asuncion", "Iglesia de la Asunción", "827 m · BIC 1931 (RI-51-0000455)", (166, 46, 36), (255, 62)),
        ("plaza-mayor", "Plaza Mayor", "823 m · Casa Consistorial", (176, 118, 26), (-385, -185)),
        ("arco-fuente", "Arco de la Fuente", "815 m · Muralla BIC 1949", (38, 92, 128), (105, -110)),
        ("arco-costana", "Arco de la Costana", "819 m · Muralla BIC 1949", (38, 92, 128), (-340, 22)),
        ("arco-vega", "Arco de la Vega", "811 m · Muralla BIC 1949", (38, 92, 128), (140, 74)),
    ]

    f_ct = get_font(FONT_SERIF_BOLD, 20)
    f_cs = get_font(FONT_SANS_SEMI, 14)

    for slug, title, sub, col, (ox, oy) in callouts:
        lm = lm_by_slug.get(slug)
        if not lm:
            continue
        px, py = geo_to_px(lm["lon"], lm["lat"])
        # Pin luminoso
        draw.ellipse((px - 15, py - 15, px + 15, py + 15), fill=(*col, 70))
        draw.ellipse((px - 8, py - 8, px + 8, py + 8), fill=(*col, 255), outline=(255, 250, 240, 255), width=2)

        # Caja de etiqueta
        bb_t = draw.textbbox((0, 0), title, font=f_ct)
        bb_s = draw.textbbox((0, 0), sub, font=f_cs)
        bw = max(bb_t[2] - bb_t[0], bb_s[2] - bb_s[0]) + 28
        bh = 56
        bx = int(px + ox)
        by = int(py + oy)
        # Mantener dentro de la zona segura
        bx = max(70, min(W - bw - 70, bx))
        by = max(175, min(830, by))

        # Línea guía
        anchor_x = bx if bx > px else (bx + bw if bx + bw < px else px)
        anchor_y = by + bh // 2
        draw.line([(px, py), (anchor_x, anchor_y)], fill=(48, 36, 26, 220), width=2)
        draw_rounded_rect(draw, (bx, by, bx + bw, by + bh), radius=7,
                          fill=(28, 24, 20, 230), outline=(*col, 255), width=2)
        draw.rectangle((bx + 2, by + 6, bx + 7, by + bh - 6), fill=(*col, 255))
        draw.text((bx + 16, by + 6), title, fill=(252, 245, 232, 255), font=f_ct)
        draw.text((bx + 16, by + 32), sub, fill=(224, 208, 178, 245), font=f_cs)

    # Separar capa de mapa puro de la ficha flotante estática (0 temblores en bordes)
    map_clean = img.copy()
    hud_widgets = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    hw_draw = ImageDraw.Draw(hud_widgets, "RGBA")

    # Ficha estadística y patrimonial (inferior izquierda, 100 % estática en vídeo)
    fx0, fy0, fw, fh = 88, 624, 424, 244
    draw_rounded_rect(hw_draw, (fx0, fy0, fx0 + fw, fy0 + fh), radius=10,
                      fill=(26, 22, 18, 232), outline=(188, 152, 92, 235), width=2)
    hw_draw.text((fx0 + 20, fy0 + 16), "PATRIMONIO Y DATOS ACTUALES", fill=(228, 198, 138, 255), font=get_font(FONT_SANS_BOLD, 16))
    hw_draw.line([(fx0 + 20, fy0 + 42), (fx0 + fw - 20, fy0 + 42)], fill=(188, 152, 92, 160), width=1)
    rows = [
        ("Población oficial:", "489 habitantes (INE, 2026)"),
        ("Tejido cartografiado:", "1.690 edificios reales (OSM)"),
        ("Viticultura:", "D.O. Arlanza (BOE, 2008)"),
        ("Protección BIC:", "Iglesia (1931) · Muralla (1949)"),
    ]
    f_rk = get_font(FONT_SANS_SEMI, 15)
    f_rv = get_font(FONT_SANS_REG, 15)
    for idx_r, (k, v) in enumerate(rows):
        ry = fy0 + 54 + idx_r * 28
        hw_draw.text((fx0 + 20, ry), k, fill=(214, 192, 152, 245), font=f_rk)
        hw_draw.text((fx0 + 180, ry), v, fill=(248, 242, 230, 255), font=f_rv)

    # Escala métrica exacta (200 m) + rosa de vientos con amplio aire
    px_per_m = W / (dlon * 111320 * cos_lat)
    bar_200 = int(round(200 * px_per_m))
    sx0, sy0 = fx0 + 20, fy0 + 196
    hw_draw.rectangle((sx0, sy0, sx0 + bar_200, sy0 + 8), fill=(244, 236, 218, 245), outline=(188, 152, 92, 255))
    hw_draw.rectangle((sx0, sy0, sx0 + bar_200 // 2, sy0 + 8), fill=(188, 146, 82, 255))
    f_sc = get_font(FONT_SANS_REG, 13)
    hw_draw.text((sx0, sy0 + 13), "0", fill=(232, 224, 208, 240), font=f_sc)
    hw_draw.text((sx0 + bar_200 // 2 - 14, sy0 + 13), "100 m", fill=(232, 224, 208, 240), font=f_sc)
    hw_draw.text((sx0 + bar_200 - 20, sy0 + 13), "200 m", fill=(232, 224, 208, 240), font=f_sc)
    draw_compass_rose(hw_draw, fx0 + fw - 44, fy0 + 206, 18, (234, 222, 198), (196, 68, 52))

    hud_widgets.resize((1280, 720), Image.Resampling.LANCZOS).save(OVERLAYS_DIR / "map_hud_07.png", "PNG")

    # Versión standalone (con ficha + título y atribución)
    standalone = map_clean.copy()
    standalone.paste(hud_widgets, (0, 0), hud_widgets)
    sd = ImageDraw.Draw(standalone, "RGBA")
    draw_rounded_rect(sd, (42, 32, 665, 128), radius=10, fill=(26, 22, 18, 225), outline=(188, 152, 92, 230), width=2)
    sd.text((62, 46), "Santa María del Campo · Plano actual", fill=(252, 244, 226, 255), font=get_font(FONT_SERIF_BOLD, 33))
    sd.text((62, 90), "1.690 edificios reales (OSM) · Hitos BIC · D.O. Arlanza", fill=(224, 198, 146, 255), font=get_font(FONT_SANS_SEMI, 18))

    attr = "© OpenStreetMap contributors · Copernicus DEM · INE (2026) · BOE (1931, 1949, 2008)"
    f_at = get_font(FONT_SANS_SEMI, 16)
    abb = sd.textbbox((0, 0), attr, font=f_at)
    aw = abb[2] - abb[0]
    draw_rounded_rect(sd, (W - aw - 68, 36, W - 36, 76), radius=8, fill=(26, 22, 18, 220), outline=(188, 152, 92, 210), width=1)
    sd.text((W - aw - 52, 47), attr, fill=(242, 234, 218, 255), font=f_at)

    return standalone, map_clean


# ---------------------------------------------------------------------------
# 3. Cinco láminas documentales museísticas 1920x1080 (Escenas 2–6)
# ---------------------------------------------------------------------------
def stamp_standalone_recreation_header(img: Image.Image, sc: SceneSpec) -> Image.Image:
    """Estampa cartela editorial y rótulo obligatorio 'Recreación artística' en los JPG standalone."""
    out = img.copy()
    d = ImageDraw.Draw(out, "RGBA")
    W, _ = out.size

    # Cartela superior izquierda
    f_t = get_font(FONT_SERIF_BOLD, 30)
    f_e = get_font(FONT_SANS_SEMI, 17)
    tw = max(d.textbbox((0, 0), sc.title, font=f_t)[2], d.textbbox((0, 0), sc.era, font=f_e)[2])
    draw_rounded_rect(d, (44, 30, 44 + tw + 46, 118), radius=9,
                      fill=(22, 19, 16, 222), outline=(198, 164, 102, 220), width=2)
    d.rectangle((46, 40, 52, 108), fill=(210, 172, 102, 255))
    d.text((66, 40), sc.title, fill=(252, 244, 228, 255), font=f_t)
    d.text((66, 82), sc.era, fill=(224, 198, 146, 255), font=f_e)

    # Rótulo obligatorio «Recreación artística» en esquina superior derecha
    badge = "Recreación artística"
    f_b = get_font(FONT_SANS_BOLD, 20)
    bb = d.textbbox((0, 0), badge, font=f_b)
    bw = bb[2] - bb[0]
    draw_rounded_rect(d, (W - bw - 82, 34, W - 40, 78), radius=20,
                      fill=(128, 42, 28, 236), outline=(232, 196, 130, 245), width=2)
    d.ellipse((W - bw - 66, 51, W - bw - 56, 61), fill=(248, 218, 152, 255))
    d.text((W - bw - 48, 44), badge, fill=(255, 248, 236, 255), font=f_b)

    # Línea de crédito debajo del badge
    f_c = get_font(FONT_SANS_REG, 14)
    cb = d.textbbox((0, 0), sc.attribution, font=f_c)
    cw = cb[2] - cb[0]
    draw_rounded_rect(d, (W - cw - 66, 88, W - 40, 118), radius=6, fill=(22, 19, 16, 205))
    d.text((W - cw - 53, 95), sc.attribution, fill=(228, 220, 204, 245), font=f_c)
    return out


def draw_balance_icon(draw: ImageDraw.ImageDraw, cx: int, cy: int, scale: float = 1.0, col: tuple[int, int, int] = (104, 68, 36)) -> None:
    s = scale
    draw.line([(cx, cy - int(32 * s)), (cx, cy + int(28 * s))], fill=col, width=3)
    draw.line([(cx - int(22 * s), cy + int(28 * s)), (cx + int(22 * s), cy + int(28 * s))], fill=col, width=4)
    draw.line([(cx - int(46 * s), cy - int(18 * s)), (cx + int(46 * s), cy - int(18 * s))], fill=col, width=3)
    for side in (-1, 1):
        px = cx + side * int(42 * s)
        py = cy - int(18 * s)
        draw.line([(px, py), (px - int(14 * s), py + int(28 * s))], fill=col, width=2)
        draw.line([(px, py), (px + int(14 * s), py + int(28 * s))], fill=col, width=2)
        draw.arc((px - int(18 * s), py + int(18 * s), px + int(18 * s), py + int(36 * s)), 0, 180, fill=col, width=3)


def render_scene_02_behetrias(sc: SceneSpec) -> tuple[Image.Image, Image.Image]:
    """Escena 2 (1352): Libro Becerro de las Behetrías + composición pictórica sin torre de Siloé."""
    W, H = 1920, 1080
    canvas = make_parchment_texture(W, H, dark=True, seed=202)
    base_art = Image.open(GEN_DIR / "base_02.jpg")
    base_art = warm_editorial_grade(base_art, sepia_amt=0.10, contrast=1.05)

    # Lámina principal a izquierda/centro (1140x685)
    paste_framed(canvas, base_art, (78, 178, 1230, 868), border_color=(196, 162, 102), mat_color=(240, 231, 212), mat_px=9)

    # Panel manuscrito/diagrama fiscal real en pergamino a la derecha (x: 1265..1840, y: 178..868)
    px0, py0, px1, py1 = 1265, 178, 1842, 868
    parch = make_parchment_texture(px1 - px0, py1 - py0, dark=False, seed=1352)
    canvas.paste(parch, (px0, py0))
    d = ImageDraw.Draw(canvas, "RGBA")
    d.rectangle((px0, py0, px1, py1), outline=(196, 162, 102, 255), width=3)
    d.rectangle((px0 + 12, py0 + 12, px1 - 12, py1 - 12), outline=(146, 114, 72, 190), width=1)

    ink = (54, 38, 24, 255)
    crimson = (142, 42, 28, 255)
    ochre = (156, 108, 42, 255)
    muted = (96, 76, 56, 255)

    d.text((px0 + 32, py0 + 28), "LIBRO BECERRO DE LAS BEHETRÍAS", fill=crimson, font=get_font(FONT_SANS_BOLD, 18))
    d.text((px0 + 32, py0 + 56), "Santa María del Campo", fill=ink, font=get_font(FONT_SERIF_BOLD, 34))
    d.text((px0 + 32, py0 + 100), "Merindad de Candemuñó · Fol. 186 · Año 1352", fill=muted, font=get_font(FONT_SERIF_ITAL, 20))
    d.line([(px0 + 32, py0 + 136), (px1 - 32, py0 + 136)], fill=(156, 122, 76, 200), width=2)

    # Icono de balanza medieval
    draw_balance_icon(d, (px0 + px1) // 2, py0 + 196, scale=1.05, col=(120, 74, 34))

    # Diagrama fiscal verificado
    y_cur = py0 + 258
    d.text((px0 + 32, y_cur), "CARGA FISCAL VERIFICADA (1352)", fill=crimson, font=get_font(FONT_SANS_BOLD, 17))
    y_cur += 36

    # Bloque 1: Martiniega al rey
    draw_rounded_rect(d, (px0 + 32, y_cur, px1 - 32, y_cur + 94), radius=8,
                      fill=(232, 220, 196, 255), outline=(168, 134, 86, 220), width=1)
    d.text((px0 + 48, y_cur + 10), "502 maravedís", fill=crimson, font=get_font(FONT_SERIF_BOLD, 32))
    d.text((px0 + 48, y_cur + 50), "Martiniega anual al rey · Cabeza fiscal del entorno", fill=ink, font=get_font(FONT_SANS_SEMI, 16))
    # Barra proporcional
    d.rectangle((px0 + 48, y_cur + 76, px1 - 48, y_cur + 84), fill=(210, 194, 164, 255))
    d.rectangle((px0 + 48, y_cur + 76, px1 - 74, y_cur + 84), fill=crimson)
    y_cur += 112

    # Bloque 2: 40 cargas de pan al señor
    draw_rounded_rect(d, (px0 + 32, y_cur, px1 - 32, y_cur + 114), radius=8,
                      fill=(232, 220, 196, 255), outline=(168, 134, 86, 220), width=1)
    d.text((px0 + 48, y_cur + 10), "40 cargas de pan", fill=ochre, font=get_font(FONT_SERIF_BOLD, 32))
    d.text((px0 + 48, y_cur + 50), "Tributo colectivo al señor don Martín Gil", fill=ink, font=get_font(FONT_SANS_SEMI, 16))
    # Desglose 30 cebada / 10 trigo
    bx0, bx1 = px0 + 48, px1 - 48
    bw = bx1 - bx0
    split_x = bx0 + int(bw * 0.75)
    d.rectangle((bx0, y_cur + 76, split_x, y_cur + 92), fill=(176, 124, 48, 255))
    d.rectangle((split_x + 2, y_cur + 76, bx1, y_cur + 92), fill=(198, 162, 82, 255))
    d.text((bx0 + 6, y_cur + 94), "30 cargas de cebada (75%)", fill=muted, font=get_font(FONT_SANS_BOLD, 13))
    d.text((split_x - 40, y_cur + 94), "10 trigo (25%)", fill=muted, font=get_font(FONT_SANS_BOLD, 13))
    y_cur += 132

    # Bloque 3: Behetría libre
    draw_rounded_rect(d, (px0 + 32, y_cur, px1 - 32, y_cur + 74), radius=8,
                      fill=(232, 220, 196, 255), outline=(168, 134, 86, 220), width=1)
    d.text((px0 + 48, y_cur + 10), "Behetría libre · 14 titulares diviseros", fill=ink, font=get_font(FONT_SERIF_BOLD, 22))
    d.text((px0 + 48, y_cur + 42), "Fuente: ms. ARChV (1352) · ed. F. Hernández (1866)", fill=muted, font=get_font(FONT_SANS_REG, 15))

    # Nota cronológica al pie de la pintura (dentro de zona segura)
    d.text((92, 876), "Recreación del templo protogótico y cerca medieval anterior a la torre de 1527.",
           fill=(210, 198, 176, 210), font=get_font(FONT_SANS_ITAL, 16))

    video_plate = canvas.copy()
    standalone = stamp_standalone_recreation_header(canvas, sc)
    return standalone, video_plate


def render_scene_03_junta(sc: SceneSpec) -> tuple[Image.Image, Image.Image]:
    """Escena 3 (1454-1495): Composición documental + Arco de la Vega real (sin torre 1527) + Junta 1495."""
    W, H = 1920, 1080
    canvas = make_parchment_texture(W, H, dark=True, seed=303)
    base_art = warm_editorial_grade(Image.open(GEN_DIR / "base_03.jpg"), sepia_amt=0.08, contrast=1.05)

    # Pintura histórica principal a izquierda (sin torre de 1527)
    paste_framed(canvas, base_art, (78, 178, 1185, 868), border_color=(196, 162, 102), mat_color=(240, 231, 212), mat_px=9)

    # Foto real del Arco de la Vega: recorte limpio a la izquierda (61%) para excluir la torre de 1527 del fondo y la marca de agua
    arco_raw = Image.open(ARCHIVO_DIR / "arco-vega.jpg")
    aw, ah = arco_raw.size
    arco_crop = arco_raw.crop((int(aw * 0.04), int(ah * 0.08), int(aw * 0.62), int(ah * 0.96)))
    arco_graded = warm_editorial_grade(arco_crop, sepia_amt=0.14, contrast=1.06)
    paste_framed(canvas, arco_graded, (1222, 178, 1842, 594), border_color=(196, 162, 102), mat_color=(240, 231, 212), mat_px=8, center=(0.5, 0.72))

    d = ImageDraw.Draw(canvas, "RGBA")
    # Pie de foto real sobre banda oscura limpia
    draw_rounded_rect(d, (1232, 546, 1832, 584), radius=4, fill=(22, 18, 14, 215))
    d.text((1244, 555), "Arco de la Vega (muralla medieval) · santiago lopez-pastor · CC BY-SA 2.0",
           fill=(242, 232, 212, 255), font=get_font(FONT_SANS_SEMI, 15))

    # Pergamino heráldico/documental de 1454 y Junta de 1495 (inferior derecha)
    px0, py0, px1, py1 = 1222, 616, 1842, 868
    parch = make_parchment_texture(px1 - px0, py1 - py0, dark=False, seed=1495)
    canvas.paste(parch, (px0, py0))
    d = ImageDraw.Draw(canvas, "RGBA")
    d.rectangle((px0, py0, px1, py1), outline=(196, 162, 102, 255), width=2)
    d.rectangle((px0 + 9, py0 + 9, px1 - 9, py1 - 9), outline=(152, 118, 72, 180), width=1)

    # Sello real de lacre carmesí estilizado a la derecha del pergamino
    sx, sy = px1 - 74, py0 + 126
    d.ellipse((sx - 46, sy - 46, sx + 46, sy + 46), fill=(138, 34, 26, 255), outline=(92, 20, 16, 255), width=3)
    d.ellipse((sx - 35, sy - 35, sx + 35, sy + 35), outline=(218, 174, 104, 235), width=2)
    d.text((sx - 26, sy - 14), "1495", fill=(248, 228, 184, 255), font=get_font(FONT_SERIF_BOLD, 24))
    d.polygon([(sx - 14, sy + 42), (sx - 24, sy + 80), (sx - 6, sy + 70)], fill=(124, 30, 24, 235))
    d.polygon([(sx + 14, sy + 42), (sx + 24, sy + 80), (sx + 6, sy + 70)], fill=(124, 30, 24, 235))

    ink = (52, 36, 22, 255)
    crimson = (142, 42, 28, 255)
    d.text((px0 + 26, py0 + 22), "CABEZA DE LAS BEHETRÍAS DE CASTILLA", fill=crimson, font=get_font(FONT_SANS_BOLD, 16))
    d.text((px0 + 26, py0 + 50), "Privilegio de Juan II (22 de abril de 1454)", fill=ink, font=get_font(FONT_SERIF_BOLD, 22))
    d.text((px0 + 26, py0 + 82), "Amparo regio frente a la intromisión nobiliaria.", fill=(86, 68, 48, 255), font=get_font(FONT_SANS_REG, 16))
    d.line([(px0 + 26, py0 + 116), (px1 - 140, py0 + 116)], fill=(166, 134, 88, 180), width=1)
    d.text((px0 + 26, py0 + 130), "Junta General de la Santa Hermandad", fill=ink, font=get_font(FONT_SERIF_BOLD, 22))
    d.text((px0 + 26, py0 + 162), "Convocada el 24 de junio de 1495 bajo los", fill=(86, 68, 48, 255), font=get_font(FONT_SANS_REG, 16))
    d.text((px0 + 26, py0 + 186), "Reyes Católicos · Encabezamiento de alcabalas", fill=(86, 68, 48, 255), font=get_font(FONT_SANS_REG, 16))
    d.text((px0 + 26, py0 + 214), "y repartimiento militar del reino.", fill=(86, 68, 48, 255), font=get_font(FONT_SANS_REG, 16))

    video_plate = canvas.copy()
    standalone = stamp_standalone_recreation_header(canvas, sc)
    return standalone, video_plate


def render_scene_04_corte(sc: SceneSpec) -> tuple[Image.Image, Image.Image]:
    """Escena 4 (1507): Claroscuro de la Corte itinerante + Portada norte tardogótica real (anterior a 1507)."""
    W, H = 1920, 1080
    # Fondo nocturno/pizarra-cálido coherente con el crepúsculo de septiembre de 1507
    canvas = make_parchment_texture(W, H, dark=True, seed=1507)
    # Tinte azul-noche sutil en el fondo del lienzo
    arr = np.asarray(canvas, dtype=np.float32)
    arr[..., 0] = np.clip(arr[..., 0] * 0.85, 0, 255)
    arr[..., 1] = np.clip(arr[..., 1] * 0.90, 0, 255)
    arr[..., 2] = np.clip(arr[..., 2] * 1.15 + 6, 0, 255)
    canvas = Image.fromarray(arr.astype(np.uint8), mode="RGB")

    base_art = ImageEnhance.Contrast(Image.open(GEN_DIR / "base_04.jpg").convert("RGB")).enhance(1.06)
    paste_framed(canvas, base_art, (78, 178, 1265, 868), border_color=(196, 160, 98), mat_color=(36, 32, 30), mat_px=7)

    # Portada norte tardogótica real (anterior a 1507!)
    portada = Image.open(ARCHIVO_DIR / "portada-norte.jpg")
    pw, ph = portada.size
    portada_crop = portada.crop((int(pw * 0.04), int(ph * 0.05), int(pw * 0.96), int(ph * 0.88)))
    portada_graded = warm_editorial_grade(portada_crop, sepia_amt=0.12, contrast=1.08)
    # Oscurecer ligeramente para armonizar con el claroscuro crepuscular
    portada_graded = ImageEnhance.Brightness(portada_graded).enhance(0.88)
    paste_framed(canvas, portada_graded, (1302, 178, 1842, 704), border_color=(196, 160, 98), mat_color=(36, 32, 30), mat_px=7)

    d = ImageDraw.Draw(canvas, "RGBA")
    draw_rounded_rect(d, (1312, 658, 1832, 695), radius=4, fill=(16, 15, 18, 220))
    d.text((1324, 667), "Portada norte tardogótica (ant. a 1507) · Elpata33 (CC BY-SA 4.0)",
           fill=(238, 226, 204, 255), font=get_font(FONT_SANS_SEMI, 14))

    # Cartela histórica sobria en oro/charcoal (inferior derecha)
    cx0, cy0, cx1, cy1 = 1302, 724, 1842, 868
    draw_rounded_rect(d, (cx0, cy0, cx1, cy1), radius=8,
                      fill=(24, 22, 26, 238), outline=(196, 160, 98, 225), width=2)
    d.text((cx0 + 22, cy0 + 16), "CORTE ITINERANTE DE CASTILLA · 1507", fill=(228, 194, 128, 255), font=get_font(FONT_SANS_BOLD, 16))
    d.text((cx0 + 22, cy0 + 46), "Juana I · Fernando el Católico · Cisneros", fill=(252, 244, 228, 255), font=get_font(FONT_SERIF_BOLD, 24))
    d.text((cx0 + 22, cy0 + 82), "Cabo de año y honras por Felipe I: 25 de septiembre", fill=(224, 214, 196, 240), font=get_font(FONT_SANS_REG, 16))
    d.text((cx0 + 22, cy0 + 108), "Fuentes: Zurita (Lib. VIII) · P. Mártir de Anglería", fill=(184, 174, 156, 230), font=get_font(FONT_SANS_ITAL, 14))

    video_plate = canvas.copy()
    standalone = stamp_standalone_recreation_header(canvas, sc)
    return standalone, video_plate


def render_scene_05_buena_moza(sc: SceneSpec) -> tuple[Image.Image, Image.Image]:
    """Escena 5 (1527): Lámina de estudio arquitectónico de museo (Torre Siloé + Planta Lampérez + Trascoro)."""
    W, H = 1920, 1080
    canvas = make_parchment_texture(W, H, dark=False, seed=1527)
    d = ImageDraw.Draw(canvas, "RGBA")

    # Retícula fina de estudio arquitectónico renacentista
    for x in range(60, W - 40, 80):
        d.line([(x, 155), (x, 895)], fill=(166, 142, 108, 45), width=1)
    for y in range(160, 900, 80):
        d.line([(60, y), (W - 60, y)], fill=(166, 142, 108, 45), width=1)
    # Marco exterior de lámina de museo
    d.rectangle((56, 158, W - 56, 892), outline=(146, 114, 72, 190), width=2)
    d.rectangle((64, 166, W - 64, 884), outline=(176, 144, 98, 120), width=1)

    # Panel 1 (izquierda): Torre de Diego de Siloé (completa hasta la linterna!)
    torre = warm_editorial_grade(Image.open(ARCHIVO_DIR / "torre-siloe.jpg"), sepia_amt=0.08, contrast=1.06)
    paste_framed(canvas, torre, (92, 192, 578, 796), border_color=(148, 114, 68), mat_color=(248, 242, 228), mat_px=9, center=(0.5, 0.30))

    # Panel 2 (centro): Planta histórica de Vicente Lampérez (1920, Dominio público, íntegra sin recortes!)
    planta = Image.open(ARCHIVO_DIR / "planta-lamperez-1920.jpg").convert("RGB")
    planta = ImageEnhance.Contrast(planta).enhance(1.12)
    paste_framed(canvas, planta, (614, 192, 1270, 796), border_color=(148, 114, 68), mat_color=(248, 242, 228), mat_px=9, contain_bg=(222, 214, 188))

    # Panel 3 (derecha): Trascoro con tablas de Pedro Berruguete
    trascoro = warm_editorial_grade(Image.open(ARCHIVO_DIR / "trascoro-berruguete.jpg"), sepia_amt=0.05, contrast=1.07)
    paste_framed(canvas, trascoro, (1306, 192, 1828, 796), border_color=(148, 114, 68), mat_color=(248, 242, 228), mat_px=9)

    d = ImageDraw.Draw(canvas, "RGBA")
    ink = (48, 34, 22, 255)
    sub = (104, 82, 58, 255)
    f_ct = get_font(FONT_SERIF_BOLD, 21)
    f_cs = get_font(FONT_SANS_SEMI, 14)

    captions = [
        (92, 578, "Torre plateresca · Diego de Siloé (1527)", "Proseguida por Juan de Salas · Rowanwindwhistler (CC BY-SA 3.0)"),
        (614, 1270, "Planta arquitectónica · Vicente Lampérez (1920)", "Boletín de la Sociedad Española de Excursiones · Dominio público"),
        (1306, 1828, "Trascoro · Tablas de Pedro Berruguete", "El Bautismo y La Degollación (h. 1483–1485) · Zarateman (CC BY-SA 3.0 es)"),
    ]
    for x0, x1, t1, t2 in captions:
        cx = (x0 + x1) // 2
        b1 = d.textbbox((0, 0), t1, font=f_ct)
        b2 = d.textbbox((0, 0), t2, font=f_cs)
        d.text((cx - (b1[2] - b1[0]) // 2, 810), t1, fill=ink, font=f_ct)
        d.text((cx - (b2[2] - b2[0]) // 2, 840), t2, fill=sub, font=f_cs)

    video_plate = canvas.copy()
    standalone = stamp_standalone_recreation_header(canvas, sc)
    return standalone, video_plate


def render_scene_06_resistencia(sc: SceneSpec) -> tuple[Image.Image, Image.Image]:
    """Escena 6 (1608 / 1809–1811): Resistencia + Arco de la Fuente real (sin coche) + Gazeta 1811."""
    W, H = 1920, 1080
    canvas = make_parchment_texture(W, H, dark=True, seed=1811)

    base_art = warm_editorial_grade(Image.open(GEN_DIR / "base_06.jpg"), sepia_amt=0.06, contrast=1.06)
    paste_framed(canvas, base_art, (78, 178, 1185, 868), border_color=(196, 162, 102), mat_color=(236, 228, 210), mat_px=9)

    # Foto real Arco de la Fuente: recorte limpio a la puerta medieval de sillería (excluyendo coche moderno a la derecha!)
    af_raw = Image.open(ARCHIVO_DIR / "arco-fuente.jpg")
    aw, ah = af_raw.size
    af_crop = af_raw.crop((int(aw * 0.28), int(ah * 0.22), int(aw * 0.66), int(ah * 0.88)))
    af_graded = warm_editorial_grade(af_crop, sepia_amt=0.16, contrast=1.08)
    paste_framed(canvas, af_graded, (1222, 178, 1842, 566), border_color=(196, 162, 102), mat_color=(236, 228, 210), mat_px=8, center=(0.5, 0.78))

    d = ImageDraw.Draw(canvas, "RGBA")
    draw_rounded_rect(d, (1232, 520, 1832, 557), radius=4, fill=(22, 18, 14, 218))
    d.text((1246, 529), "Arco de la Fuente (muralla medieval) · Elpata33 · CC BY-SA 4.0",
           fill=(242, 232, 212, 255), font=get_font(FONT_SANS_SEMI, 15))

    # Cartela facsímil de prensa histórica (Gazeta de la Regencia, 1811 + rechazo 1608)
    gx0, gy0, gx1, gy1 = 1222, 588, 1842, 868
    paper = make_parchment_texture(gx1 - gx0, gy1 - gy0, dark=False, seed=1811)
    canvas.paste(paper, (gx0, gy0))
    d = ImageDraw.Draw(canvas, "RGBA")
    d.rectangle((gx0, gy0, gx1, gy1), outline=(196, 162, 102, 255), width=2)
    d.rectangle((gx0 + 10, gy0 + 10, gx1 - 10, gy1 - 10), outline=(82, 66, 48, 200), width=1)
    d.rectangle((gx0 + 14, gy0 + 14, gx1 - 14, gy1 - 14), outline=(82, 66, 48, 120), width=1)

    ink = (42, 30, 20, 255)
    crimson = (138, 38, 26, 255)
    # Cabecera estilo gaceta de 1811
    hdr = "GAZETA DE LA REGENCIA DE ESPAÑA E INDIAS"
    f_gh = get_font(FONT_SERIF_BOLD, 20)
    bb = d.textbbox((0, 0), hdr, font=f_gh)
    d.text(((gx0 + gx1 - (bb[2] - bb[0])) // 2, gy0 + 24), hdr, fill=ink, font=f_gh)
    sub_g = "N.º 155 · 28 de noviembre de 1811 · Archivo Histórico"
    f_gs = get_font(FONT_SANS_SEMI, 14)
    bb2 = d.textbbox((0, 0), sub_g, font=f_gs)
    d.text(((gx0 + gx1 - (bb2[2] - bb2[0])) // 2, gy0 + 52), sub_g, fill=crimson, font=f_gs)
    d.line([(gx0 + 28, gy0 + 76), (gx1 - 28, gy0 + 76)], fill=(68, 52, 36, 220), width=2)
    d.line([(gx0 + 28, gy0 + 80), (gx1 - 28, gy0 + 80)], fill=(68, 52, 36, 140), width=1)

    d.text((gx0 + 30, gy0 + 94), "«Santa María del Campo, 25 de septiembre de 1811»", fill=ink, font=get_font(FONT_SERIF_ITAL, 21))
    d.text((gx0 + 30, gy0 + 126), "Parte militar del coronel Jerónimo Merino (el Cura Merino)", fill=(74, 56, 38, 255), font=get_font(FONT_SANS_REG, 16))
    d.text((gx0 + 30, gy0 + 149), "tras el combate en la villa del 10 de octubre de 1809.", fill=(74, 56, 38, 255), font=get_font(FONT_SANS_REG, 16))

    d.line([(gx0 + 30, gy0 + 184), (gx1 - 30, gy0 + 184)], fill=(154, 126, 88, 170), width=1)
    d.text((gx0 + 30, gy0 + 196), "1608 · RESISTENCIA AL DUQUE DE LERMA", fill=crimson, font=get_font(FONT_SANS_BOLD, 15))
    d.text((gx0 + 30, gy0 + 220), "Rechazo vecinal a la venta señorial y picado de sus armas", fill=ink, font=get_font(FONT_SANS_SEMI, 16))
    d.text((gx0 + 30, gy0 + 243), "en los arcos de la muralla (legajos del AGS).", fill=(84, 66, 46, 255), font=get_font(FONT_SANS_REG, 15))

    video_plate = canvas.copy()
    standalone = stamp_standalone_recreation_header(canvas, sc)
    return standalone, video_plate


# ---------------------------------------------------------------------------
# 4. Overlays fijos por escena (1280x720 RGBA) para el vídeo (sin deriva Ken Burns)
# ---------------------------------------------------------------------------
def render_video_overlay(sc: SceneSpec, out_path: Path) -> None:
    W, H = 1280, 720
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov, "RGBA")

    # Degradado superior muy sutil para garantizar contraste perfecto de cartela y badge
    for y in range(0, 108):
        alpha = int(148 * (1.0 - y / 108.0) ** 1.4)
        d.line([(0, y), (W, y)], fill=(14, 12, 10, alpha))

    # Degradado inferior sutil para subtítulos quemados
    for y in range(H - 125, H):
        frac = (y - (H - 125)) / 125.0
        alpha = int(175 * (frac ** 1.3))
        d.line([(0, y), (W, y)], fill=(12, 10, 8, alpha))

    # Cartela editorial superior izquierda
    f_t = get_font(FONT_SERIF_BOLD, 22)
    f_e = get_font(FONT_SANS_SEMI, 13)
    tw = max(d.textbbox((0, 0), sc.title, font=f_t)[2], d.textbbox((0, 0), sc.era, font=f_e)[2])
    box_r = min(28 + tw + 36, 760)
    draw_rounded_rect(d, (28, 20, box_r, 82), radius=7,
                      fill=(20, 17, 14, 212), outline=(198, 164, 102, 210), width=1)
    d.rectangle((30, 28, 35, 74), fill=(214, 176, 104, 255))
    d.text((44, 27), sc.title, fill=(252, 245, 232, 255), font=f_t)
    d.text((44, 57), sc.era, fill=(226, 200, 148, 255), font=f_e)

    # Esquina superior derecha: «Recreación artística» (Escenas 2–6) o atribución cartográfica (Escenas 1 y 7)
    if sc.is_recreation:
        badge = "Recreación artística"
        f_b = get_font(FONT_SANS_BOLD, 15)
        bb = d.textbbox((0, 0), badge, font=f_b)
        bw = bb[2] - bb[0]
        draw_rounded_rect(d, (W - bw - 62, 22, W - 26, 54), radius=16,
                          fill=(132, 42, 28, 236), outline=(234, 198, 132, 245), width=2)
        d.ellipse((W - bw - 50, 34, W - bw - 42, 42), fill=(250, 222, 158, 255))
        d.text((W - bw - 36, 29), badge, fill=(255, 248, 238, 255), font=f_b)

        # Atribución secundaria discreta debajo
        f_c = get_font(FONT_SANS_REG, 11)
        cb = d.textbbox((0, 0), sc.attribution, font=f_c)
        cw = cb[2] - cb[0]
        draw_rounded_rect(d, (W - cw - 44, 60, W - 26, 82), radius=5, fill=(18, 15, 12, 195))
        d.text((W - cw - 35, 65), sc.attribution, fill=(228, 220, 206, 245), font=f_c)
    else:
        # Mapa cartográfico real (sin etiqueta de recreación artística)
        f_tag = get_font(FONT_SANS_BOLD, 12)
        tag = "CARTOGRAFÍA REAL"
        tb = d.textbbox((0, 0), tag, font=f_tag)
        tw2 = tb[2] - tb[0]
        draw_rounded_rect(d, (W - tw2 - 44, 22, W - 26, 46), radius=12,
                          fill=(32, 66, 86, 228), outline=(182, 204, 214, 220), width=1)
        d.text((W - tw2 - 35, 27), tag, fill=(242, 248, 252, 255), font=f_tag)

        f_c = get_font(FONT_SANS_SEMI, 12)
        cb = d.textbbox((0, 0), sc.attribution, font=f_c)
        cw = cb[2] - cb[0]
        draw_rounded_rect(d, (W - cw - 46, 52, W - 26, 76), radius=6,
                          fill=(20, 17, 14, 218), outline=(196, 164, 104, 190), width=1)
        d.text((W - cw - 36, 57), sc.attribution, fill=(242, 234, 218, 255), font=f_c)

    ov.save(out_path, "PNG")


# ---------------------------------------------------------------------------
# 5. Póster oficial 1280x720
# ---------------------------------------------------------------------------
def render_poster() -> None:
    W, H = 1280, 720
    bg = Image.open(ARCHIVO_DIR / "iglesia-asuncion-sur.jpg")
    bg = fit_cover(bg, W, H, center=(0.5, 0.42))
    bg = warm_editorial_grade(bg, sepia_amt=0.10, contrast=1.08)
    d = ImageDraw.Draw(bg, "RGBA")

    # Degradado cinematográfico inferior y lateral izquierdo
    for y in range(int(H * 0.35), H):
        frac = max(0.0, (y - H * 0.35) / (H * 0.65))
        d.line([(0, y), (W, y)], fill=(16, 13, 10, int(228 * (frac ** 1.45))))
    for x in range(0, int(W * 0.48)):
        frac = max(0.0, 1.0 - x / (W * 0.48))
        d.line([(x, 0), (x, H)], fill=(16, 13, 10, int(110 * (frac ** 1.6))))

    # Marco interior sutil dorado
    d.rectangle((26, 26, W - 26, H - 26), outline=(214, 178, 112, 165), width=2)

    # Etiqueta superior
    draw_rounded_rect(d, (58, 56, 360, 92), radius=18, fill=(22, 18, 14, 205), outline=(214, 178, 112, 220), width=1)
    d.text((76, 65), "DOCUMENTAL HISTÓRICO · 01:50", fill=(238, 206, 142, 255), font=get_font(FONT_SANS_BOLD, 16))

    # Título principal
    d.text((58, 488), "SANTA MARÍA DEL CAMPO", fill=(255, 248, 236, 255), font=get_font(FONT_SERIF_BOLD, 58))
    d.line([(58, 562), (480, 562)], fill=(214, 178, 112, 240), width=3)
    d.text((58, 578), "Memoria viva de Castilla · Del alfoz de Muñó a «La Buena Moza»",
           fill=(236, 220, 188, 250), font=get_font(FONT_SERIF_ITAL, 28))
    d.text((58, 628), "Comarca del Arlanza (Burgos) · Behetrías (1352) · Corte de Juana I (1507) · Torre de Siloé (1527)",
           fill=(214, 204, 186, 235), font=get_font(FONT_SANS_REG, 17))

    # Crédito discreto de la fotografía real
    cred = "Iglesia de Ntra. Sra. de la Asunción · Foto: Rowanwindwhistler (CC BY-SA 3.0)"
    f_cr = get_font(FONT_SANS_REG, 13)
    cb = d.textbbox((0, 0), cred, font=f_cr)
    d.text((W - (cb[2] - cb[0]) - 44, H - 52), cred, fill=(216, 206, 188, 220), font=f_cr)

    bg.save(VIDEO_DIR / "poster-documental.jpg", "JPEG", quality=92, optimize=True)


# ---------------------------------------------------------------------------
# 6. Preparación de música documental real («Medieval Dream», CC BY 4.0)
# ---------------------------------------------------------------------------
def prepare_music_track(total_dur: float, out_wav: Path) -> None:
    """Prepara la pista instrumental real 'Medieval Dream' (Frank Schröter, CC BY 4.0) a 48 kHz estéreo."""
    if not MUSIC_ASSET.exists():
        raise FileNotFoundError(
            f"Falta la pista musical {MUSIC_ASSET}. Descarga 'Medieval Dream by Frank Schröter.ogg' (CC BY 4.0) de Wikimedia Commons."
        )
    fade_out_st = max(0.0, total_dur - 3.6)
    af = (
        f"atrim=0:{total_dur:.3f},asetpts=PTS-STARTPTS,"
        f"aresample=48000,aformat=channel_layouts=stereo,"
        f"equalizer=f=2200:width_type=o:width=1.4:g=-2.8,"
        f"highpass=f=65,lowpass=f=12500,"
        f"loudnorm=I=-20:TP=-2.0:LRA=11,"
        f"afade=t=in:st=0:d=1.6,afade=t=out:st={fade_out_st:.3f}:d=3.6"
    )
    run_cmd([
        "ffmpeg", "-y",
        "-i", str(MUSIC_ASSET),
        "-af", af,
        "-t", f"{total_dur:.3f}",
        "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
        str(out_wav),
    ], desc="Preparación de música instrumental real (Medieval Dream · CC BY 4.0)")


# ---------------------------------------------------------------------------
# 7. Subtítulos sincronizados exactos (.srt, .vtt y .ass)
# ---------------------------------------------------------------------------
def parse_edge_srt(path: Path) -> list[tuple[float, float, str]]:
    text = path.read_text(encoding="utf-8").strip()
    blocks = re.split(r"\n\s*\n", text)
    cues: list[tuple[float, float, str]] = []
    ts_re = re.compile(r"(\d+):(\d+):(\d+)[,.](\d+)\s*-->\s*(\d+):(\d+):(\d+)[,.](\d+)")
    for b in blocks:
        lines = [ln.strip() for ln in b.splitlines() if ln.strip()]
        if len(lines) < 2:
            continue
        m = ts_re.search(lines[1] if ts_re.search(lines[1]) else lines[0])
        if not m:
            continue
        t0 = int(m.group(1)) * 3600 + int(m.group(2)) * 60 + int(m.group(3)) + int(m.group(4)) / 1000.0
        t1 = int(m.group(5)) * 3600 + int(m.group(6)) * 60 + int(m.group(7)) + int(m.group(8)) / 1000.0
        body = " ".join(lines[2:] if ts_re.search(lines[1]) else lines[1:])
        cues.append((t0, t1, body))
    return cues


def split_long_cue(t0: float, t1: float, text: str, max_chars: int = 84) -> list[tuple[float, float, str]]:
    if len(text) <= max_chars:
        return [(t0, t1, text)]
    # Buscar un punto de corte natural cerca del centro (:, ;, ,)
    mid = len(text) // 2
    best_pos = -1
    best_dist = 999
    for punct in (": ", "; ", ", "):
        start = 0
        while True:
            p = text.find(punct, start)
            if p == -1:
                break
            cut = p + len(punct)
            dist = abs(cut - mid)
            if 22 <= cut <= len(text) - 20 and dist < best_dist:
                best_dist = dist
                best_pos = cut
            start = p + 1
        if best_pos != -1:
            break
    if best_pos == -1:
        # Corte por espacio cercano a la mitad
        p = text.rfind(" ", 0, mid + 8)
        best_pos = p + 1 if p > 15 else mid

    p1 = text[:best_pos].strip()
    p2 = text[best_pos:].strip()
    frac = len(p1) / max(1, len(p1) + len(p2))
    t_mid = t0 + (t1 - t0) * frac
    return split_long_cue(t0, t_mid - 0.04, p1, max_chars) + split_long_cue(t_mid, t1, p2, max_chars)


def wrap_two_lines(text: str, max_line: int = 48) -> str:
    if len(text) <= max_line:
        return text
    bad_endings = {"de", "del", "la", "el", "los", "las", "y", "en", "a", "su", "con", "por", "al", "un", "una", "que"}
    words = text.split()
    best_idx = None
    best_score = 10**9
    for i in range(1, len(words)):
        l1 = " ".join(words[:i])
        l2 = " ".join(words[i:])
        if len(l1) > max_line + 4 or len(l2) > max_line + 4:
            continue
        penalty = abs(len(l1) - len(l2))
        if words[i - 1].lower().strip(",;:") in bad_endings:
            penalty += 30
        if penalty < best_score:
            best_score = penalty
            best_idx = i
    if best_idx is None:
        mid = len(text) // 2
        best = text.rfind(" ", 0, mid + 6)
        if best < 10:
            best = text.find(" ", mid)
        if best == -1:
            return text
        return text[:best].strip() + "\n" + text[best + 1:].strip()
    return " ".join(words[:best_idx]) + "\n" + " ".join(words[best_idx:])


def fmt_srt_time(sec: float) -> str:
    ms = int(round(max(0.0, sec) * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def fmt_vtt_time(sec: float) -> str:
    return fmt_srt_time(sec).replace(",", ".")


def fmt_ass_time(sec: float) -> str:
    cs = int(round(max(0.0, sec) * 100))
    h, cs = divmod(cs, 360000)
    m, cs = divmod(cs, 6000)
    s, cs = divmod(cs, 100)
    return f"{h}:{m:02d}:{s:02d}.{cs:02d}"


def build_subtitles(timings: dict[int, dict[str, Any]], scene_starts: list[float]) -> Path:
    all_cues: list[tuple[float, float, str]] = []
    for idx, sc in enumerate(SCENES):
        raw_cues = parse_edge_srt(timings[sc.index]["vtt"])
        voice_offset = scene_starts[idx] + sc.lead_in
        # Asegurar puntuación final en el último cue si edge-tts la omitió
        for c_i, (t0, t1, txt) in enumerate(raw_cues):
            if c_i == 0 and sc.index == 5 and not txt.endswith((".", "»")):
                txt = txt + "."
            if c_i == 0 and sc.index == 5 and txt.endswith("»"):
                txt = txt + "."
            g0 = voice_offset + t0
            g1 = voice_offset + t1
            for st0, st1, seg in split_long_cue(g0, g1, txt, max_chars=82):
                all_cues.append((st0, st1, wrap_two_lines(seg, max_line=48)))

    # Evitar cualquier microsolape entre cues consecutivos
    cleaned: list[tuple[float, float, str]] = []
    for i, (t0, t1, txt) in enumerate(all_cues):
        if i + 1 < len(all_cues):
            next_t0 = all_cues[i + 1][0]
            if t1 > next_t0 - 0.04:
                t1 = max(t0 + 0.4, next_t0 - 0.04)
        cleaned.append((t0, t1, txt))

    # Escribir SRT (YouTube)
    srt_lines: list[str] = []
    for i, (t0, t1, txt) in enumerate(cleaned, 1):
        srt_lines.append(f"{i}\n{fmt_srt_time(t0)} --> {fmt_srt_time(t1)}\n{txt}\n")
    (VIDEO_DIR / "santa-maria-del-campo-documental.srt").write_text("\n".join(srt_lines), encoding="utf-8")

    # Escribir WebVTT (HTML5 <track>)
    vtt_lines = ["WEBVTT\n"]
    for i, (t0, t1, txt) in enumerate(cleaned, 1):
        vtt_lines.append(f"{i}\n{fmt_vtt_time(t0)} --> {fmt_vtt_time(t1)}\n{txt}\n")
    (VIDEO_DIR / "santa-maria-del-campo-documental.vtt").write_text("\n".join(vtt_lines), encoding="utf-8")

    # Escribir ASS estilizado (banda inferior limpia, sin solapar nunca top-right)
    ass_path = TMP_DIR / "subtitles.ass"
    ass_header = """[Script Info]
ScriptType: v4.00+
PlayResX: 1280
PlayResY: 720
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: DocSub,Lato,25,&H00F8F4EC,&H000000FF,&H50100D0A,&H96100D0A,-1,0,0,0,100,100,0.3,0,3,8,0,2,88,88,22,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    ev_lines = []
    for t0, t1, txt in cleaned:
        ass_txt = txt.replace("\n", r"\N")
        ev_lines.append(f"Dialogue: 0,{fmt_ass_time(t0)},{fmt_ass_time(t1)},DocSub,,0,0,0,,{ass_txt}")
    ass_path.write_text(ass_header + "\n".join(ev_lines) + "\n", encoding="utf-8")
    return ass_path


# ---------------------------------------------------------------------------
# 8. Montaje cinematográfico 30 fps SIN TEMBLORES (subpíxel Lanczos + marcos fijos)
# ---------------------------------------------------------------------------
def subpixel_crop_resize(
    src: Image.Image,
    target_w: int,
    target_h: int,
    zoom: float,
    pan_x: float = 0.5,
    pan_y: float = 0.5,
) -> Image.Image:
    """Recorta con coordenadas flotantes exactas (sin salto entero) y reescala con Lanczos."""
    sw, sh = src.size
    target_ar = target_w / target_h
    src_ar = sw / sh
    if src_ar > target_ar:
        base_h = float(sh)
        base_w = base_h * target_ar
    else:
        base_w = float(sw)
        base_h = base_w / target_ar
    cw = base_w / zoom
    ch = base_h / zoom
    max_x = max(0.0, sw - cw)
    max_y = max(0.0, sh - ch)
    x0 = max_x * pan_x
    y0 = max_y * pan_y
    return src.resize((target_w, target_h), resample=Image.Resampling.LANCZOS, box=(x0, y0, x0 + cw, y0 + ch))


def build_scene_clip(sc: SceneSpec, plate_path: Path, overlay_path: Path, dur: float, out_clip: Path) -> None:
    """Renderiza cada escena a 30 fps con marcos/cartelas 100 % fijos (0,000 px de temblor)."""
    fps = 30
    W, H = 1280, 720
    frames = int(round(dur * fps))

    overlay_rgba = Image.open(overlay_path).convert("RGBA")

    # Definir estrategia sin temblores por escena:
    # - Escenas 1 y 7 (mapas reales): el mapa base desliza con subpíxel Lanczos y los recuadros HUD quedan 100 % fijos.
    # - Escenas 2, 3, 4, 5, 6 (láminas con marcos): todo el lienzo, bordes, tarjetas y fotos laterales son 100 % fijos;
    #   solo la obra interior dentro del marco fijo respira suavemente con subpíxel Lanczos.
    animated_windows: list[tuple[Image.Image, tuple[int, int, int, int], tuple[float, float], tuple[float, float], tuple[float, float]]] = []
    map_mode = False
    map_src: Image.Image | None = None
    map_hud_rgba: Image.Image | None = None
    static_bg: Image.Image | None = None

    if sc.index in (1, 7):
        map_mode = True
        map_src = Image.open(plate_path).convert("RGB")
        hud_name = "map_hud_01.png" if sc.index == 1 else "map_hud_07.png"
        map_hud_rgba = Image.alpha_composite(
            Image.open(OVERLAYS_DIR / hud_name).convert("RGBA"),
            overlay_rgba,
        )
    else:
        # Lienzo estático pixel-locked a 1280x720 (plate + HUD ya fundidos)
        plate_1280 = Image.open(plate_path).convert("RGB").resize((W, H), Image.Resampling.LANCZOS)
        plate_rgba = plate_1280.convert("RGBA")
        static_bg = Image.alpha_composite(plate_rgba, overlay_rgba).convert("RGB")

        # Ventanas interiores exactas (2/3 de 1920x1080, metidas 1 px dentro del marco para respetar el borde fino)
        if sc.index == 2:
            art = warm_editorial_grade(Image.open(GEN_DIR / "base_02.jpg"), sepia_amt=0.10, contrast=1.05)
            animated_windows.append((art, (59, 126, 813, 572), (1.00, 1.05), (0.42, 0.58), (0.50, 0.50)))
        elif sc.index == 3:
            art = warm_editorial_grade(Image.open(GEN_DIR / "base_03.jpg"), sepia_amt=0.08, contrast=1.05)
            animated_windows.append((art, (59, 126, 783, 572), (1.05, 1.00), (0.54, 0.46), (0.50, 0.50)))
        elif sc.index == 4:
            art = ImageEnhance.Contrast(Image.open(GEN_DIR / "base_04.jpg").convert("RGB")).enhance(1.06)
            animated_windows.append((art, (58, 124, 838, 573), (1.00, 1.055), (0.45, 0.55), (0.48, 0.50)))
        elif sc.index == 5:
            torre = warm_editorial_grade(Image.open(ARCHIVO_DIR / "torre-siloe.jpg"), sepia_amt=0.08, contrast=1.06)
            trascoro = warm_editorial_grade(Image.open(ARCHIVO_DIR / "trascoro-berruguete.jpg"), sepia_amt=0.05, contrast=1.07)
            animated_windows.append((torre, (68, 135, 378, 524), (1.00, 1.05), (0.50, 0.50), (0.34, 0.24)))
            animated_windows.append((trascoro, (878, 135, 1212, 524), (1.00, 1.045), (0.50, 0.50), (0.50, 0.46)))
        elif sc.index == 6:
            art = warm_editorial_grade(Image.open(GEN_DIR / "base_06.jpg"), sepia_amt=0.06, contrast=1.06)
            animated_windows.append((art, (59, 126, 783, 572), (1.045, 1.00), (0.58, 0.42), (0.50, 0.50)))

    cmd = [
        "ffmpeg", "-y",
        "-f", "rawvideo",
        "-vcodec", "rawvideo",
        "-pix_fmt", "rgb24",
        "-s", f"{W}x{H}",
        "-r", str(fps),
        "-i", "-",
        "-c:v", "libx264", "-preset", "fast", "-crf", "16", "-pix_fmt", "yuv420p",
        str(out_clip),
    ]
    print(f"[RUN] Render 30fps sin temblores Escena {sc.index:02d} ({dur:.2f}s, {frames} frames)")
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    assert proc.stdin is not None

    try:
        for f_idx in range(frames):
            t = f_idx / max(1, frames - 1)
            # Curva suave sin acelerones bruscos
            eased = 0.5 - 0.5 * math.cos(math.pi * t)
            if map_mode:
                assert map_src is not None and map_hud_rgba is not None
                if sc.index == 1:
                    z = 1.00 + 0.048 * eased
                    px, py = 0.50, 0.50
                else:
                    z = 1.050 - 0.050 * eased
                    px, py = 0.50, 0.50
                frame = subpixel_crop_resize(map_src, W, H, z, px, py).convert("RGBA")
                frame = Image.alpha_composite(frame, map_hud_rgba).convert("RGB")
            else:
                assert static_bg is not None
                frame = static_bg.copy()
                for src_img, (vx0, vy0, vx1, vy1), (z0, z1), (px0, px1), (py0, py1) in animated_windows:
                    vw, vh = vx1 - vx0, vy1 - vy0
                    z = z0 + (z1 - z0) * eased
                    px = px0 + (px1 - px0) * eased
                    py = py0 + (py1 - py0) * eased
                    patch = subpixel_crop_resize(src_img, vw, vh, z, px, py)
                    frame.paste(patch, (vx0, vy0))
            proc.stdin.write(frame.tobytes())
    finally:
        proc.stdin.close()

    stderr_out = proc.stderr.read().decode("utf-8", errors="ignore") if proc.stderr else ""
    ret = proc.wait()
    if ret != 0:
        print("STDERR:", stderr_out[-2000:])
        raise RuntimeError(f"FFmpeg rawvideo failed for scene {sc.index} ({ret})")


def assemble_final_video(
    timings: dict[int, dict[str, Any]],
    scene_starts: list[float],
    total_dur: float,
    music_wav: Path,
    ass_path: Path,
) -> Path:
    # 1) Pista maestra de voz en off sincronizada con los inicios exactos de cada escena
    voice_master = TMP_DIR / "voice_master.wav"
    v_inputs: list[str] = []
    v_filters: list[str] = []
    mix_labels: list[str] = []
    for idx, sc in enumerate(SCENES):
        mp3 = timings[sc.index]["mp3"]
        delay_ms = int(round((scene_starts[idx] + sc.lead_in) * 1000))
        v_inputs += ["-i", str(mp3)]
        v_filters.append(f"[{idx}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={delay_ms}|{delay_ms}[v{idx}]")
        mix_labels.append(f"[v{idx}]")
    v_fc = ";".join(v_filters) + f";{''.join(mix_labels)}amix=inputs={len(SCENES)}:duration=longest:normalize=0,apad=whole_dur={total_dur:.3f},loudnorm=I=-16:TP=-1.5:LRA=9[vout]"
    run_cmd([
        "ffmpeg", "-y", *v_inputs,
        "-filter_complex", v_fc,
        "-map", "[vout]", "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
        str(voice_master),
    ], desc="Mezcla y normalización de locución maestra")

    # 2) Mezcla final voz + música acústica real con ducking suave (sidechain) para claridad de emisión
    audio_final = TMP_DIR / "audio_final.wav"
    run_cmd([
        "ffmpeg", "-y",
        "-i", str(voice_master),
        "-i", str(music_wav),
        "-filter_complex",
        (
            "[0:a]asplit=2[vo][sc];"
            "[1:a]volume=-14dB[mubase];"
            "[mubase][sc]sidechaincompress=threshold=0.025:ratio=3.5:attack=70:release=420:makeup=1[muducked];"
            "[vo][muducked]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95[aout]"
        ),
        "-map", "[aout]", "-t", f"{total_dur:.3f}",
        "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
        str(audio_final),
    ], desc="Mezcla final voz + música real CC BY 4.0 con ducking suave")

    # 3) Encadenar los 7 clips con xfade=0.60s + fade-in/out + subtítulos ASS quemados
    out_mp4 = VIDEO_DIR / "santa-maria-del-campo-documental.mp4"
    c_inputs: list[str] = []
    for sc in SCENES:
        c_inputs += ["-i", str(CLIPS_DIR / f"clip_{sc.index:02d}.mp4")]
    c_inputs += ["-i", str(audio_final)]

    xf_parts: list[str] = []
    prev_label = "[0:v]"
    for i in range(1, len(SCENES)):
        offset = scene_starts[i]
        out_label = f"[xf{i}]"
        xf_parts.append(f"{prev_label}[{i}:v]xfade=transition=fade:duration={XFADE_DUR:.2f}:offset={offset:.3f}{out_label}")
        prev_label = out_label

    ass_esc = str(ass_path).replace("\\", "/").replace(":", "\\:").replace("'", "\\'")
    fade_out_st = max(0.0, total_dur - 1.40)
    xf_parts.append(
        f"{prev_label}fade=t=in:st=0:d=0.80,fade=t=out:st={fade_out_st:.3f}:d=1.40,"
        f"ass='{ass_esc}',format=yuv420p[vfinal]"
    )

    run_cmd([
        "ffmpeg", "-y", *c_inputs,
        "-filter_complex", ";".join(xf_parts),
        "-map", "[vfinal]",
        "-map", f"{len(SCENES)}:a",
        "-t", f"{total_dur:.3f}",
        "-r", "30",
        "-c:v", "libx264", "-preset", "medium", "-crf", "22", "-maxrate", "1700k", "-bufsize", "3400k",
        "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
        "-c:a", "aac", "-b:a", "160k", "-ar", "48000",
        str(out_mp4),
    ], desc="Ensamblaje final MP4 (30fps H.264 + AAC 160k + xfade + subtítulos)")

    return out_mp4


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------
def main() -> None:
    print("=== 1. Generación / verificación de locución neuronal es-ES ===")
    timings = generate_tts_tracks()

    # Calcular línea temporal exacta
    scene_starts: list[float] = []
    cursor = 0.0
    for idx, sc in enumerate(SCENES):
        scene_starts.append(round(cursor, 3))
        clip_dur = timings[sc.index]["clip_dur"]
        if idx < len(SCENES) - 1:
            cursor += clip_dur - XFADE_DUR
        else:
            cursor += clip_dur
    total_dur = round(cursor, 3)

    print("\n=== LÍNEA TEMPORAL EXACTA ===")
    for idx, sc in enumerate(SCENES):
        st = scene_starts[idx]
        cd = timings[sc.index]["clip_dur"]
        sd = timings[sc.index]["speech_dur"]
        end = scene_starts[idx + 1] if idx + 1 < len(SCENES) else total_dur
        print(f"Escena {sc.index:02d} | {st:06.2f}s – {end:06.2f}s (clip {cd:5.2f}s | voz {sd:5.2f}s) | {sc.title}")
    print(f"DURACIÓN TOTAL PLANIFICADA: {total_dur:.3f} s ({int(total_dur // 60):02d}:{total_dur % 60:05.2f})")
    assert total_dur <= 119.5, f"Duración total excede el límite estricto: {total_dur}s"

    print("\n=== 2. Renderizado de mapas cartográficos reales (OSM / Copernicus DEM / IGN) ===")
    osm = load_osm()
    m1_std, m1_vid = render_map_01_relief(osm)
    m1_std.save(RECREACIONES_DIR / SCENES[0].output_plate_name, "JPEG", quality=92, optimize=True)
    m1_vid.save(PLATES_DIR / "plate_01.jpg", "JPEG", quality=94)

    m7_std, m7_vid = render_map_07_urban_plan(osm)
    m7_std.save(RECREACIONES_DIR / SCENES[6].output_plate_name, "JPEG", quality=92, optimize=True)
    m7_vid.save(PLATES_DIR / "plate_07.jpg", "JPEG", quality=94)

    print("\n=== 3. Composición de las 5 láminas documentales museísticas (Escenas 2–6) ===")
    builders = {
        2: render_scene_02_behetrias,
        3: render_scene_03_junta,
        4: render_scene_04_corte,
        5: render_scene_05_buena_moza,
        6: render_scene_06_resistencia,
    }
    for sc in SCENES:
        if sc.index in builders:
            std, vid = builders[sc.index](sc)
            std.save(RECREACIONES_DIR / sc.output_plate_name, "JPEG", quality=92, optimize=True)
            vid.save(PLATES_DIR / f"plate_{sc.index:02d}.jpg", "JPEG", quality=94)
            print(f"[OK] {sc.output_plate_name}")

    print("\n=== 4. Overlays HUD fijos por escena + Póster 1280x720 ===")
    for sc in SCENES:
        render_video_overlay(sc, OVERLAYS_DIR / f"overlay_{sc.index:02d}.png")
    render_poster()

    print("\n=== 5. Preparación de música documental real (CC BY 4.0) y subtítulos (.srt / .vtt / .ass) ===")
    music_wav = TMP_DIR / "ambient_chamber.wav"
    prepare_music_track(total_dur, music_wav)
    ass_path = build_subtitles(timings, scene_starts)

    print("\n=== 6. Renderizado Ken Burns por escena y ensamblaje final MP4 ===")
    for sc in SCENES:
        build_scene_clip(
            sc,
            PLATES_DIR / f"plate_{sc.index:02d}.jpg",
            OVERLAYS_DIR / f"overlay_{sc.index:02d}.png",
            timings[sc.index]["clip_dur"],
            CLIPS_DIR / f"clip_{sc.index:02d}.mp4",
        )

    out_mp4 = assemble_final_video(timings, scene_starts, total_dur, music_wav, ass_path)

    # 7. Verificación técnica con ffprobe y extracción de 4 fotogramas de muestra (escenas 1, 4, 5 y 7)
    probe_json = run_cmd([
        "ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", str(out_mp4),
    ], desc="Verificación ffprobe del MP4 final")
    info = json.loads(probe_json)
    final_dur = float(info["format"]["duration"])
    size_mb = out_mp4.stat().st_size / (1024 * 1024)
    streams = [(s["codec_type"], s["codec_name"], s.get("width"), s.get("height"), s.get("sample_rate")) for s in info["streams"]]

    print("\n=== VERIFICACIÓN FINAL ===")
    print(f"Archivo: {out_mp4}")
    print(f"Duración exacta ffprobe: {final_dur:.3f} s ({int(final_dur // 60):02d}:{final_dur % 60:05.2f})")
    print(f"Tamaño: {size_mb:.2f} MB")
    print(f"Streams: {streams}")
    assert final_dur <= 120.0, f"FALLO: duración {final_dur}s > 120.0s"
    assert size_mb < 25.0, f"FALLO: tamaño {size_mb:.2f} MB >= 25 MB"

    # Extraer 5 fotogramas de control (Escenas 1, 2 [t=22s], 4, 5 y 7)
    sample_points = [(1, 5.5), (2, 22.0), (4, 51.0), (5, 67.0), (7, 98.5)]
    for s_idx, ts in sample_points:
        out_frame = TMP_DIR / f"verify_escena_{s_idx:02d}.jpg"
        run_cmd([
            "ffmpeg", "-y", "-ss", f"{ts:.2f}", "-i", str(out_mp4),
            "-frames:v", "1", "-q:v", "2", str(out_frame),
        ], desc=f"Extracción fotograma verificación Escena {s_idx:02d} (t={ts:.2f}s)")

    # Guardar resumen JSON de tiempos para documentación
    meta = {
        "duration_s": round(final_dur, 3),
        "size_mb": round(size_mb, 2),
        "streams": streams,
        "scenes": [
            {
                "scene": sc.index,
                "start_s": scene_starts[i],
                "end_s": scene_starts[i + 1] if i + 1 < len(SCENES) else round(final_dur, 3),
                "speech_s": round(timings[sc.index]["speech_dur"], 3),
                "title": sc.title,
                "era": sc.era,
                "plate": f"public/assets/recreaciones/{sc.output_plate_name}",
                "is_recreation": sc.is_recreation,
            }
            for i, sc in enumerate(SCENES)
        ],
    }
    (TMP_DIR / "timeline_report.json").write_text(json.dumps(meta, indent=2, ensure_ascii=False), encoding="utf-8")
    print("[COMPLETADO] Todo generado y verificado con éxito.")


if __name__ == "__main__":
    main()
