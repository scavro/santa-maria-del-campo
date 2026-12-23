import { useMemo, useState } from 'react';
import { Box, ExternalLink, Info, MapPin, Maximize2, ShieldCheck } from 'lucide-react';
import {
  GALERIA_ARCHIVO,
  MONUMENTOS_PATRIMONIO,
  VERIFICACIONES_NEGATIVAS_PATRIMONIO,
} from '../data';
import type { FotoArchivo, Modelo3DId, MonumentoPatrimonio } from '../data';
import { assetUrl, formatCoords } from './assetUrl';

type GalleryCategoryFilter = 'todas' | FotoArchivo['categoriaGaleria'];

const GALLERY_CATEGORIES: ReadonlyArray<{ id: GalleryCategoryFilter; label: string }> = [
  { id: 'todas', label: 'Todo el archivo visual' },
  { id: 'arquitectura-religiosa', label: 'Arquitectura religiosa' },
  { id: 'interior-tesoro', label: 'Interior y tesoro' },
  { id: 'muralla-civil', label: 'Muralla y patrimonio civil' },
  { id: 'paisaje-entorno', label: 'Paisaje y entorno' },
  { id: 'cartografia-heraldica', label: 'Planos y heráldica' },
];

interface HeritageGalleryProps {
  onOpenPhoto: (photo: FotoArchivo) => void;
  onOpenMonument: (monument: MonumentoPatrimonio) => void;
  onOpenMonument3D: (modelId: Modelo3DId) => void;
}

