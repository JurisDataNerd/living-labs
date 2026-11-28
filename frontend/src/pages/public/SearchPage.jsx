import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiRequest } from '../../services/api';

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!q.trim()) {
      setResult({ reports: [], programs: [], groups: [] });
      return;
    }
    setLoading(true);
    setError('');
    apiRequest(`/public/search?q=${encodeURIComponent(q)}`)
      .then((res) => setResult(res))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [q]);

  if (loading) return <div className="card state-box">Mencari "{q}"...</div>;
  if (error) return <div className="card state-box" style={{ color: 'var(--danger)' }}>{error}</div>;

  const total = (result?.reports?.length || 0) + (result?.programs?.length || 0) + (result?.groups?.length || 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <h1 className="page-title">Hasil Pencarian</h1>
        <p className="page-subtitle">
          {q ? `Menampilkan ${total} hasil untuk "${q}".` : 'Masukkan kata kunci pencarian pada kolom di atas.'}
        </p>
      </div>

      {result?.reports?.length > 0 && (
        <section>
          <h2 style={{ fontSize: '1.1rem', marginBottom: '0.75rem' }}>Laporan ({result.reports.length})</h2>
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            {result.reports.map((r) => (
              <Link key={r.id} to={`/reports/${r.slug}`} className="card" style={{ padding: '1rem' }}>
                <div style={{ fontWeight: 700 }}>{r.title}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{r.group?.group_name}</div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {result?.programs?.length > 0 && (
        <section>
          <h2 style={{ fontSize: '1.1rem', marginBottom: '0.75rem' }}>Program Kerja ({result.programs.length})</h2>
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            {result.programs.map((p) => (
              <Link key={p.id} to={`/programs/${p.id}`} className="card" style={{ padding: '1rem' }}>
                <div style={{ fontWeight: 700 }}>{p.title}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{p.group?.group_name}</div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {result?.groups?.length > 0 && (
        <section>
          <h2 style={{ fontSize: '1.1rem', marginBottom: '0.75rem' }}>Kelompok ({result.groups.length})</h2>
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            {result.groups.map((g) => (
              <div key={g.id} className="card" style={{ padding: '1rem' }}>
                <div style={{ fontWeight: 700 }}>{g.group_name}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  {g.village?.village_name} • Ketua: {g.leader_name}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {q && total === 0 && <div className="card state-box">Tidak ditemukan hasil yang cocok untuk "{q}".</div>}
    </div>
  );
}
