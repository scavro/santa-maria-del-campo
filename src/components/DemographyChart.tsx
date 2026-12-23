import { useState } from 'react';
import { SERIE_DEMOGRAFICA } from '../data';

const SVG_W = 860;
const SVG_H = 330;
const PAD = { top: 28, right: 28, bottom: 48, left: 58 };

export function DemographyChart() {
  const [showTable, setShowTable] = useState(true);
  const serie = SERIE_DEMOGRAFICA.serieIne;

  const minYear = serie[0].anio;
  const maxYear = serie[serie.length - 1].anio;
  const maxVal = 1600;

  const plotW = SVG_W - PAD.left - PAD.right;
  const plotH = SVG_H - PAD.top - PAD.bottom;

  const xScale = (anio: number) => PAD.left + ((anio - minYear) / (maxYear - minYear)) * plotW;
  const yScale = (val: number) => PAD.top + plotH - (val / maxVal) * plotH;

  // Línea principal combinada: población de derecho cuando consta, o de hecho si no existe dato de derecho (1857, 1860)
  const derechoPoints = serie
    .filter((d) => d.poblacionDerecho !== null)
    .map((d) => ({ anio: d.anio, val: d.poblacionDerecho as number, nota: d.nota }));

  const hechoPoints = serie
    .filter((d) => d.poblacionHecho !== null)
    .map((d) => ({ anio: d.anio, val: d.poblacionHecho as number, nota: d.nota }));

  const toPath = (pts: ReadonlyArray<{ anio: number; val: number }>) =>
    pts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${xScale(p.anio).toFixed(1)} ${yScale(p.val).toFixed(1)}`)
      .join(' ');

  const derechoPath = toPath(derechoPoints);
  const hechoPath = toPath(hechoPoints);

  const areaPath =
    derechoPoints.length > 1
      ? `${derechoPath} L ${xScale(derechoPoints[derechoPoints.length - 1].anio).toFixed(1)} ${(
          PAD.top + plotH
        ).toFixed(1)} L ${xScale(derechoPoints[0].anio).toFixed(1)} ${(PAD.top + plotH).toFixed(1)} Z`
      : '';

  const yTicks = [0, 400, 800, 1200, 1600];
  const xTicks = [1842, 1860, 1887, 1900, 1920, 1940, 1960, 1981, 2001, 2026];

  return (
    <div className="demography-card">
      <div style={{ display: 'grid', gap: '0.5rem' }}>
        <p className="section-eyebrow">Demografía histórica y estadística (1528–2026)</p>
        <h3 style={{ fontSize: 'var(--text-xl)' }}>
          Evolución demográfica verificada de Santa María del Campo
        </h3>
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)' }}>
          {SERIE_DEMOGRAFICA.resumenTendencia}
        </p>
        <div className="editorial-callout" style={{ fontSize: 'var(--text-xs)' }}>
          <strong>Nota metodológica:</strong> {SERIE_DEMOGRAFICA.notaMetodologica}
        </div>
      </div>

      {/* Hitos preestadísticos 1528–1846 */}
      <div>
        <h4 style={{ fontSize: '1.2rem', marginBottom: '0.65rem' }}>
          Recuentos preestadísticos verificados (1528–1846)
        </h4>
        <div className="prestat-grid">
          {SERIE_DEMOGRAFICA.preestadisticos.map((hito) => (
            <article key={hito.anioMostrar} className="prestat-card">
              <span className="mono" style={{ fontSize: 'var(--text-xs)', color: 'var(--accent-terracotta)' }}>
                {hito.anioMostrar}
              </span>
              <strong style={{ fontFamily: 'var(--font-serif)', fontSize: '1.22rem' }}>
                {hito.cifraVerificada}
              </strong>
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--ink-secondary)' }}>
                {hito.fuente}
              </span>
              <p style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>{hito.observaciones}</p>
            </article>
          ))}
        </div>
      </div>

      {/* Gráfico SVG INE 1842–2026 */}
      <div>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.75rem',
            marginBottom: '0.75rem',
          }}
        >
          <h4 style={{ fontSize: '1.22rem' }}>Serie censal y padronal INE (1842–2026)</h4>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', fontSize: 'var(--text-xs)' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <span
                aria-hidden="true"
                style={{
                  width: '1.1rem',
                  height: '3px',
                  background: 'var(--accent-terracotta)',
                  display: 'inline-block',
                }}
              />
              Población de derecho / Padrón
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <span
                aria-hidden="true"
                style={{
                  width: '1.1rem',
                  height: '0',
                  borderTop: '2.5px dashed var(--accent-slate)',
                  display: 'inline-block',
                }}
              />
              Población de hecho (1857–1991)
            </span>
          </div>
        </div>

        <div className="svg-chart-wrap">
          <svg
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            className="demography-svg"
            role="img"
            aria-label="Gráfico de evolución demográfica INE de Santa María del Campo entre 1842 y 2026: máximo de 1.454 habitantes de derecho en 1940 y 489 habitantes en 2026."
          >
            <defs>
              <linearGradient id="demogAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8b3a2b" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#8b3a2b" stopOpacity="0.02" />
              </linearGradient>
            </defs>

            {/* Rejilla horizontal */}
            {yTicks.map((tick) => {
              const y = yScale(tick);
              return (
                <g key={tick}>
                  <line
                    x1={PAD.left}
                    y1={y}
                    x2={SVG_W - PAD.right}
                    y2={y}
                    stroke="rgba(30,26,22,0.14)"
                    strokeDasharray={tick === 0 ? undefined : '3 4'}
                  />
                  <text
                    x={PAD.left - 10}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="11"
                    fontFamily="JetBrains Mono, monospace"
                    fill="#5b5246"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}

            {/* Marcas de años */}
            {xTicks.map((yr) => {
              const x = xScale(yr);
              return (
                <g key={yr}>
                  <line
                    x1={x}
                    y1={PAD.top + plotH}
                    x2={x}
                    y2={PAD.top + plotH + 6}
                    stroke="rgba(30,26,22,0.35)"
                  />
                  <text
                    x={x}
                    y={PAD.top + plotH + 22}
                    textAnchor="middle"
                    fontSize="11"
                    fontFamily="JetBrains Mono, monospace"
                    fill="#4a4238"
                  >
                    {yr}
                  </text>
                </g>
              );
            })}

            {/* Área y líneas */}
            {areaPath && <path d={areaPath} fill="url(#demogAreaGrad)" />}
            {hechoPath && (
              <path
                d={hechoPath}
                fill="none"
                stroke="#283747"
                strokeWidth="2.1"
                strokeDasharray="6 4"
              />
            )}
            {derechoPath && (
              <path d={derechoPath} fill="none" stroke="#8b3a2b" strokeWidth="2.7" />
            )}

            {/* Puntos clave de derecho */}
            {derechoPoints.map((pt) => {
              const cx = xScale(pt.anio);
              const cy = yScale(pt.val);
              const isHighlight = pt.anio === 1940 || pt.anio === 2026 || pt.anio === 1842;
              return (
                <g key={`d-${pt.anio}`}>
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isHighlight ? 4.8 : 3.1}
                    fill={isHighlight ? '#8b3a2b' : '#fcfbf7'}
                    stroke="#8b3a2b"
                    strokeWidth="2"
                  >
                    <title>{`${pt.anio}: ${pt.val} hab. (derecho/padrón)`}</title>
                  </circle>
                  {pt.anio === 1940 && (
                    <text
                      x={cx}
                      y={cy - 11}
                      textAnchor="middle"
                      fontSize="11.5"
                      fontWeight="600"
                      fontFamily="JetBrains Mono, monospace"
                      fill="#8b3a2b"
                    >
                      Máx. 1940: 1.454
                    </text>
                  )}
                  {pt.anio === 2026 && (
                    <text
                      x={cx - 6}
                      y={cy - 12}
                      textAnchor="end"
                      fontSize="11.5"
                      fontWeight="600"
                      fontFamily="JetBrains Mono, monospace"
                      fill="#1e1a16"
                    >
                      2026: 489
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        <div style={{ marginTop: '0.75rem' }}>
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            aria-expanded={showTable}
            onClick={() => setShowTable((prev) => !prev)}
          >
            {showTable ? 'Ocultar tabla completa INE (1842–2026)' : 'Mostrar tabla completa INE (1842–2026)'}
          </button>
        </div>

        {showTable && (
          <div className="table-scroll" style={{ marginTop: '0.85rem' }}>
            <table className="data-table">
              <caption>
                Serie demográfica completa del INE — Santa María del Campo (código 09350), 1842–2026
              </caption>
              <thead>
                <tr>
                  <th scope="col">Año</th>
                  <th scope="col">Fuente oficial</th>
                  <th scope="col" className="num-col">Pob. de hecho</th>
                  <th scope="col" className="num-col">Pob. de derecho / Padrón</th>
                  <th scope="col" className="num-col">Hogares</th>
                  <th scope="col">Observaciones verificadas</th>
                </tr>
              </thead>
              <tbody>
                {serie.map((fila) => (
                  <tr
                    key={fila.anio}
                    className={fila.anio === 1940 || fila.anio === 2026 ? 'row-highlight' : undefined}
                  >
                    <th scope="row" className="mono">
                      {fila.anio}
                    </th>
                    <td>{fila.tipoFuente}</td>
                    <td className="num-col">
                      {fila.poblacionHecho !== null ? fila.poblacionHecho.toLocaleString('es-ES') : '—'}
                    </td>
                    <td className="num-col">
                      {fila.poblacionDerecho !== null
                        ? fila.poblacionDerecho.toLocaleString('es-ES')
                        : '—'}
                    </td>
                    <td className="num-col">
                      {fila.hogares !== null ? fila.hogares.toLocaleString('es-ES') : '—'}
                    </td>
                    <td style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)' }}>
                      {fila.nota ??
                        (fila.hombres !== undefined && fila.mujeres !== undefined
                          ? `${fila.hombres} hombres · ${fila.mujeres} mujeres`
                          : '—')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
