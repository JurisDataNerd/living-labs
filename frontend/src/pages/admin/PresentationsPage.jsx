import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Globe, Pencil, Play, Plus, Sparkles, Trash2 } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import ConfirmDialog from '../../components/ConfirmDialog';

export default function PresentationsPage() {
  const { addToast } = useToast();
  const [items, setItems] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [uploadModal, setUploadModal] = useState(false);
  const [form, setForm] = useState({ group_id: '', title: '', status: 'draft' });
  const [pptxFile, setPptxFile] = useState(null);
  const [pdfFile, setPdfFile] = useState(null);
  const [previewItem, setPreviewItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [pRes, gRes] = await Promise.all([
        apiRequest('/admin/presentations'),
        apiRequest('/admin/groups'),
      ]);
      setItems(pRes.data);
      setGroups(gRes.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('group_id', form.group_id);
      fd.append('title', form.title);
      fd.append('status', form.status);
      if (pptxFile) fd.append('pptx_file', pptxFile);
      if (pdfFile) fd.append('pdf_file', pdfFile);

      await apiRequest('/admin/presentations', { method: 'POST', body: fd });
      addToast('Presentasi berhasil ditambahkan.');
      setUploadModal(false);
      loadData();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (item) => {
    try {
      const action = item.status === 'published' ? 'unpublish' : 'publish';
      await apiRequest(`/admin/presentations/${item.id}/${action}`, { method: 'POST' });
      addToast(action === 'publish' ? 'Presentasi dipublikasikan.' : 'Presentasi dikembalikan ke draft.');
      loadData();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleDelete = async () => {
    if (!confirmTarget) return;
    setSaving(true);
    try {
      await apiRequest(`/admin/presentations/${confirmTarget.id}`, { method: 'DELETE' });
      addToast('Presentasi berhasil dihapus.');
      setConfirmTarget(null);
      loadData();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manajemen Presentasi</h1>
          <p className="page-subtitle">Kelola presentasi hasil Studio Presentasi maupun unggahan PPTX/PDF.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Link to="/admin/ai-studio" className="btn btn-secondary">
            <Sparkles size={16} /> Buka Studio Presentasi
          </Link>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!groups.length}
            onClick={() => {
              setForm({ group_id: groups[0]?.id || '', title: '', status: 'draft' });
              setPptxFile(null);
              setPdfFile(null);
              setUploadModal(true);
            }}
          >
            <Plus size={16} /> Upload Presentasi
          </button>
        </div>
      </div>

      {loading ? (
        <div className="card state-box">Memuat daftar presentasi...</div>
      ) : error ? (
        <div className="card state-box" style={{ color: 'var(--danger)' }}>{error}</div>
      ) : !items.length ? (
        <div className="card state-box">Belum ada presentasi. Gunakan Studio Presentasi atau upload file PPTX/PDF.</div>
      ) : (
        <div className="card table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Judul</th>
                <th>Kelompok</th>
                <th>Slide</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td style={{ fontWeight: 600 }}>{item.title}</td>
                  <td>{item.group?.group_name || '-'}</td>
                  <td>{item.presentation_data?.slides?.length ?? 0} slide</td>
                  <td>
                    <span className={`badge ${item.status === 'published' ? 'badge-success' : 'badge-warning'}`}>
                      {item.status}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <Link to={`/admin/presentations/${item.id}/play`} className="btn btn-secondary btn-sm" style={{ marginRight: '0.35rem' }}>
                      <Play size={14} /> Putar
                    </Link>
                    <Link to={`/admin/presentations/${item.id}/edit`} className="btn btn-secondary btn-sm" style={{ marginRight: '0.35rem' }}>
                      <Pencil size={14} /> Edit
                    </Link>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPreviewItem(item)} style={{ marginRight: '0.35rem' }}>
                      <Eye size={14} /> Preview
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => togglePublish(item)}
                      style={{ marginRight: '0.35rem' }}
                    >
                      {item.status === 'published' ? <EyeOff size={14} /> : <Globe size={14} />}
                    </button>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => setConfirmTarget(item)}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {uploadModal && (
        <div className="modal-backdrop">
          <div className="modal-panel">
            <div className="modal-header">
              <h3 className="modal-title">Upload Presentasi PPTX / PDF</h3>
            </div>
            <form onSubmit={handleUpload}>
              <div className="form-group">
                <label className="form-label">Kelompok</label>
                <select className="form-control" value={form.group_id} onChange={(e) => setForm({ ...form, group_id: e.target.value })} required>
                  {groups.map((g) => (
                    <option key={g.id} value={g.id}>{g.group_name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Judul Presentasi</label>
                <input className="form-control" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">File PPTX (Opsional)</label>
                  <input type="file" accept=".pptx" className="form-control" onChange={(e) => setPptxFile(e.target.files?.[0] || null)} />
                </div>
                <div className="form-group">
                  <label className="form-label">File PDF (Opsional)</label>
                  <input type="file" accept=".pdf" className="form-control" onChange={(e) => setPdfFile(e.target.files?.[0] || null)} />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setUploadModal(false)}>Batal</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {previewItem && (
        <div className="modal-backdrop">
          <div className="modal-panel" style={{ maxWidth: '760px' }}>
            <div className="modal-header">
              <h3 className="modal-title">Preview: {previewItem.title}</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {(previewItem.presentation_data?.slides || []).length === 0 ? (
                <div className="state-box">Presentasi ini tidak memiliki data slide terstruktur (berupa file unggahan).</div>
              ) : (
                previewItem.presentation_data.slides.map((s, idx) => (
                  <div key={s.id || idx} className="card" style={{ padding: '1rem', background: '#f8fafc' }}>
                    <div style={{ fontSize: '0.78rem', color: 'var(--brand-primary)', fontWeight: 700 }}>
                      Slide {idx + 1} • {s.type} ({s.layout})
                    </div>
                    <h4 style={{ margin: '0.25rem 0' }}>{s.title}</h4>
                    <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                      {(s.content || []).map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                    </ul>
                  </div>
                ))
              )}
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-primary" onClick={() => setPreviewItem(null)}>Tutup</button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title="Hapus Presentasi"
        message={`Apakah Anda yakin ingin menghapus presentasi "${confirmTarget?.title}"?`}
        onConfirm={handleDelete}
        onCancel={() => setConfirmTarget(null)}
        loading={saving}
      />
    </div>
  );
}
