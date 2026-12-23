import { useId, useMemo, useState } from 'react';
import { ExternalLink, FileWarning, Lock, Unlock } from 'lucide-react';
import { ARCHIVO_DOCUMENTAL, CATEGORIAS_ARCHIVO, LAGUNAS_DOCUMENTALES } from '../data';
import type { CategoriaEntradaArchivo } from '../data';

export function ArchiveCatalog() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoriaEntradaArchivo | 'todas'>('todas');
  const searchInputId = useId();

  const categoryLabels = useMemo(() => {
    const map = new Map<CategoriaEntradaArchivo, string>();
    for (const c of CATEGORIAS_ARCHIVO) {
      map.set(c.id, c.label);
    }
    return map;
  }, []);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('es-ES');
    return ARCHIVO_DOCUMENTAL.filter((entry) => {
      if (selectedCategory !== 'todas' && entry.categoria !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        entry.titulo,
        entry.autorOInstitucion,
        entry.anio,
        entry.descripcion,
        entry.signatura ?? '',
      ]
        .join(' ')
        .toLocaleLowerCase('es-ES');
      return haystack.includes(q);
    });
  }, [searchQuery, selectedCategory]);

  return (
    <section id="archivo" className="section-band section-band--paper below-fold-section">
      <div className="container">
        <div className="section-header">
          <p className="section-eyebrow">
            Catálogo documental y transparencia archivística · {ARCHIVO_DOCUMENTAL.length} fuentes
          </p>
          <h2 className="section-title">Archivo, Bibliografía y Lagunas Declaradas</h2>
          <p className="section-lead">
            Índice consultable de las {ARCHIVO_DOCUMENTAL.length} fuentes primarias, normativas,
            estudios académicos, archivos y conjuntos cartográficos que respaldan este portal,
            junto con el registro explícito de lagunas documentales aún pendientes de consulta
            presencial.
          </p>
        </div>

        <div className="archive-controls">
          <div className="search-field">
            <label htmlFor={searchInputId}>Buscar en fuentes, signaturas y autores</label>
            <input
              id={searchInputId}
              type="search"
              className="search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ej.: Becerro, 1507, Siloé, AGS, INE, Madoz…"
            />
          </div>

          <div className="chip-group" role="group" aria-label="Filtrar fuentes por categoría">
            <button
              type="button"
              className="filter-chip"
              aria-pressed={selectedCategory === 'todas'}
              onClick={() => setSelectedCategory('todas')}
            >
              Todas ({ARCHIVO_DOCUMENTAL.length})
            </button>
            {CATEGORIAS_ARCHIVO.map((cat) => {
              const count = ARCHIVO_DOCUMENTAL.filter((e) => e.categoria === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  className="filter-chip"
                  aria-pressed={selectedCategory === cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                >
                  {cat.label} ({count})
                </button>
              );
            })}
          </div>
        </div>

        <p
          role="status"
          aria-live="polite"
          style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)', marginBottom: '1rem' }}
        >
          Mostrando <strong className="mono">{filteredEntries.length}</strong> de{' '}
          <strong className="mono">{ARCHIVO_DOCUMENTAL.length}</strong> entradas verificadas.
        </p>

        {filteredEntries.length > 0 ? (
          <div className="archive-list">
            {filteredEntries.map((entry) => (
              <article key={entry.id} className="archive-entry-card">
                <div className="archive-entry-meta">
                  <span className="badge badge--cartographic">
                    {categoryLabels.get(entry.categoria) ?? entry.categoria}
                  </span>
                  <span className="mono">{entry.anio}</span>
                  <span
                    className={`badge ${entry.accesoAbierto ? 'badge--verified' : 'badge--gap'}`}
                  >
                    {entry.accesoAbierto ? (
                      <>
                        <Unlock size={11} aria-hidden="true" />
                        Acceso abierto
                      </>
                    ) : (
                      <>
                        <Lock size={11} aria-hidden="true" />
                        Consulta presencial / restringida
                      </>
                    )}
                  </span>
                </div>

                <h3>{entry.titulo}</h3>

                <p style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--ink-secondary)' }}>
                  {entry.autorOInstitucion}
                </p>

                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)' }}>
                  {entry.descripcion}
                </p>

                {entry.signatura && (
                  <p className="mono" style={{ fontSize: '0.73rem', color: 'var(--ink-muted)' }}>
                    Signatura / ref.: {entry.signatura}
                  </p>
                )}

                {entry.notaAcceso && (
                  <p style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
                    {entry.notaAcceso}
                  </p>
                )}

                {entry.url && (
                  <div style={{ marginTop: 'auto', paddingTop: '0.35rem' }}>
                    <a
                      href={entry.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn--secondary btn--sm"
                    >
                      <ExternalLink size={13} aria-hidden="true" />
                      <span>{entry.urlEtiqueta ?? 'Consultar fuente'}</span>
                    </a>
                  </div>
                )}
              </article>
            ))}
          </div>
        ) : (
          <div className="editorial-callout" style={{ marginBottom: '2.5rem' }}>
            No hay entradas que coincidan con «{searchQuery}» en la categoría seleccionada.
          </div>
        )}

        {/* Tabla destacada de Lagunas documentales declaradas */}
        <div style={{ display: 'grid', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <FileWarning size={22} color="var(--accent-terracotta)" aria-hidden="true" />
            <div>
              <h3 style={{ fontSize: 'var(--text-xl)' }}>
                Lagunas documentales declaradas ({LAGUNAS_DOCUMENTALES.length})
              </h3>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)' }}>
                Principio de rigor histórico: lo que no ha podido compulsarse en fuente primaria
                abierta se declara abiertamente sin suplirlo con conjeturas.
              </p>
            </div>
          </div>

          <div className="table-scroll">
            <table className="data-table">
              <caption>
                Registro explícito de lagunas documentales y archivos recomendados para consulta
                primaria
              </caption>
              <thead>
                <tr>
                  <th scope="col">Ámbito histórico</th>
                  <th scope="col">Extremo no verificado en abierto</th>
                  <th scope="col">Archivo o fuente recomendada</th>
                </tr>
              </thead>
              <tbody>
                {LAGUNAS_DOCUMENTALES.map((laguna) => (
                  <tr key={laguna.id}>
                    <th scope="row">{laguna.ambito}</th>
                    <td>{laguna.extremoNoVerificado}</td>
                    <td>{laguna.archivoRecomendado}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
