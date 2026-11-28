import { useEffect, useState } from 'react';
import { ExternalLink, Film } from 'lucide-react';
import { apiRequest } from '../../services/api';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export default function PublicVideosPage() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/public/videos')
      .then((res) => setVideos(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Video Dokumentasi</h1>
          <p className="page-subtitle">Rekaman kegiatan dan video profil pengabdian masyarakat.</p>
        </div>
      </div>

      {loading ? (
        <div className="card state-box">Memuat daftar video...</div>
      ) : error ? (
        <div className="card state-box" style={{ color: 'var(--danger)' }}>{error}</div>
      ) : !videos.length ? (
        <div className="card state-box">Belum ada video dokumentasi.</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
          {videos.map((v) => (
            <div key={v.id} className="card card-interactive" style={{ padding: '1.3rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--brand-primary)', fontWeight: 600, fontSize: '0.84rem' }}>
                <span className="stat-icon" style={{ width: '30px', height: '30px', background: '#dbeafe', color: '#1d4ed8' }}>
                  <Film size={15} />
                </span>
                <span>{v.group?.group_name || 'Living Lab'}</span>
              </div>
              <h3 style={{ margin: 0, fontSize: '1.04rem', lineHeight: 1.35 }}>{v.title}</h3>
              {v.description && <p style={{ margin: 0, fontSize: '0.87rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>{v.description}</p>}
              {v.file_type === 'video' ? (
                <video controls style={{ width: '100%', borderRadius: '8px', background: '#000' }} src={`${API_BASE}/public/media/${v.id}/file`} />
              ) : (
                <a href={v.file_path} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start', marginTop: 'auto' }}>
                  <ExternalLink size={14} /> Tonton Video
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
