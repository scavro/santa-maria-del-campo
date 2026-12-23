import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { RESUMEN_VILLA } from '../data';
import { assetUrl } from './assetUrl';

const NAV_ITEMS = [
  { href: '#explorador-3d', label: 'Explorador 3D' },
  { href: '#documental', label: 'Documental' },
  { href: '#historia', label: 'Historia y demografía' },
  { href: '#patrimonio', label: 'Patrimonio y archivo visual' },
  { href: '#personajes', label: 'Personajes' },
  { href: '#archivo', label: 'Archivo y lagunas' },
] as const;

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <a href="#inicio" className="brand-link">
          <img
            src={assetUrl('assets/archivo/escudo-villa.svg')}
            alt={`Escudo heráldico de ${RESUMEN_VILLA.nombreOficial}`}
            width={512}
            height={894}
            className="brand-shield"
          />
          <span className="brand-text">
            <span className="brand-title">{RESUMEN_VILLA.nombreOficial}</span>
            <span className="brand-subtitle">
              {RESUMEN_VILLA.provincia} · Archivo histórico y 3D
            </span>
          </span>
        </a>

        <nav className="main-nav" aria-label="Navegación principal">
          {NAV_ITEMS.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <button
          type="button"
          className="mobile-menu-btn"
          aria-expanded={menuOpen}
          aria-controls="navegacion-movil"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          <span>{menuOpen ? 'Cerrar' : 'Secciones'}</span>
        </button>
      </div>

      {menuOpen && (
        <nav
          id="navegacion-movil"
          className="mobile-nav-panel"
          aria-label="Navegación principal móvil"
        >
          <ul className="mobile-nav-list">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a href={item.href} onClick={() => setMenuOpen(false)}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
