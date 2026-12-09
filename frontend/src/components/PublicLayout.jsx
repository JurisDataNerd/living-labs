import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Menu, Search, X } from 'lucide-react';
import { CampusLogoStrip } from './CampusLogos';

const dropdownMenus = [
  {
    id: 'publikasi',
    label: 'Publikasi',
    paths: ['/reports', '/programs', '/presentations'],
    items: [
      { to: '/reports', label: 'Laporan' },
      { to: '/programs', label: 'Program Kerja' },
      { to: '/presentations', label: 'Presentasi' },
    ],
  },
  {
    id: 'media',
    label: 'Media',
    paths: ['/gallery', '/videos'],
    items: [
      { to: '/gallery', label: 'Galeri Foto' },
      { to: '/videos', label: 'Video' },
    ],
  },
];

const allLinks = [
  { to: '/', label: 'Beranda' },
  { to: '/groups', label: 'Kelompok' },
  { to: '/reports', label: 'Laporan' },
  { to: '/programs', label: 'Program Kerja' },
  { to: '/presentations', label: 'Presentasi' },
  { to: '/gallery', label: 'Galeri Foto' },
  { to: '/videos', label: 'Video' },
  { to: '/about', label: 'Tentang' },
];

export default function PublicLayout() {
  const [query, setQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const navRef = useRef(null);
  const searchInputRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setOpenDropdown(null);
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      setMobileOpen(false);
      setSearchOpen(false);
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    }
  };

  return (
    <div className="public-shell">
      <header className="public-header" ref={navRef}>
        <div className="public-header-inner">
          <Link to="/" className="public-brand">
            <CampusLogoStrip size="sm" compact />
            <span className="public-brand-title">Living Labs</span>
          </Link>

          <nav className="public-nav-desktop" aria-label="Navigasi Utama">
            <NavLink
              to="/"
              end
              className={({ isActive }) => `public-nav-link${isActive ? ' active' : ''}`}
            >
              Beranda
            </NavLink>

            <NavLink
              to="/groups"
              className={({ isActive }) => `public-nav-link${isActive ? ' active' : ''}`}
            >
              Kelompok
            </NavLink>

            {dropdownMenus.map((group) => {
              const isGroupActive = group.paths.some((p) => location.pathname.startsWith(p));
              const isOpen = openDropdown === group.id;

              return (
                <div key={group.id} className="public-nav-dropdown">
                  <button
                    type="button"
                    className={`public-nav-link public-nav-trigger${isGroupActive ? ' active' : ''}`}
                    aria-expanded={isOpen}
                    onClick={() => setOpenDropdown(isOpen ? null : group.id)}
                  >
                    <span>{group.label}</span>
                    <ChevronDown size={14} style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s ease' }} />
                  </button>

                  {isOpen && (
                    <div className="public-dropdown-menu">
                      {group.items.map((item) => (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          className={({ isActive }) => `public-dropdown-item${isActive ? ' active' : ''}`}
                        >
                          {item.label}
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            <NavLink
              to="/about"
              className={({ isActive }) => `public-nav-link${isActive ? ' active' : ''}`}
            >
              Tentang
            </NavLink>
          </nav>

          <div className="public-header-actions">
            {searchOpen ? (
              <form onSubmit={handleSearch} className="public-search-form">
                <input
                  ref={searchInputRef}
                  type="search"
                  className="form-control public-search-input"
                  placeholder="Cari laporan, program..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <button
                  type="button"
                  aria-label="Tutup pencarian"
                  className="public-search-close"
                  onClick={() => setSearchOpen(false)}
                >
                  <X size={14} />
                </button>
              </form>
            ) : (
              <button
                type="button"
                className="btn btn-secondary btn-sm public-search-toggle"
                aria-label="Buka pencarian"
                onClick={() => setSearchOpen(true)}
              >
                <Search size={15} />
              </button>
            )}

            <Link to="/admin" className="btn btn-primary btn-sm" style={{ whiteSpace: 'nowrap' }}>
              Masuk
            </Link>

            <button
              type="button"
              className="btn btn-secondary btn-sm public-menu-toggle"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Menu Navigasi"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="public-nav-mobile">
            <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.4rem' }}>
              <input
                type="search"
                className="form-control"
                placeholder="Cari laporan, program..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                style={{ height: '38px', fontSize: '0.85rem' }}
              />
              <button type="submit" className="btn btn-secondary btn-sm" aria-label="Cari">
                <Search size={16} />
              </button>
            </form>
            {allLinks.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                onClick={() => setMobileOpen(false)}
                style={({ isActive }) => ({
                  padding: '0.5rem 0.75rem',
                  borderRadius: '7px',
                  fontSize: '0.9rem',
                  fontWeight: isActive ? 600 : 500,
                  background: isActive ? 'var(--brand-soft)' : 'transparent',
                  color: isActive ? 'var(--brand-primary)' : 'var(--text-secondary)',
                })}
              >
                {label}
              </NavLink>
            ))}
          </div>
        )}
      </header>

      <main className="public-main">
        <Outlet />
      </main>

      <footer className="public-footer">
        <div className="public-footer-grid">
          <div>
            <div style={{ fontWeight: 700, fontSize: '1.05rem', color: '#f8fafc', marginBottom: '0.6rem' }}>
              Konsorsium Living Labs Kampus
            </div>
            <p style={{ margin: '0 0 0.9rem', color: '#94a3b8', lineHeight: 1.6 }}>
              Arsip laporan, program kerja, dokumentasi, dan materi presentasi KKN UGM, UBN, UNU, dan UNPATTI.
            </p>
            <CampusLogoStrip size="md" showLabels dark />
          </div>

          <div>
            <div style={{ fontWeight: 700, color: '#f8fafc', marginBottom: '0.6rem' }}>Jelajahi Portal</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.4rem' }}>
              {allLinks.map(({ to, label }) => (
                <Link key={to} to={to} style={{ color: '#94a3b8' }}>
                  {label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <div style={{ fontWeight: 700, color: '#f8fafc', marginBottom: '0.6rem' }}>Akses Sistem</div>
            <p style={{ margin: '0 0 0.75rem', color: '#94a3b8', lineHeight: 1.55 }}>
              Masuk sebagai Administrator, Editor, Dosen Pembimbing, atau Mahasiswa.
            </p>
            <Link to="/admin/login" className="btn btn-primary btn-sm">
              Masuk ke Workspace
            </Link>
          </div>
        </div>

        <div className="public-footer-bottom">
          <div>© 2026 Konsorsium Living Labs Kampus • UGM, UBN, UNU &amp; UNPATTI</div>
        </div>
      </footer>
    </div>
  );
}
