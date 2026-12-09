import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MapPin, User } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { CampusBadge, CampusFilterBar } from '../../components/CampusLogos';

export default function PublicGroupsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCampus = searchParams.get('campus') || '';
  const [groups, setGroups] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = (campus = selectedCampus, q = search) => {
    setLoading(true);
    const params = new URLSearchParams();
    if (campus) params.set('campus', campus);
    if (q) params.set('search', q);
    const qs = params.toString();

    apiRequest(`/public/groups${qs ? `?${qs}` : ''}`)
      .then((res) => setGroups(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load(selectedCampus, '');
  }, [selectedCampus]);

  const handleCampusChange = (code) => {
    if (code) {
      setSearchParams({ campus: code });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Kelompok KKN</h1>
          <p className="page-subtitle">Daftar kelompok dan desa lokasi pengabdian.</p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            load(selectedCampus, search);
          }}
          style={{ display: 'flex', gap: '0.5rem' }}
        >
          <input className="form-control" placeholder="Cari kelompok / ketua..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <button type="submit" className="btn btn-primary">Cari</button>
        </form>
      </div>

      <CampusFilterBar selected={selectedCampus} onSelect={handleCampusChange} />

      {loading ? (
        <div className="card state-box">Memuat kelompok...</div>
      ) : error ? (
        <div className="card state-box" style={{ color: 'var(--danger)' }}>{error}</div>
      ) : !groups.length ? (
        <div className="card state-box">Belum ada data kelompok untuk filter ini.</div>
      ) : (
        <div className="cards-grid">
          {groups.map((g) => (
            <div key={g.id} className="card card-interactive" style={{ padding: '1.3rem', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <CampusBadge campus={g.campus} />
                <span className="badge badge-primary">{g.academic_year} • {g.period}</span>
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
