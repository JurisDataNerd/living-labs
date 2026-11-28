import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { BookOpen, Menu, Search, X } from 'lucide-react';

const navLinks = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/about', label: 'Tentang' },
  { to: '/groups', label: 'Kelompok' },
  { to: '/reports', label: 'Laporan' },
  { to: '/programs', label: 'Program' },
  { to: '/gallery', label: 'Galeri' },
  { to: '/videos', label: 'Video' },
  { to: '/presentations', label: 'Presentasi' },
];

export default function PublicLayout() {
  const [query, setQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      setMobileOpen(false);
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    }
  };

  return (
    <div className="banda-public-shell">
      <header
        style={{
          background: 'rgba(255, 255, 255, 0.88)',
          backdropFilter: 'blur(14px)',
          borderBottom: '1px solid rgba(226, 232, 240, 0.8)',
          position: 'sticky',
          top: 0,
          zIndex: 40,
        }}
      >
        <div
          style={{
            maxWidth: '1240px',
            margin: '0 auto',
            padding: '0.8rem 1.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontWeight: 700, fontSize: '1.02rem', color: 'var(--text-primary)' }}>
            <span
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #0e7490 0%, #1d4ed8 60%, #d97706 100%)',
                color: '#fff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <BookOpen size={18} />
            </span>
            <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
              <span>Living Lab & Labsos</span>
              <span style={{ fontSize: '0.68rem', fontWeight: 600, color: '#0e7490', letterSpacing: '0.03em' }}>
                BANDA NEIRA • MALUKU
              </span>
            </span>
          </Link>

          <nav className="public-nav-desktop">
            {navLinks.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                style={({ isActive }) => ({
                  padding: '0.42rem 0.78rem',
                  borderRadius: '999px',
                  fontSize: '0.86rem',
                  fontWeight: isActive ? 600 : 500,
                  background: isActive ? '#e0f2fe' : 'transparent',
                  color: isActive ? '#0e7490' : 'var(--text-secondary)',
                })}
              >
                {label}
              </NavLink>
            ))}
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <form onSubmit={handleSearch} className="desktop-only" style={{ display: 'flex', alignItems: 'center', position: 'relative' }}>
              <input
                type="search"
                className="form-control"
                placeholder="Cari laporan, program..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                style={{ paddingRight: '2.2rem', height: '36px', width: '190px', fontSize: '0.84rem', borderRadius: '999px' }}
              />
              <button
                type="submit"
                aria-label="Cari"
                style={{
                  position: 'absolute',
                  right: '0.55rem',
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  display: 'flex',
                }}
              >
                <Search size={15} />
              </button>
            </form>
            <Link to="/admin" className="btn btn-primary btn-sm" style={{ borderRadius: '999px', paddingInline: '1rem', background: '#0e7490' }}>
              Masuk
            </Link>
            <button
              type="button"
              className="btn btn-secondary btn-sm mobile-only"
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
            {navLinks.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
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

      <main style={{ flex: 1, maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '1.75rem 1.25rem' }}>
        <Outlet />
      </main>

      <footer
        style={{
          background: 'var(--bg-sidebar)',
          color: '#cbd5e1',
          padding: '2.5rem 1.25rem 1.75rem',
          fontSize: '0.86rem',
          marginTop: '2rem',
        }}
      >
        <div
          style={{
            maxWidth: '1240px',
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1.75rem',
            paddingBottom: '1.75rem',
            borderBottom: '1px solid #1e293b',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontWeight: 700, fontSize: '1.02rem', color: '#f8fafc', marginBottom: '0.6rem' }}>
              <BookOpen size={18} style={{ color: '#60a5fa' }} />
              <span>Living Lab & Labsos</span>
            </div>
            <p style={{ margin: 0, color: '#94a3b8', lineHeight: 1.6 }}>
              Portal dokumentasi, publikasi program pengabdian masyarakat, dan diseminasi presentasi berbasis AI untuk kawasan Kepulauan Banda Neira, Maluku.
            </p>
          </div>

          <div>
            <div style={{ fontWeight: 700, color: '#f8fafc', marginBottom: '0.6rem' }}>Jelajahi Portal</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.4rem' }}>
              {navLinks.map(({ to, label }) => (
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

        <div style={{ maxWidth: '1240px', margin: '1.25rem auto 0', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.75rem', color: '#64748b', fontSize: '0.8rem' }}>
          <div>© 2026 Living Lab & Labsos • Banda Neira, Kepulauan Banda</div>
          <div>AI Diseminasi Studio</div>
        </div>
      </footer>
    </div>
  );
}
