import { Box, ExternalLink, Film, Maximize2, ScrollText } from 'lucide-react';
import { GALERIA_ARCHIVO, RESUMEN_VILLA } from '../data';
import type { FotoArchivo } from '../data';
import { assetUrl, formatCoords } from './assetUrl';

interface HeroProps {
  onOpenPhoto: (foto: FotoArchivo) => void;
}

export function Hero({ onOpenPhoto }: HeroProps) {
  const heroPhoto = GALERIA_ARCHIVO.find((f) => f.id === 'vista-general') ?? GALERIA_ARCHIVO[0];

  return (
    <section id="inicio" className="hero-section">
      <div className="container">
        <div className="hero-grid">
          <div className="hero-content">
            <div className="hero-crest-row">
              <img
                src={assetUrl('assets/archivo/escudo-villa.svg')}
                alt={`Escudo oficial de la villa de ${RESUMEN_VILLA.nombreOficial}`}
                width={512}
                height={894}
                className="hero-crest"
              />
              <div>
                <p className="hero-kicker">
                  {RESUMEN_VILLA.ambitoHistorico} · {RESUMEN_VILLA.comarca} ({RESUMEN_VILLA.provincia})
                </p>
                <p className="hero-lema">«{RESUMEN_VILLA.lemaHistorico}»</p>
              </div>
            </div>

            <h1 className="hero-title">
              {RESUMEN_VILLA.nombreOficial}
              <span>Historia documentada, archivo y reconstrucción 3D</span>
            </h1>

            <p className="hero-description">{RESUMEN_VILLA.descripcionBreve}</p>

            <div className="hero-actions">
              <a href="#explorador-3d" className="btn btn--primary">
                <Box size={17} aria-hidden="true" />
                <span>Explorar mapa y maquetas 3D</span>
              </a>
              <a href="#documental" className="btn btn--bronze">
                <Film size={17} aria-hidden="true" />
                <span>Ver documental narrado</span>
              </a>
              <a href="#archivo" className="btn btn--secondary">
                <ScrollText size={17} aria-hidden="true" />
                <span>Fuentes y lagunas</span>
              </a>
            </div>
          </div>

          <figure className="hero-figure">
            <div className="hero-figure-frame">
              <img
                src={assetUrl(heroPhoto.localPath)}
                alt={heroPhoto.title}
                width={heroPhoto.width}
                height={heroPhoto.height}
                fetchPriority="high"
                decoding="async"
              />
            </div>
            <figcaption className="hero-figure-caption">
              <div>
                <strong>{heroPhoto.title}.</strong> Fotografía real de archivo · Autor:{' '}
                {heroPhoto.author} ({heroPhoto.license}) ·{' '}
                <a href={heroPhoto.commonsPage} target="_blank" rel="noopener noreferrer">
                  Wikimedia Commons <ExternalLink size={12} style={{ display: 'inline' }} aria-hidden="true" />
                </a>
              </div>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => onOpenPhoto(heroPhoto)}
              >
                <Maximize2 size={14} aria-hidden="true" />
                <span>Ampliar</span>
              </button>
            </figcaption>
          </figure>
        </div>

        <dl className="hero-metrics" aria-label="Indicadores verificados de la villa">
          <div className="metric-card">
            <dt className="metric-label">Altitud oficial IGN</dt>
            <dd className="metric-value mono">{RESUMEN_VILLA.altitudIgnMdt5M} m</dd>
            <dd className="metric-sub">
              Relieve entorno: {RESUMEN_VILLA.rangoRelieveEntornoM.minM}–{RESUMEN_VILLA.rangoRelieveEntornoM.maxM} m (DEM)
            </dd>
          </div>

          <div className="metric-card">
            <dt className="metric-label">Padrón INE 2026</dt>
            <dd className="metric-value mono">{RESUMEN_VILLA.poblacionIne2026.total} hab.</dd>
            <dd className="metric-sub">
              {RESUMEN_VILLA.poblacionIne2026.hombres} H · {RESUMEN_VILLA.poblacionIne2026.mujeres} M (INE {RESUMEN_VILLA.codigoIne})
            </dd>
          </div>

          <div className="metric-card">
            <dt className="metric-label">Becerro de las Behetrías</dt>
            <dd className="metric-value mono">1352</dd>
            <dd className="metric-sub">502 mrs. de martiniega · 40 cargas de pan · 14 diviseros</dd>
          </div>

          <div className="metric-card">
            <dt className="metric-label">Corte de Castilla</dt>
            <dd className="metric-value mono">1507</dd>
            <dd className="metric-sub">Juana I, Fernando el Católico y Cisneros (IX–X de 1507)</dd>
          </div>

          <div className="metric-card">
            <dt className="metric-label">Patrimonio protegido</dt>
            <dd className="metric-value mono">BIC 1931</dd>
            <dd className="metric-sub">
              Asunción (RI-51-0000455) · Muralla (1949) · {formatCoords(RESUMEN_VILLA.coordenadasIglesia.lat, RESUMEN_VILLA.coordenadasIglesia.lon)}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
