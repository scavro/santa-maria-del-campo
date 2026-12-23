import { AlertCircle, Crown, Hammer, UserCheck } from 'lucide-react';
import {
  ARTIFICES_PATRIMONIO,
  DESAMBIGUACIONES,
  NOTA_CONTRASTE_RAH,
  PERSONAJES_NACIDOS,
  PERSONAJES_VISITANTES,
} from '../data';
import type { PersonajeHistorico } from '../data';

function FigureGrid({ items }: { items: readonly PersonajeHistorico[] }) {
  return (
    <div className="figures-grid">
      {items.map((p) => (
        <article key={p.id} className="figure-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
              {p.fechas}
            </span>
            <span
              className={`badge ${
                p.tipoEvidencia === 'verificado' ? 'badge--verified' : 'badge--hypothesis'
              }`}
            >
              {p.tipoEvidencia === 'verificado' ? 'Verificado' : 'Atribución contrastada'}
            </span>
          </div>
          <h4>{p.nombre}</h4>
          <p className="figure-role">{p.rol}</p>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)' }}>{p.vinculoVilla}</p>
          <p style={{ fontSize: '0.75rem', color: 'var(--ink-muted)', marginTop: 'auto' }}>
            <strong>Fuente:</strong> {p.fuente}
          </p>
        </article>
      ))}
    </div>
  );
}

export function FiguresSection() {
  return (
    <section id="personajes" className="section-band section-band--limestone below-fold-section">
      <div className="container">
        <div className="section-header">
          <p className="section-eyebrow">Prosopografía e historia social contrastada</p>
          <h2 className="section-title">Personajes Históricos, Visitantes y Artífices</h2>
          <p className="section-lead">
            Nómina estrictamente depurada de naturales documentados, protagonistas políticos y
            militares vinculados a la villa, y maestros que levantaron su patrimonio artístico.
          </p>
        </div>

        <div className="editorial-callout" style={{ marginBottom: '2rem' }}>
          <strong>Contraste en el Diccionario Biográfico Español (RAH):</strong> {NOTA_CONTRASTE_RAH}
        </div>

        <div className="figures-group">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <UserCheck size={20} color="var(--accent-bronze-strong)" aria-hidden="true" />
            <h3 style={{ fontSize: 'var(--text-xl)' }}>
              Naturales verificados de Santa María del Campo ({PERSONAJES_NACIDOS.length})
            </h3>
          </div>
          <FigureGrid items={PERSONAJES_NACIDOS} />
        </div>

        <div className="figures-group">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <Crown size={20} color="var(--accent-terracotta)" aria-hidden="true" />
            <h3 style={{ fontSize: 'var(--text-xl)' }}>
              Visitantes regios, políticos, militares y mecenas ({PERSONAJES_VISITANTES.length})
            </h3>
          </div>
          <FigureGrid items={PERSONAJES_VISITANTES} />
        </div>

        <div className="figures-group">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <Hammer size={20} color="var(--accent-slate)" aria-hidden="true" />
            <h3 style={{ fontSize: 'var(--text-xl)' }}>
              Artífices y maestros del patrimonio ({ARTIFICES_PATRIMONIO.length})
            </h3>
          </div>
          <FigureGrid items={ARTIFICES_PATRIMONIO} />
        </div>

        <aside
          aria-label="Desambiguaciones históricas obligatorias"
          style={{
            marginTop: '2.5rem',
            padding: '1.35rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-paper)',
            border: '1px solid rgba(139, 58, 43, 0.3)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', marginBottom: '0.85rem' }}>
            <AlertCircle size={20} color="var(--accent-terracotta)" aria-hidden="true" />
            <h3 style={{ fontSize: '1.45rem' }}>
              Desambiguaciones críticas (errores frecuentes descartados)
            </h3>
          </div>
          <div className="disambiguation-grid">
            {DESAMBIGUACIONES.map((item) => (
              <article key={item.id} className="disambiguation-card">
                <h4 style={{ fontSize: '1.18rem', color: 'var(--accent-terracotta)' }}>
                  {item.sujeto}
                </h4>
                <p style={{ fontSize: 'var(--text-xs)' }}>
                  <strong>Adscripción real:</strong> {item.adscripcionReal}
                </p>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)' }}>
                  <strong>Confusión frecuente:</strong> {item.confusionFrecuente}
                </p>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)' }}>
                  {item.aclaracionVerificada}
                </p>
              </article>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
}
