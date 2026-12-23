import { useMemo, useState } from 'react';
import {
  CAPITULOS_HISTORIA,
  COMPARATIVA_BEHETRIAS_1352,
  CRONOLOGIA,
  EPOCAS_HISTORIA,
} from '../data';
import type { EpocaId, TipoEvidenciaHistorica } from '../data';
import { DemographyChart } from './DemographyChart';

const EVIDENCIA_META: Record<TipoEvidenciaHistorica, { label: string; badgeClass: string }> = {
  verificado: { label: 'Verificado', badgeClass: 'badge--verified' },
  'hipotesis-academica': { label: 'Hipótesis académica', badgeClass: 'badge--hypothesis' },
  'tradicion-no-probada': { label: 'Tradición no probada', badgeClass: 'badge--tradition' },
  'laguna-documental': { label: 'Laguna documental', badgeClass: 'badge--gap' },
};

export function HistorySection() {
  const [selectedChapterId, setSelectedChapterId] = useState(CAPITULOS_HISTORIA[0].id);
  const [timelineEpoch, setTimelineEpoch] = useState<EpocaId | 'todas'>('todas');

  const activeChapter = useMemo(
    () => CAPITULOS_HISTORIA.find((c) => c.id === selectedChapterId) ?? CAPITULOS_HISTORIA[0],
    [selectedChapterId],
  );

  const filteredTimeline = useMemo(() => {
    if (timelineEpoch === 'todas') return CRONOLOGIA;
    return CRONOLOGIA.filter((item) => item.epoca === timelineEpoch);
  }, [timelineEpoch]);

  return (
    <section id="historia" className="section-band below-fold-section">
      <div className="container" style={{ display: 'grid', gap: '3rem' }}>
        <div>
          <div className="section-header">
            <p className="section-eyebrow">Estudio histórico verificado · Siglos IX al XXI</p>
            <h2 className="section-title">Historia, Behetrías y Evolución Demográfica</h2>
            <p className="section-lead">
              Recorrido documentado desde la repoblación anónima en el alfoz de Muñó y el liderazgo
              fiscal en el Becerro de las Behetrías (1352) hasta la Corte de Juana I (1507), la
              resistencia antiseñorial de 1608 y el padrón de 2026.
            </p>
          </div>

          <div className="history-layout">
            <nav className="chapter-nav" aria-label="Capítulos de historia de la villa">
              {CAPITULOS_HISTORIA.map((cap) => (
                <button
                  key={cap.id}
                  type="button"
                  className="chapter-nav-btn"
                  aria-current={cap.id === activeChapter.id ? 'true' : undefined}
                  onClick={() => setSelectedChapterId(cap.id)}
                >
                  <span className="chapter-nav-num">
                    Capítulo {cap.numero} · {cap.periodo}
                  </span>
                  <span className="chapter-nav-title">{cap.titulo}</span>
                </button>
              ))}
            </nav>

            <article className="chapter-article" aria-live="polite">
              <header style={{ display: 'grid', gap: '0.45rem' }}>
                <span className="mono" style={{ fontSize: 'var(--text-xs)', color: 'var(--accent-bronze-strong)' }}>
                  Capítulo {activeChapter.numero} · {activeChapter.periodo}
                </span>
                <h3 className="chapter-heading">{activeChapter.titulo}</h3>
                <p style={{ fontSize: 'var(--text-base)', color: 'var(--ink-muted)', fontStyle: 'italic' }}>
                  {activeChapter.subtitulo}
                </p>
                <p style={{ fontSize: 'var(--text-base)', color: 'var(--ink-secondary)' }}>
                  {activeChapter.resumen}
                </p>
              </header>

              {activeChapter.secciones.map((sec) => (
                <section key={sec.subtitulo} className="chapter-sub-section">
                  <h4>{sec.subtitulo}</h4>
                  {sec.parrafos.map((p, idx) => (
                    <p key={idx} style={{ color: 'var(--ink-secondary)' }}>
                      {p}
                    </p>
                  ))}
                  {sec.destacado && (
                    <blockquote className="chapter-pullquote">{sec.destacado}</blockquote>
                  )}
                </section>
              ))}

              <div style={{ display: 'grid', gap: '0.55rem' }}>
                <h4 style={{ fontSize: '1.15rem' }}>Hechos clave documentados</h4>
                <ul className="key-facts-list">
                  {activeChapter.hechosClave.map((hecho) => (
                    <li key={hecho}>{hecho}</li>
                  ))}
                </ul>
              </div>

              {activeChapter.notaCritica && (
                <div className="editorial-callout">
                  <strong>Nota crítica de verificación:</strong> {activeChapter.notaCritica}
                </div>
              )}

              <footer
                style={{
                  borderTop: '1px solid var(--border-subtle)',
                  paddingTop: '0.85rem',
                  fontSize: 'var(--text-xs)',
                  color: 'var(--ink-muted)',
                }}
              >
                <strong>Fuentes del capítulo:</strong> {activeChapter.fuentes.join(' · ')}
              </footer>
            </article>
          </div>
        </div>

        {/* Tabla semántica: Comparativa fiscal del Libro Becerro de las Behetrías (1352) */}
        <div style={{ display: 'grid', gap: '1rem' }}>
          <div style={{ display: 'grid', gap: '0.4rem', maxWidth: '52rem' }}>
            <p className="section-eyebrow">Merindad de Candemuñó · Año 1352</p>
            <h3 style={{ fontSize: 'var(--text-xl)' }}>
              Comparativa fiscal en el Libro Becerro de las Behetrías
            </h3>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)' }}>
              Fuente: {COMPARATIVA_BEHETRIAS_1352.fuente}. Señor efectivo:{' '}
              <strong>{COMPARATIVA_BEHETRIAS_1352.senorEfectivo}</strong>.{' '}
              {COMPARATIVA_BEHETRIAS_1352.derechosDiviseros}
            </p>
          </div>

          <div className="table-scroll">
            <table className="data-table">
              <caption>
                Tributos comparados de Santa María del Campo y localidades vecinas en la{' '}
                {COMPARATIVA_BEHETRIAS_1352.merindad} (1352)
              </caption>
              <thead>
                <tr>
                  <th scope="col">Grafía en 1352</th>
                  <th scope="col">Localidad actual</th>
                  <th scope="col">Condición jurídica</th>
                  <th scope="col" className="num-col">Martiniega al rey</th>
                  <th scope="col">Infurción y derechos al señor</th>
                </tr>
              </thead>
              <tbody>
                {COMPARATIVA_BEHETRIAS_1352.filas.map((fila) => (
                  <tr
                    key={fila.localidad1352}
                    className={fila.esSantaMariaDelCampo ? 'row-highlight' : undefined}
                  >
                    <th scope="row">{fila.localidad1352}</th>
                    <td>{fila.nombreActual}</td>
                    <td>{fila.condicionJuridica}</td>
                    <td className="num-col">{fila.martiniegaTexto}</td>
                    <td>{fila.infurcion}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="editorial-callout" style={{ fontSize: 'var(--text-xs)' }}>
            <strong>Lectura institucional:</strong> {COMPARATIVA_BEHETRIAS_1352.notaMetodologica}
          </div>

          <details
            style={{
              background: 'var(--bg-paper)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-sm)',
              padding: '0.85rem 1.05rem',
            }}
          >
            <summary style={{ cursor: 'pointer', fontWeight: 600, fontSize: 'var(--text-sm)' }}>
              Ver los {COMPARATIVA_BEHETRIAS_1352.diviserosSantaMaria.length} diviseros documentados
              en Santa María del Campo (fol. 186, 1352)
            </summary>
            <ol
              style={{
                marginTop: '0.85rem',
                paddingInlineStart: '1.3rem',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(17rem, 1fr))',
                gap: '0.45rem 1.25rem',
                fontSize: 'var(--text-xs)',
                color: 'var(--ink-secondary)',
              }}
            >
              {COMPARATIVA_BEHETRIAS_1352.diviserosSantaMaria.map((div) => (
                <li key={div.nombre}>
                  <strong>{div.nombre}</strong> — {div.nota}
                </li>
              ))}
            </ol>
          </details>
        </div>

        {/* Gráfico SVG + tabla demográfica INE */}
        <DemographyChart />

        {/* Cronología documentada filtrable por época */}
        <div>
          <div style={{ display: 'grid', gap: '0.65rem', marginBottom: '1rem' }}>
            <p className="section-eyebrow">Línea temporal con calificación de evidencia</p>
            <h3 style={{ fontSize: 'var(--text-xl)' }}>
              Cronología documentada ({filteredTimeline.length} hitos)
            </h3>
            <div className="chip-group" role="group" aria-label="Filtrar cronología por época">
              <button
                type="button"
                className="filter-chip"
                aria-pressed={timelineEpoch === 'todas'}
                onClick={() => setTimelineEpoch('todas')}
              >
                Todas las épocas ({CRONOLOGIA.length})
              </button>
              {EPOCAS_HISTORIA.map((ep) => (
                <button
                  key={ep.id}
                  type="button"
                  className="filter-chip"
                  aria-pressed={timelineEpoch === ep.id}
                  onClick={() => setTimelineEpoch(ep.id)}
                >
                  {ep.nombreCorto} · {ep.nombre.split(':')[0]}
                </button>
              ))}
            </div>
          </div>

          <div className="timeline-grid">
            {filteredTimeline.map((hito) => {
              const ev = EVIDENCIA_META[hito.tipoEvidencia];
              return (
                <article key={hito.id} className="timeline-item">
                  <div className="timeline-date">{hito.fechaMostrar}</div>
                  <div className="timeline-content">
                    <div className="timeline-title-row">
                      <h4>{hito.titulo}</h4>
                      <span className={`badge ${ev.badgeClass}`}>{ev.label}</span>
                    </div>
                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)' }}>
                      {hito.descripcion}
                    </p>
                    <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)' }}>
                      <strong>Fuente:</strong> {hito.fuente}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
