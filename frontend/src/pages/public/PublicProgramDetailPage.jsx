import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { apiRequest } from '../../services/api';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export default function PublicProgramDetailPage() {
  const { id } = useParams();
  const [program, setProgram] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest(`/public/programs/${id}`)
      .then((res) => setProgram(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="card state-box">Memuat detail program...</div>;
  if (error) return <div className="card state-box" style={{ color: 'var(--danger)' }}>{error}</div>;

  return (
    <div style={{ maxWidth: '920px', margin: '0 auto' }}>
      <Link to="/programs" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1rem', color: 'var(--brand-primary)', fontWeight: 500 }}>
        <ArrowLeft size={16} /> Kembali ke Program Kerja
      </Link>

      <article className="card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div>
          <div style={{ fontSize: '0.85rem', color: 'var(--brand-primary)', fontWeight: 600 }}>
            {program.group?.group_name} • {program.group?.village?.village_name}
          </div>
          <h1 className="page-title" style={{ marginTop: '0.25rem' }}>{program.title}</h1>
          {program.implementation_date && (
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
              Pelaksanaan: {new Date(program.implementation_date).toLocaleDateString('id-ID')}
            </div>
          )}
        </div>

        {program.description && (
          <div>
            <h3 style={{ margin: '0 0 0.35rem', fontSize: '1rem' }}>Deskripsi</h3>
            <p style={{ margin: 0, color: 'var(--text-secondary)' }}>{program.description}</p>
          </div>
        )}

        {program.objectives && (
          <div>
            <h3 style={{ margin: '0 0 0.35rem', fontSize: '1rem' }}>Tujuan</h3>
            <p style={{ margin: 0, color: 'var(--text-secondary)' }}>{program.objectives}</p>
          </div>
        )}

        <div className="grid-2">
          {program.results && (
            <div style={{ background: 'var(--bg-subtle)', padding: '1rem', borderRadius: '8px' }}>
              <h3 style={{ margin: '0 0 0.35rem', fontSize: '0.95rem' }}>Hasil</h3>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{program.results}</p>
            </div>
          )}
          {program.impact && (
            <div style={{ background: 'var(--bg-subtle)', padding: '1rem', borderRadius: '8px' }}>
              <h3 style={{ margin: '0 0 0.35rem', fontSize: '0.95rem' }}>Dampak</h3>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{program.impact}</p>
            </div>
          )}
        </div>

        {program.media?.length > 0 && (
          <div>
            <h3 style={{ margin: '0 0 0.75rem', fontSize: '1rem' }}>Dokumentasi Kegiatan</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.8rem' }}>
              {program.media.map((m) => (
                <div key={m.id} className="card" style={{ overflow: 'hidden' }}>
                  {m.file_type === 'image' ? (
                    <img
                      src={`${API_BASE}/public/media/${m.id}/thumbnail`}
                      alt={m.title}
                      style={{ width: '100%', height: '140px', objectFit: 'cover', display: 'block' }}
                    />
                  ) : (
                    <div style={{ padding: '1rem', fontSize: '0.85rem' }}>Video: {m.title}</div>
                  )}
                  <div style={{ padding: '0.6rem', fontSize: '0.82rem', fontWeight: 500 }}>{m.title}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </article>
    </div>
  );
}
