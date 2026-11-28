import { useEffect, useState } from 'react';
import { apiRequest } from '../../services/api';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export default function PublicGalleryPage() {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/public/gallery')
      .then((res) => setPhotos(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Galeri Foto Kegiatan</h1>
          <p className="page-subtitle">Dokumentasi visual pelaksanaan program Living Lab & Labsos di lapangan.</p>
        </div>
      </div>

      {loading ? (
        <div className="card state-box">Memuat galeri foto...</div>
      ) : error ? (
        <div className="card state-box" style={{ color: 'var(--danger)' }}>{error}</div>
      ) : !photos.length ? (
        <div className="card state-box">Belum ada foto kegiatan yang diunggah.</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' }}>
          {photos.map((photo) => (
            <a
              key={photo.id}
              href={`${API_BASE}/public/media/${photo.id}/file`}
              target="_blank"
              rel="noopener noreferrer"
              className="card card-interactive gallery-card"
            >
              <div style={{ overflow: 'hidden', height: '185px', background: '#e2e8f0' }}>
                <img
                  src={`${API_BASE}/public/media/${photo.id}/thumbnail`}
                  alt={photo.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              </div>
              <div style={{ padding: '0.95rem 1rem' }}>
                <div style={{ fontWeight: 600, fontSize: '0.94rem', lineHeight: 1.35 }}>{photo.title}</div>
                {photo.description && (
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem', lineHeight: 1.45 }}>
                    {photo.description.slice(0, 85)}{photo.description.length > 85 ? '...' : ''}
                  </div>
                )}
                <div style={{ fontSize: '0.76rem', color: 'var(--brand-primary)', fontWeight: 600, marginTop: '0.45rem' }}>
                  {photo.group?.group_name}
                </div>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
