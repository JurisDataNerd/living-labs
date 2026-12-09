import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../../services/api';
import { CampusBadge, CampusFilterBar } from '../../components/CampusLogos';

export default function PublicReportsPage() {
  const [reports, setReports] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCampus, setSelectedCampus] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = (campus = selectedCampus, cat = selectedCategory, q = search) => {
    setLoading(true);
    const params = new URLSearchParams();
    if (campus) params.set('campus', campus);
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
    load('', '', '');
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Laporan</h1>
          <p className="page-subtitle">Laporan kegiatan yang telah dipublikasikan.</p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            load(selectedCampus, selectedCategory, search);
          }}
          style={{ display: 'flex', gap: '0.5rem' }}
        >
          <input className="form-control" placeholder="Cari judul / abstrak..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <button type="submit" className="btn btn-primary">Cari</button>
        </form>
      </div>

      <CampusFilterBar
        selected={selectedCampus}
        onSelect={(code) => {
          setSelectedCampus(code);
          load(code, selectedCategory, search);
        }}
      />

      {categories.length > 0 && (
        <div className="filter-chip-row">
          <button
            type="button"
            className={`btn btn-sm ${selectedCategory === '' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => {
              setSelectedCategory('');
              load(selectedCampus, '', search);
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
                load(selectedCampus, c.slug, search);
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
        <div className="report-index-list">
          {reports.map((r) => (
            <Link key={r.id} to={`/reports/${r.slug}`} className="report-index-item">
              <div style={{ minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.35rem' }}>
                  <CampusBadge campus={r.group?.campus} />
                  <span style={{ fontSize: '0.8rem', color: 'var(--brand-primary)', fontWeight: 600 }}>
                    {r.group?.group_name} {r.group?.village ? `· ${r.group.village.village_name}` : ''}
                  </span>
                </div>
                <h3 style={{ margin: '0 0 0.3rem', fontSize: '1.05rem', lineHeight: 1.35 }}>{r.title}</h3>
                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                  {r.abstract || 'Klik untuk membaca detail laporan.'}
                </p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.4rem' }}>
                {r.published_at && (
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {new Date(r.published_at).toLocaleDateString('id-ID')}
                  </span>
                )}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', justifyContent: 'flex-end' }}>
                  {(r.categories || []).map((c) => (
                    <span key={c.id} className="badge badge-neutral">{c.name}</span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