export function HeritageGallery({
  onOpenPhoto,
  onOpenMonument,
  onOpenMonument3D,
}: HeritageGalleryProps) {
  const [only3DOrBic, setOnly3DOrBic] = useState<'todos' | 'bic' | '3d'>('todos');
  const [galleryCategory, setGalleryCategory] = useState<GalleryCategoryFilter>('todas');

  const filteredMonuments = useMemo(() => {
    if (only3DOrBic === '3d') {
      return MONUMENTOS_PATRIMONIO.filter((m) => Boolean(m.modelId));
    }
    if (only3DOrBic === 'bic') {
      return MONUMENTOS_PATRIMONIO.filter(
        (m) => m.estadoBic !== 'Sin declaración BIC específica',
      );
    }
    return MONUMENTOS_PATRIMONIO;
  }, [only3DOrBic]);

  const filteredPhotos = useMemo(() => {
    if (galleryCategory === 'todas') return GALERIA_ARCHIVO;
    return GALERIA_ARCHIVO.filter((f) => f.categoriaGaleria === galleryCategory);
  }, [galleryCategory]);

  return (
    <section id="patrimonio" className="section-band section-band--paper below-fold-section">
      <div className="container" style={{ display: 'grid', gap: '3.25rem' }}>
        {/* Bloque 1: Catálogo de Monumentos */}
        <div>
          <div className="section-header">
            <p className="section-eyebrow">Patrimonio monumental y arquitectónico</p>
            <h2 className="section-title">Hitos de la Villa y su Término</h2>
            <p className="section-lead">
              Inventario patrimonial con coordenadas verificadas en OpenStreetMap, altimetría DEM,
              protección BIC y acceso directo a las fichas documentadas y maquetas 3D interactivas.
            </p>
          </div>

          <div
            className="chip-group"
            role="group"
            aria-label="Filtrar hitos patrimoniales"
            style={{ marginBottom: '1.25rem' }}
          >
            <button
              type="button"
              className="filter-chip"
              aria-pressed={only3DOrBic === 'todos'}
              onClick={() => setOnly3DOrBic('todos')}
            >
              Todos los hitos ({MONUMENTOS_PATRIMONIO.length})
            </button>
            <button
              type="button"
              className="filter-chip"
              aria-pressed={only3DOrBic === 'bic'}
              onClick={() => setOnly3DOrBic('bic')}
            >
              Protección BIC (1931 / 1949)
            </button>
            <button
              type="button"
              className="filter-chip"
              aria-pressed={only3DOrBic === '3d'}
              onClick={() => setOnly3DOrBic('3d')}
            >
              Con maqueta 3D interactiva
            </button>
          </div>

          <div className="cards-grid">
            {filteredMonuments.map((mon) => {
              const primaryPhoto = mon.fotosIds.length
                ? GALERIA_ARCHIVO.find((f) => f.id === mon.fotosIds[0])
                : undefined;

              return (
                <article key={mon.id} className="monument-card">
                  <div className="monument-card-media">
                    {primaryPhoto ? (
                      <img
                        src={assetUrl(primaryPhoto.localPath)}
                        alt={primaryPhoto.title}
                        width={primaryPhoto.width}
                        height={primaryPhoto.height}
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <div className="monument-card-placeholder">
                        <span>
                          {mon.nombre}
                          <br />
                          <small className="mono">{mon.datacionTexto}</small>
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="monument-card-body">
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                      <span className="badge badge--cartographic mono">{mon.datacionTexto}</span>
                      {mon.estadoBic !== 'Sin declaración BIC específica' && (
                        <span className="badge badge--bic">
                          <ShieldCheck size={12} aria-hidden="true" />
                          BIC
                        </span>
                      )}
                    </div>

                    <h3 className="monument-card-title">{mon.nombre}</h3>

                    <p className="mono" style={{ fontSize: '0.73rem', color: 'var(--ink-muted)' }}>
                      <MapPin size={12} style={{ display: 'inline', marginRight: '0.2rem' }} aria-hidden="true" />
                      {formatCoords(mon.coordenadas.lat, mon.coordenadas.lon)} · {mon.altitudDemM} m
                    </p>

                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)' }}>
                      {mon.resumen}
                    </p>

                    <div className="monument-card-actions">
                      <button
                        type="button"
                        className="btn btn--secondary btn--sm"
                        onClick={() => onOpenMonument(mon)}
                      >
                        <Info size={14} aria-hidden="true" />
                        <span>Ficha completa</span>
                      </button>

                      {mon.modelId && (
                        <button
                          type="button"
                          className="btn btn--primary btn--sm"
                          onClick={() => onOpenMonument3D(mon.modelId as Modelo3DId)}
                        >
                          <Box size={14} aria-hidden="true" />
                          <span>Maqueta 3D</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Bloque 2: Galería fotográfica real de Wikimedia Commons */}
        <div>
          <div className="section-header" style={{ marginBottom: '1.25rem' }}>
            <p className="section-eyebrow">Fotografías reales de archivo · Wikimedia Commons</p>
            <h3 style={{ fontSize: 'var(--text-2xl)' }}>
              Archivo Visual Documentado ({filteredPhotos.length} piezas)
            </h3>
            <p className="section-lead">
              Todas las imágenes siguientes son fotografías o planos reales de dominio público o
              licencia libre Creative Commons, con atribución exacta y enlace a su ficha original.
              Pulsa en cualquier imagen para abrirla ampliada.
            </p>
          </div>

          <div
            className="chip-group"
            role="group"
            aria-label="Filtrar archivo visual por categoría"
            style={{ marginBottom: '1.25rem' }}
          >
            {GALLERY_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className="filter-chip"
                aria-pressed={galleryCategory === cat.id}
                onClick={() => setGalleryCategory(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="gallery-grid">
            {filteredPhotos.map((photo) => (
              <figure key={photo.id} className="photo-card">
                <button
                  type="button"
                  className="photo-card-trigger"
                  aria-label={`Ampliar fotografía: ${photo.title}`}
                  onClick={() => onOpenPhoto(photo)}
                >
                  <img
                    src={assetUrl(photo.localPath)}
                    alt={photo.title}
                    width={photo.width}
                    height={photo.height}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="photo-card-zoom-hint">
                    <Maximize2 size={11} style={{ display: 'inline', marginRight: '0.25rem' }} aria-hidden="true" />
                    Ampliar
                  </span>
                </button>
                <figcaption className="photo-card-caption">
                  <strong>{photo.title}</strong>
                  <span>
                    Autor: {photo.author} · Licencia: {photo.license}
                  </span>
                  <a href={photo.commonsPage} target="_blank" rel="noopener noreferrer">
                    Ver en Wikimedia Commons{' '}
                    <ExternalLink size={12} style={{ display: 'inline' }} aria-hidden="true" />
                  </a>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        {/* Bloque 3: Verificaciones negativas patrimoniales */}
        <aside className="editorial-callout" aria-label="Verificaciones negativas patrimoniales">
          <h3 style={{ fontSize: '1.3rem', marginBottom: '0.55rem' }}>
            Precisiones y verificaciones negativas sobre el patrimonio local
          </h3>
          <ul className="key-facts-list">
            {VERIFICACIONES_NEGATIVAS_PATRIMONIO.map((nota) => (
              <li key={nota}>{nota}</li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
}
