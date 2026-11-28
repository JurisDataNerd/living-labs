import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Sparkles } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function AIStudioPage() {
  const { addToast } = useToast();
  const [reports, setReports] = useState([]);
  const [selectedReportId, setSelectedReportId] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(null);

  useEffect(() => {
    apiRequest('/admin/reports')
      .then((res) => {
        setReports(res.data);
        if (res.data.length > 0) {
          setSelectedReportId(String(res.data[0].id));
        }
      })
      .catch((err) => addToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [addToast]);

  const selectedReport = reports.find((r) => String(r.id) === String(selectedReportId));

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!selectedReportId) return;

    setGenerating(true);
    try {
      const res = await apiRequest('/admin/ai-studio/generate', {
        method: 'POST',
        body: JSON.stringify({
          report_id: Number(selectedReportId),
          title: customTitle.trim() || null,
        }),
      });
      setGenerated(res.data);
      addToast('Presentasi berhasil dibuat oleh AI Dissemination Studio.');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">AI Dissemination Studio</h1>
          <p className="page-subtitle">Ubah laporan Living Lab & Labsos menjadi struktur slide presentasi otomatis tanpa mengarang fakta.</p>
        </div>
        <Link to="/admin/presentations" className="btn btn-secondary">
          Kelola Semua Presentasi
        </Link>
      </div>

      {loading ? (
        <div className="card state-box">Memuat daftar laporan...</div>
      ) : !reports.length ? (
        <div className="card state-box">Belum ada laporan. Tambahkan laporan terlebih dahulu di menu Laporan.</div>
      ) : (
        <form onSubmit={handleGenerate} className="card" style={{ padding: '1.5rem' }}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Pilih Laporan Sumber</label>
              <select className="form-control" value={selectedReportId} onChange={(e) => setSelectedReportId(e.target.value)} required>
                {reports.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title} ({r.processing_status === 'completed' ? 'Terekstrak' : 'Belum diproses'})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Judul Presentasi (Opsional)</label>
              <input
                className="form-control"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="Kosongkan untuk memakai judul laporan"
              />
            </div>
          </div>

          {selectedReport && selectedReport.processing_status !== 'completed' && !selectedReport.content && !selectedReport.abstract && (
            <div style={{ background: 'var(--warning-soft)', color: '#92400e', padding: '0.75rem 1rem', borderRadius: '8px', fontSize: '0.88rem', marginBottom: '1rem' }}>
              Laporan ini belum memiliki teks hasil ekstraksi. Jalankan proses ekstraksi terlebih dahulu di menu Laporan.
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={generating}>
            <Sparkles size={16} />
            {generating ? 'Menganalisis & Menyusun Slide...' : 'Generate Presentasi'}
          </button>
        </form>
      )}

      {generated && (
        <div className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.2rem' }}>{generated.title}</h2>
              <p style={{ margin: '0.25rem 0 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                {generated.presentation_data?.summary}
              </p>
            </div>
            <Link to={`/admin/presentations/${generated.id}/edit`} className="btn btn-primary btn-sm">
              Edit di Editor Slide
            </Link>
          </div>

          {generated.presentation_data?.warnings?.length > 0 && (
            <div style={{ background: 'var(--warning-soft)', padding: '1rem', borderRadius: '8px', color: '#92400e' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, marginBottom: '0.4rem' }}>
                <AlertTriangle size={16} /> Peringatan Informasi Belum Lengkap
              </div>
              <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.87rem' }}>
                {generated.presentation_data.warnings.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
            {(generated.presentation_data?.slides || []).map((slide, idx) => (
              <div key={slide.id || idx} className="card" style={{ padding: '1rem', background: '#f8fafc' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                  <span className="badge badge-neutral">Slide {idx + 1} • {slide.type}</span>
                  {slide.media_ids?.length > 0 && (
                    <span className="badge badge-success">{slide.media_ids.length} Foto</span>
                  )}
                </div>
                <h3 style={{ margin: '0.25rem 0', fontSize: '1rem' }}>{slide.title}</h3>
                {slide.subtitle && <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>{slide.subtitle}</div>}
                <ul style={{ margin: '0.4rem 0 0', paddingLeft: '1.1rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  {(slide.content || []).map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
