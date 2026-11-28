import { useEffect, useState } from 'react';
import { MapPin, User } from 'lucide-react';
import { apiRequest } from '../../services/api';

export default function PublicGroupsPage() {
  const [groups, setGroups] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = (q = '') => {
    setLoading(true);
    apiRequest(`/public/groups${q ? `?search=${encodeURIComponent(q)}` : ''}`)
      .then((res) => setGroups(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Kelompok Living Lab & Labsos</h1>
          <p className="page-subtitle">Daftar kelompok mahasiswa dan desa lokasi pengabdian.</p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            load(search);
          }}
          style={{ display: 'flex', gap: '0.5rem' }}
        >
          <input className="form-control" placeholder="Cari kelompok / ketua..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <button type="submit" className="btn btn-primary">Cari</button>
        </form>
      </div>

      {loading ? (
        <div className="card state-box">Memuat kelompok...</div>
      ) : error ? (
        <div className="card state-box" style={{ color: 'var(--danger)' }}>{error}</div>
      ) : !groups.length ? (
        <div className="card state-box">Belum ada data kelompok.</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
          {groups.map((g) => (
            <div key={g.id} className="card card-interactive" style={{ padding: '1.3rem', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                <span className="badge badge-primary">{g.academic_year} • {g.period}</span>
                <span className="badge badge-success">{g.status}</span>
              </div>
              <h3 style={{ margin: '0.2rem 0 0', fontSize: '1.06rem', lineHeight: 1.35 }}>{g.group_name}</h3>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <MapPin size={14} style={{ flexShrink: 0, color: 'var(--brand-primary)' }} />
                <span>{g.village ? `${g.village.village_name}, ${g.village.district}, ${g.village.regency}` : '-'}</span>
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <User size={14} style={{ flexShrink: 0, color: 'var(--text-muted)' }} />
                <span>Ketua: {g.leader_name}</span>
              </div>
              {g.description && <p style={{ margin: '0.2rem 0 0', fontSize: '0.87rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>{g.description}</p>}
              <div className="pill-stats">
                <div className="pill-stat-item">
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{g.reports_count ?? 0}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Laporan</div>
                </div>
                <div className="pill-stat-item">
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{g.programs_count ?? 0}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Program</div>
                </div>
                <div className="pill-stat-item">
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{g.media_count ?? 0}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Media</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
