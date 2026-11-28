import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../../services/api';

export default function PublicReportsPage() {
  const [reports, setReports] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = (cat = selectedCategory, q = search) => {
    setLoading(true);
    const params = new URLSearchParams();
    if (cat) params.set('category', cat);
    if (q) params.set('search', q);
    const qs = params.toString();

    apiRequest(`/public/reports${qs ? `?${qs}` : ''}`)
      .then((res) => {
        setReports(res.data);
        setCategories(res.categories || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load('', '');
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Arsip Laporan</h1>
          <p className="page-subtitle">Laporan resmi Living Lab & Labsos yang telah dipublikasikan.</p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            load(selectedCategory, search);
          }}
          style={{ display: 'flex', gap: '0.5rem' }}
        >
          <input className="form-control" placeholder="Cari judul / abstrak..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <button type="submit" className="btn btn-primary">Cari</button>
        </form>
      </div>

      {categories.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '1.25rem' }}>
          <button
            type="button"
            className={`btn btn-sm ${selectedCategory === '' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => {
              setSelectedCategory('');
              load('', search);
            }}
          >
            Semua Kategori
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`btn btn-sm ${selectedCategory === c.slug ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => {
                setSelectedCategory(c.slug);
                load(c.slug, search);
              }}
            >
              {c.name}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="card state-box">Memuat arsip laporan...</div>
      ) : error ? (
        <div className="card state-box" style={{ color: 'var(--danger)' }}>{error}</div>
      ) : !reports.length ? (
        <div className="card state-box">Belum ada laporan yang dipublikasikan.</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
          {reports.map((r) => (
            <Link key={r.id} to={`/reports/${r.slug}`} className="card card-interactive" style={{ padding: '1.3rem', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--brand-primary)', fontWeight: 600 }}>
                {r.group?.group_name} {r.group?.village ? `• ${r.group.village.village_name}` : ''}
              </div>
              <h3 style={{ margin: 0, fontSize: '1.05rem', lineHeight: 1.35 }}>{r.title}</h3>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                {r.abstract || 'Klik untuk membaca detail laporan.'}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginTop: 'auto', paddingTop: '0.55rem' }}>
                {(r.categories || []).map((c) => (
                  <span key={c.id} className="badge badge-neutral">{c.name}</span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
