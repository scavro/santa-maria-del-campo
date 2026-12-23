import { useEffect, useId, useRef } from 'react';
import { Box, ExternalLink, MapPin, ShieldCheck, X } from 'lucide-react';
import { GALERIA_ARCHIVO } from '../data';
import type { FotoArchivo, Modelo3DId, MonumentoPatrimonio } from '../data';
import { assetUrl, formatCoords } from './assetUrl';

export type DialogContentState =
  | { type: 'photo'; photo: FotoArchivo }
  | { type: 'monument'; monument: MonumentoPatrimonio }
  | null;

interface DetailDialogProps {
  content: DialogContentState;
  onClose: () => void;
  onOpenPhoto: (photo: FotoArchivo) => void;
  onOpenMonument3D: (modelId: Modelo3DId) => void;
}

export function DetailDialog({
  content,
  onClose,
  onOpenPhoto,
  onOpenMonument3D,
}: DetailDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (content) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [content]);

  // Fallback de light-dismiss fuera del rectángulo para navegadores sin `closedby` (p. ej. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if ('closedBy' in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  const handleCloseEvent = () => {
    if (dialogRef.current) {
      dialogRef.current.returnValue = '';
    }
    onClose();
  };

  const relatedPhotos =
    content?.type === 'monument'
      ? content.monument.fotosIds
          .map((id) => GALERIA_ARCHIVO.find((f) => f.id === id))
          .filter((f): f is FotoArchivo => Boolean(f))
      : [];

  return (
    <dialog
      ref={dialogRef}
      className="detail-dialog"
      aria-labelledby={titleId}
      onClose={handleCloseEvent}
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      {content && (
        <>
          <div className="detail-dialog-header">
            <div>
              <p className="section-eyebrow" style={{ marginBottom: '0.25rem' }}>
                {content.type === 'photo'
                  ? 'Fotografía real de archivo · Wikimedia Commons'
                  : `Ficha patrimonial documentada · ${content.monument.datacionTexto}`}
              </p>
              <h1 id={titleId} className="detail-dialog-title">
                {content.type === 'photo' ? content.photo.title : content.monument.nombre}
              </h1>
            </div>
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              autoFocus
              aria-label="Cerrar ventana de detalle"
              onClick={() => dialogRef.current?.close()}
            >
              <X size={16} aria-hidden="true" />
              <span>Cerrar</span>
            </button>
          </div>

          <div className="detail-dialog-body">
            {content.type === 'photo' ? (
              <figure className="detail-dialog-photo">
                <img
                  src={assetUrl(content.photo.localPath)}
                  alt={content.photo.title}
                  width={content.photo.width}
                  height={content.photo.height}
                />
                <dl className="detail-meta-grid">
                  <div>
                    <dt>Autoría</dt>
                    <dd>{content.photo.author}</dd>
                  </div>
                  <div>
                    <dt>Licencia</dt>
                    <dd>{content.photo.license}</dd>
                  </div>
                  <div>
                    <dt>Resolución original</dt>
                    <dd className="mono">
                      {content.photo.width} × {content.photo.height} px ({content.photo.sizeKB} KB)
                    </dd>
                  </div>
                  <div>
                    <dt>Naturaleza</dt>
                    <dd>Fotografía o plano documental real (no recreación artística)</dd>
                  </div>
                </dl>
                <div>
                  <a
                    href={content.photo.commonsPage}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn--secondary btn--sm"
                  >
                    <ExternalLink size={14} aria-hidden="true" />
                    <span>Ver ficha original en Wikimedia Commons</span>
                  </a>
                </div>
              </figure>
            ) : (
              <>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
                  <span className="badge badge--bic">
                    <ShieldCheck size={13} aria-hidden="true" />
                    {content.monument.estadoBic}
                  </span>
                  <span className="badge badge--cartographic mono">
                    <MapPin size={13} aria-hidden="true" />
                    {formatCoords(content.monument.coordenadas.lat, content.monument.coordenadas.lon)} ·{' '}
                    {content.monument.altitudDemM} m
                  </span>
                  {content.monument.bicRef && (
                    <span className="badge badge--verified mono">BIC {content.monument.bicRef}</span>
                  )}
                  {content.monument.wikidataId && (
                    <span className="badge badge--gap mono">Wikidata {content.monument.wikidataId}</span>
                  )}
                </div>

                {content.monument.nombreAlternativo && (
                  <p style={{ color: 'var(--ink-muted)', fontSize: 'var(--text-sm)' }}>
                    <strong>Denominación histórica o popular:</strong> {content.monument.nombreAlternativo}
                  </p>
                )}

                <p>{content.monument.descripcion}</p>

                <div>
                  <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Elementos documentados</h2>
                  <ul className="key-facts-list">
                    {content.monument.elementosDestacados.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>

                {content.monument.notaRigor && (
                  <div className="editorial-callout">
                    <strong>Nota de rigor histórico:</strong> {content.monument.notaRigor}
                  </div>
                )}

                {relatedPhotos.length > 0 && (
                  <div>
                    <h2 style={{ fontSize: '1.25rem', marginBottom: '0.6rem' }}>
                      Fotografías reales vinculadas ({relatedPhotos.length})
                    </h2>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(11rem, 1fr))',
                        gap: '0.75rem',
                      }}
                    >
                      {relatedPhotos.map((photo) => (
                        <button
                          key={photo.id}
                          type="button"
                          onClick={() => onOpenPhoto(photo)}
                          style={{
                            padding: 0,
                            border: '1px solid var(--border-subtle)',
                            borderRadius: 'var(--radius-sm)',
                            overflow: 'hidden',
                            background: 'var(--bg-parchment)',
                            textAlign: 'left',
                          }}
                        >
                          <img
                            src={assetUrl(photo.localPath)}
                            alt={photo.title}
                            width={photo.width}
                            height={photo.height}
                            loading="lazy"
                            style={{ width: '100%', aspectRatio: '4 / 3', objectFit: 'cover' }}
                          />
                          <span
                            style={{
                              display: 'block',
                              padding: '0.45rem 0.55rem',
                              fontSize: '0.74rem',
                              color: 'var(--ink-secondary)',
                            }}
                          >
                            {photo.title}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <dl className="detail-meta-grid">
                  <div>
                    <dt>Referencia OpenStreetMap</dt>
                    <dd className="mono">{content.monument.osmId}</dd>
                  </div>
                  <div>
                    <dt>Distancia al centro</dt>
                    <dd className="mono">{content.monument.distanciaCentroM} m</dd>
                  </div>
                  <div>
                    <dt>Fuentes documentales</dt>
                    <dd>{content.monument.fuentes.join(' · ')}</dd>
                  </div>
                </dl>

                {content.monument.modelId && (
                  <div>
                    <button
                      type="button"
                      className="btn btn--primary"
                      onClick={() => {
                        const modelId = content.monument.modelId;
                        dialogRef.current?.close();
                        if (modelId) {
                          onOpenMonument3D(modelId);
                        }
                      }}
                    >
                      <Box size={16} aria-hidden="true" />
                      <span>Abrir maqueta 3D detallada (Recreación artística)</span>
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </>
      )}
    </dialog>
  );
}
