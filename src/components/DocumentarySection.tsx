import { useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Clapperboard, Film, Map, Play, Sparkles, Youtube } from 'lucide-react';
import { DOCUMENTAL_VIDEO } from '../data';
import { assetUrl } from './assetUrl';

const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

const SCENE_PREVIEW_FALLBACK: Record<number, string> = {
  1: 'assets/recreaciones/mapa-01-relieve-arlanza.jpg',
  2: 'assets/recreaciones/escena-02-behetrias-1352.jpg',
  3: 'assets/recreaciones/escena-03-junta-1495.jpg',
  4: 'assets/recreaciones/escena-04-corte-1507.jpg',
  5: 'assets/recreaciones/escena-05-buena-moza-1527.jpg',
  6: 'assets/recreaciones/escena-06-resistencia-1608-1811.jpg',
  7: 'assets/recreaciones/mapa-07-trazado-actual.jpg',
};

export function DocumentarySection() {
  const configuredYoutubeId = DOCUMENTAL_VIDEO.youtubeVideoId.trim();
  const [previewYoutubeId, setPreviewYoutubeId] = useState(configuredYoutubeId);
  const [inputYoutubeId, setInputYoutubeId] = useState(configuredYoutubeId);
  const [playerMode, setPlayerMode] = useState<'youtube' | 'local'>(
    YOUTUBE_ID_REGEX.test(configuredYoutubeId) ? 'youtube' : 'local',
  );
  const [showYoutubeTool, setShowYoutubeTool] = useState(false);
  const [youtubeInputError, setYoutubeInputError] = useState<string | null>(null);
  const [localVideoError, setLocalVideoError] = useState(false);
  const [activeSceneNum, setActiveSceneNum] = useState(1);

  const videoRef = useRef<HTMLVideoElement>(null);
  const ytInputId = useId();

  const hasValidYoutubeId = YOUTUBE_ID_REGEX.test(previewYoutubeId);
  const activeScene =
    DOCUMENTAL_VIDEO.escenas.find((s) => s.numero === activeSceneNum) ??
    DOCUMENTAL_VIDEO.escenas[0];

  const handleSelectScene = (numero: number, tiempoInicioSeg: number) => {
    setActiveSceneNum(numero);
    if (playerMode === 'local' && videoRef.current && !localVideoError) {
      try {
        videoRef.current.currentTime = tiempoInicioSeg;
      } catch {
        // El vídeo puede no haber cargado aún metadatos
      }
    }
  };

  const handleTimeUpdate = () => {
    const t = videoRef.current?.currentTime ?? 0;
    const matched = DOCUMENTAL_VIDEO.escenas.find(
      (escena) => t >= escena.tiempoInicioSeg && t < escena.tiempoFinSeg,
    );
    if (matched && matched.numero !== activeSceneNum) {
      setActiveSceneNum(matched.numero);
    }
  };

  const handleApplyYoutubePreview = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = inputYoutubeId.trim();
    if (!cleaned) {
      setPreviewYoutubeId('');
      setPlayerMode('local');
      setYoutubeInputError(null);
      return;
    }
    if (!YOUTUBE_ID_REGEX.test(cleaned)) {
      setYoutubeInputError('Introduce un identificador válido de YouTube de 11 caracteres.');
      return;
    }
    setYoutubeInputError(null);
    setPreviewYoutubeId(cleaned);
    setPlayerMode('youtube');
  };

  return (
    <section id="documental" className="section-band section-band--ink below-fold-section">
      <div className="container">
        <div className="section-header">
          <p className="section-eyebrow">
            Pieza audiovisual documentada · {DOCUMENTAL_VIDEO.duracionFormato} ·{' '}
            {DOCUMENTAL_VIDEO.escenas.length} escenas
          </p>
          <h2 className="section-title">{DOCUMENTAL_VIDEO.titulo}</h2>
          <p className="section-lead">
            {DOCUMENTAL_VIDEO.subtitulo}. {DOCUMENTAL_VIDEO.notaVeracidadVisual}
          </p>
        </div>

        <div className="documentary-grid">
          <div>
            <div className="player-shell">
              <div className="player-aspect">
                {playerMode === 'youtube' && hasValidYoutubeId ? (
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${previewYoutubeId}?rel=0&hl=es`}
                    title={`${DOCUMENTAL_VIDEO.titulo} — Reproductor incrustado de YouTube`}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                ) : !localVideoError ? (
                  <video
                    ref={videoRef}
                    controls
                    preload="metadata"
                    poster={assetUrl(DOCUMENTAL_VIDEO.posterPath)}
                    onTimeUpdate={handleTimeUpdate}
                    onError={() => setLocalVideoError(true)}
                  >
                    <source src={assetUrl(DOCUMENTAL_VIDEO.localMp4Path)} type="video/mp4" />
                    <track
                      kind="captions"
                      src={assetUrl(DOCUMENTAL_VIDEO.captionsVttPath)}
                      srcLang="es"
                      label="Español (España)"
                    />
                    Tu navegador no admite la reproducción nativa de vídeo HTML5.
                  </video>
                ) : (
                  <div className="viewport-fallback">
                    <div className="viewport-fallback-inner">
                      <Film size={28} color="#f2cf96" aria-hidden="true" />
                      <h3 style={{ color: '#f7f3ea', fontSize: '1.3rem' }}>
                        Archivo local pendiente de renderizado o subida
                      </h3>
                      <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-on-dark-muted)' }}>
                        Ruta configurada:{' '}
                        <span className="mono">{assetUrl(DOCUMENTAL_VIDEO.localMp4Path)}</span>.{' '}
                        {DOCUMENTAL_VIDEO.youtubeInstrucciones}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="player-meta-bar">
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
                  <span className="badge badge--artistic">
                    {playerMode === 'youtube' && hasValidYoutubeId
                      ? 'Modo YouTube (youtube-nocookie.com)'
                      : 'Reproductor local HTML5 con subtítulos WebVTT'}
                  </span>
                  <span className="mono">
                    Escena {activeScene.numero}/7 · {activeScene.codigoTiempo}
                  </span>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                  {hasValidYoutubeId && (
                    <button
                      type="button"
                      className="btn btn--ghost-dark btn--sm"
                      onClick={() =>
                        setPlayerMode((prev) => (prev === 'youtube' ? 'local' : 'youtube'))
                      }
                    >
                      {playerMode === 'youtube' ? (
                        <>
                          <Clapperboard size={14} aria-hidden="true" />
                          <span>Cambiar a respaldo local</span>
                        </>
                      ) : (
                        <>
                          <Youtube size={14} aria-hidden="true" />
                          <span>Ver en YouTube</span>
                        </>
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    className="btn btn--ghost-dark btn--sm"
                    aria-expanded={showYoutubeTool}
                    onClick={() => setShowYoutubeTool((prev) => !prev)}
                  >
                    <Youtube size={14} aria-hidden="true" />
                    <span>{showYoutubeTool ? 'Ocultar ID YouTube' : 'Previsualizar ID YouTube'}</span>
                  </button>
                </div>
              </div>

              {showYoutubeTool && (
                <form className="youtube-preview-form" onSubmit={handleApplyYoutubePreview}>
                  <label htmlFor={ytInputId}>
                    ID de vídeo de YouTube (11 caracteres, para prueba previa a editar{' '}
                    <code>src/data/video.ts</code>)
                    <input
                      id={ytInputId}
                      type="text"
                      value={inputYoutubeId}
                      onChange={(e) => setInputYoutubeId(e.target.value)}
                      placeholder="Ej.: dQw4w9WgXcQ"
                      maxLength={11}
                    />
                  </label>
                  <button type="submit" className="btn btn--bronze btn--sm">
                    Aplicar vista YouTube
                  </button>
                  {youtubeInputError && (
                    <p
                      role="alert"
                      style={{
                        width: '100%',
                        color: '#f5b3a6',
                        fontSize: 'var(--text-xs)',
                      }}
                    >
                      {youtubeInputError}
                    </p>
                  )}
                </form>
              )}
            </div>

            <details className="transcript-details">
              <summary>
                Leer transcripción íntegra accesible ({DOCUMENTAL_VIDEO.palabrasEscritasTotal}{' '}
                palabras escritas · {DOCUMENTAL_VIDEO.duracionFormato})
              </summary>
              <div className="transcript-body">
                {DOCUMENTAL_VIDEO.escenas.map((escena) => (
                  <div key={escena.numero} className="transcript-entry">
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
                      <span className="mono" style={{ color: '#e2b774', fontSize: 'var(--text-xs)' }}>
                        [{escena.codigoTiempo}] Escena {escena.numero} — {escena.tituloCartela}
                      </span>
                      <span
                        className={
                          escena.esRecreacionArtistica
                            ? 'badge badge--artistic'
                            : 'badge badge--cartographic'
                        }
                        style={
                          !escena.esRecreacionArtistica
                            ? { background: 'rgba(176,204,232,0.18)', color: '#d7e6f5', borderColor: 'rgba(176,204,232,0.4)' }
                            : undefined
                        }
                      >
                        {escena.esRecreacionArtistica
                          ? 'Recreación artística'
                          : 'Mapa cartográfico real'}
                      </span>
                    </div>
                    <p style={{ fontSize: 'var(--text-sm)', color: '#f7f3ea' }}>
                      «{escena.vozEnOff}»
                    </p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--ink-on-dark-muted)' }}>
                      Atribuciones en pantalla: {escena.atribucionesPantalla}
                    </p>
                  </div>
                ))}
              </div>
            </details>
          </div>

          <aside aria-label="Desglose interactivo de las 7 escenas del documental">
            <div style={{ marginBottom: '0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <h3 style={{ color: '#f7f3ea', fontSize: '1.45rem' }}>
                Desglose por escenas ({DOCUMENTAL_VIDEO.escenas.length})
              </h3>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-on-dark-muted)' }}>
                Pulsa una escena para situar el reproductor
              </span>
            </div>

            <div className="scenes-list">
              {DOCUMENTAL_VIDEO.escenas.map((escena) => {
                const isCurrent = escena.numero === activeSceneNum;
                const previewPath =
                  (escena as { imagenPreviewPath?: string }).imagenPreviewPath ??
                  SCENE_PREVIEW_FALLBACK[escena.numero];
                return (
                  <button
                    key={escena.numero}
                    type="button"
                    className="scene-card"
                    aria-current={isCurrent ? 'true' : undefined}
                    onClick={() => handleSelectScene(escena.numero, escena.tiempoInicioSeg)}
                  >
                    {previewPath && (
                      <div className="scene-card-thumb">
                        <img
                          src={assetUrl(previewPath)}
                          alt={`${escena.tituloCartela} — ${
                            escena.esRecreacionArtistica
                              ? 'Recreación artística'
                              : 'Cartografía real'
                          }`}
                          width={320}
                          height={180}
                          loading="lazy"
                          decoding="async"
                        />
                        <span
                          className={
                            escena.esRecreacionArtistica
                              ? 'badge badge--artistic scene-thumb-badge'
                              : 'badge scene-thumb-badge scene-thumb-badge--map'
                          }
                        >
                          {escena.esRecreacionArtistica ? (
                            <>
                              <Sparkles size={11} aria-hidden="true" />
                              Recreación artística
                            </>
                          ) : (
                            <>
                              <Map size={11} aria-hidden="true" />
                              Cartografía real
                            </>
                          )}
                        </span>
                      </div>
                    )}

                    <div className="scene-card-head">
                      <span className="mono" style={{ fontSize: '0.74rem', color: '#e2b774' }}>
                        <Play size={11} style={{ display: 'inline', marginRight: '0.25rem' }} aria-hidden="true" />
                        Escena {escena.numero} · {escena.codigoTiempo}
                      </span>

                      {escena.esRecreacionArtistica ? (
                        <span className="badge badge--artistic">
                          <Sparkles size={11} aria-hidden="true" />
                          Recreación artística
                        </span>
                      ) : (
                        <span
                          className="badge"
                          style={{
                            background: 'rgba(176, 204, 232, 0.16)',
                            color: '#d9e8f7',
                            borderColor: 'rgba(176, 204, 232, 0.38)',
                          }}
                        >
                          <Map size={11} aria-hidden="true" />
                          Cartografía real
                        </span>
                      )}
                    </div>

                    <div className="scene-card-title">{escena.tituloCartela}</div>
                    <div className="scene-card-sub">{escena.subtituloEpoca}</div>
                    <p className="scene-card-desc">{escena.descripcionVisual}</p>
                    <ul className="scene-sources-list">
                      {escena.respaldoArchivistico.map((fuente) => (
                        <li key={fuente}>{fuente}</li>
                      ))}
                    </ul>
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
