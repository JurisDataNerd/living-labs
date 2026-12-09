import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Play, Presentation as PresentationIcon } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { CampusBadge } from '../../components/CampusLogos';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export default function PublicPresentationsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/public/presentations')
      .then((res) => setItems(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Presentasi</h1>
          <p className="page-subtitle">Materi presentasi yang telah dipublikasikan.</p>
        </div>
      </div>

      {loading ? (
        <div className="card state-box">Memuat daftar presentasi...</div>
      ) : error ? (
        <div className="card state-box" style={{ color: 'var(--danger)' }}>{error}</div>
      ) : !items.length ? (
        <div className="card state-box">Belum ada presentasi yang dipublikasikan.</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
          {items.map((item) => (
            <div key={item.id} className="card card-interactive" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <div style={{ height: '4px', background: 'var(--brand-primary)' }} />
              <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.55rem', flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                    <CampusBadge campus={item.group?.campus} />
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--brand-primary)', fontSize: '0.8rem', fontWeight: 600 }}>
                      <PresentationIcon size={14} />
                      <span>{item.group?.group_name}</span>
                    </span>
                  </div>
                  {item.presentation_data?.slides?.length > 0 && (
                    <span className="badge badge-primary">{item.presentation_data.slides.length} Slide</span>
                  )}
                </div>
                <h3 style={{ margin: 0, fontSize: '1.05rem', lineHeight: 1.35 }}>{item.title}</h3>
                {item.report && (
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    Laporan: {item.report.title}
                  </div>
                )}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginTop: 'auto', paddingTop: '0.65rem' }}>
                  {item.presentation_data?.slides?.length > 0 && (
                    <Link to={`/presentations/${item.id}/play`} className="btn btn-primary btn-sm">
                      <Play size={13} /> Putar Slide
                    </Link>
                  )}
                  {item.pptx_path && (
                    <a href={`${API_BASE}/public/presentations/${item.id}/download/pptx`} className="btn btn-secondary btn-sm">
                      <Download size={13} /> PPTX
                    </a>
                  )}
                  {item.pdf_path && (
                    <a href={`${API_BASE}/public/presentations/${item.id}/download/pdf`} className="btn btn-secondary btn-sm">
                      <Download size={13} /> PDF
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
