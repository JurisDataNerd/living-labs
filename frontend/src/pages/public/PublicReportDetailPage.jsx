import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Download } from 'lucide-react';
import { apiRequest } from '../../services/api';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export default function PublicReportDetailPage() {
  const { slug } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest(`/public/reports/${slug}`)
      .then((res) => setReport(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="card state-box">Memuat detail laporan...</div>;
  if (error) return <div className="card state-box" style={{ color: 'var(--danger)' }}>{error}</div>;

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <Link to="/reports" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1rem', color: 'var(--brand-primary)', fontWeight: 500 }}>
        <ArrowLeft size={16} /> Kembali ke Arsip Laporan
      </Link>

      <article className="card" style={{ padding: '2rem' }}>
        <div style={{ fontSize: '0.85rem', color: 'var(--brand-primary)', fontWeight: 600, marginBottom: '0.4rem' }}>
          {report.group?.group_name} • {report.group?.village?.village_name}
        </div>
        <h1 className="page-title" style={{ marginBottom: '0.75rem' }}>{report.title}</h1>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1.25rem' }}>
          {(report.categories || []).map((c) => (
            <span key={c.id} className="badge badge-neutral">{c.name}</span>
          ))}
          {report.published_at && (
            <span className="badge badge-success">
              Terbit: {new Date(report.published_at).toLocaleDateString('id-ID')}
            </span>
          )}
        </div>

        {report.abstract && (
          <div style={{ background: 'var(--bg-subtle)', padding: '1rem 1.25rem', borderRadius: '8px', marginBottom: '1.25rem' }}>
            <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: '0.35rem' }}>Abstrak</div>
            <p style={{ margin: 0, color: 'var(--text-secondary)' }}>{report.abstract}</p>
          </div>
        )}

        {report.content && (
          <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.75, color: 'var(--text-primary)', marginBottom: '1.5rem' }}>
            {report.content}
          </div>
        )}

        {report.report_file && (
          <a
            href={`${API_BASE}/public/reports/${report.slug}/document`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
          >
            <Download size={16} /> Unduh / Buka Dokumen Laporan
          </a>
        )}
      </article>
    </div>
  );
}
