import { RESUMEN_VILLA } from '../data';
import { formatCoords } from './assetUrl';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h2 className="footer-heading">
              {RESUMEN_VILLA.nombreOficial} ({RESUMEN_VILLA.provincia})
            </h2>
            <p style={{ fontSize: 'var(--text-xs)', lineHeight: 1.65 }}>
              Portal editorial estático dedicado a la historia documentada, el patrimonio monumental y
              la memoria territorial de la villa de {RESUMEN_VILLA.nombreOficial} (código INE{' '}
              <span className="mono">{RESUMEN_VILLA.codigoIne}</span>,{' '}
              <span className="mono">
                {formatCoords(RESUMEN_VILLA.coordenadasIglesia.lat, RESUMEN_VILLA.coordenadasIglesia.lon)}
              </span>
              ). Todo el contenido textual, cronológico y biográfico procede de fuentes primarias,
              registros oficiales y bibliografía académica contrastada.
            </p>
          </div>

          <div>
            <h2 className="footer-heading">Criterio de veracidad visual</h2>
            <ul className="footer-list">
              <li>
                Las fotografías históricas y arquitectónicas del archivo son obras reales publicadas en
                Wikimedia Commons con su autoría y licencia explícitas.
              </li>
              <li>
                Toda vista 3D interactiva (mapa volumétrico y maquetas arquitectónicas) y las láminas
                narrativas del documental llevan la etiqueta permanente{' '}
                <strong style={{ color: '#f9dca8' }}>«Recreación artística»</strong>.
              </li>
              <li>
                Las lagunas documentales no resueltas en abierto se declaran explícitamente en el
                catálogo de archivo.
              </li>
            </ul>
          </div>

          <div>
            <h2 className="footer-heading">Atribuciones cartográficas y datos</h2>
            <ul className="footer-list">
              <li>
                Cartografía vectorial:{' '}
                <a
                  href="https://www.openstreetmap.org/copyright"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  © OpenStreetMap contributors (ODbL 1.0)
                </a>
              </li>
              <li>
                Altimetría DEM:{' '}
                <a href="https://open-meteo.com/en/docs/elevation-api" target="_blank" rel="noopener noreferrer">
                  Copernicus DEM GLO-90 vía Open-Meteo (CC BY 4.0)
                </a>
              </li>
              <li>
                Altitud oficial y demografía: IGN (MDT5) · INE Padrón municipal continuo (1-I-2026,
                Tabla 2862)
              </li>
              <li>
                Patrimonio y registros: Junta de Castilla y León (ficha 3319), BOE (1931, 1949, 2008) y
                Wikidata ({RESUMEN_VILLA.wikidataMunicipio})
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            Edición digital estática · Español de España · Compatible con GitHub Pages
          </span>
          <a href="#inicio" style={{ color: '#f9dca8' }}>
            Volver al inicio ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
