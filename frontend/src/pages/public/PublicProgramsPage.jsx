import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../../services/api';
import { CampusBadge, CampusFilterBar } from '../../components/CampusLogos';

export default function PublicProgramsPage() {
  const [programs, setPrograms] = useState([]);
  const [selectedCampus, setSelectedCampus] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = (campus = selectedCampus, q = search) => {
    setLoading(true);
    const params = new URLSearchParams();
    if (campus) params.set('campus', campus);
    if (q) params.set('search', q);
    const qs = params.toString();

    apiRequest(`/public/programs${qs ? `?${qs}` : ''}`)
      .then((res) => setPrograms(res.data))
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
          <h1 className="page-title">Program Kerja</h1>
          <p className="page-subtitle">Daftar program kerja di desa mitra.</p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            load(selectedCampus, search);
          }}
          style={{ display: 'flex', gap: '0.5rem' }}
        >
          <input className="form-control" placeholder="Cari program kerja..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <button type="submit" className="btn btn-primary">Cari</button>
        </form>
      </div>

      <CampusFilterBar
        selected={selectedCampus}
        onSelect={(code) => {
          setSelectedCampus(code);
          load(code, search);
        }}
      />

      {loading ? (
        <div className="card state-box">Memuat program kerja...</div>
      ) : error ? (
        <div className="card state-box" style={{ color: 'var(--danger)' }}>{error}</div>
      ) : !programs.length ? (
        <div className="card state-box">Belum ada program kerja yang tercatat.</div>
      ) : (
        <div className="cards-grid">
          {programs.map((p) => (
            <Link key={p.id} to={`/programs/${p.id}`} className="card card-interactive" style={{ padding: '1.3rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                <CampusBadge campus={p.group?.campus} />
                <span style={{ fontSize: '0.78rem', color: 'var(--brand-primary)', fontWeight: 600 }}>
                  {p.group?.group_name}
                </span>
              </div>
              <h3 style={{ margin: 0, fontSize: '1.05rem', lineHeight: 1.35 }}>{p.title}</h3>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                {p.description || 'Lihat detail tujuan, hasil, dan dokumentasi program.'}
              </p>
              <div style={{ marginTop: 'auto', paddingTop: '0.6rem', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                <span>{p.implementation_date ? new Date(p.implementation_date).toLocaleDateString('id-ID') : 'Tanggal belum diisi'}</span>
                <span className="badge badge-neutral">{p.media_count ?? 0} Media</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
