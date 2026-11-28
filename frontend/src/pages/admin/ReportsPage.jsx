import { useEffect, useState } from 'react';
import { Cpu, Eye, Globe, EyeOff, FileSearch, Pencil, Plus, Trash2 } from 'lucide-react';
import { apiRequest, fetchProtectedBlobUrl } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import ConfirmDialog from '../../components/ConfirmDialog';

const emptyReport = {
  group_id: '',
  title: '',
  abstract: '',
  content: '',
  publication_status: 'draft',
  category_ids: [],
};

export default function ReportsPage() {
  const { addToast } = useToast();
  const [reports, setReports] = useState([]);
  const [groups, setGroups] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyReport);
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [processingId, setProcessingId] = useState(null);
  const [extractedModal, setExtractedModal] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [rRes, gRes, cRes] = await Promise.all([
        apiRequest('/admin/reports'),
        apiRequest('/admin/groups'),
        apiRequest('/admin/categories'),
      ]);
      setReports(rRes.data);
      setGroups(gRes.data);
      setCategories(cRes.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setForm({ ...emptyReport, group_id: groups[0]?.id || '' });
    setFile(null);
    setModal({ mode: 'create' });
  };

  const openEdit = (report) => {
    setForm({
      group_id: report.group_id,
      title: report.title,
      abstract: report.abstract || '',
      content: report.content || '',
      publication_status: report.publication_status,
      category_ids: (report.categories || []).map((c) => c.id),
    });
    setFile(null);
    setModal({ mode: 'edit', id: report.id });
  };

  const toggleCategory = (id) => {
    setForm((prev) => ({
      ...prev,
      category_ids: prev.category_ids.includes(id)
        ? prev.category_ids.filter((item) => item !== id)
        : [...prev.category_ids, id],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('group_id', form.group_id);
      fd.append('title', form.title);
      fd.append('abstract', form.abstract);
      fd.append('content', form.content);
      fd.append('publication_status', form.publication_status);
      form.category_ids.forEach((cid) => fd.append('category_ids[]', cid));
      if (file) {
        fd.append('report_file', file);
      }

      if (modal.mode === 'create') {
        await apiRequest('/admin/reports', { method: 'POST', body: fd });
        addToast('Laporan berhasil dibuat.');
      } else {
        fd.append('_method', 'PUT');
        await apiRequest(`/admin/reports/${modal.id}`, { method: 'POST', body: fd });
        addToast('Laporan berhasil diperbarui.');
      }
      setModal(null);
      loadData();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (report) => {
    try {
      const action = report.publication_status === 'published' ? 'unpublish' : 'publish';
      await apiRequest(`/admin/reports/${report.id}/${action}`, { method: 'POST' });
      addToast(action === 'publish' ? 'Laporan dipublikasikan.' : 'Laporan dikembalikan ke draft.');
      loadData();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const previewDocument = async (report) => {
    try {
      const url = await fetchProtectedBlobUrl(`/admin/reports/${report.id}/document`);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const processDocument = async (report) => {
    setProcessingId(report.id);
    try {
      const res = await apiRequest(`/admin/reports/${report.id}/process`, { method: 'POST' });
      if (res.data.processing_status === 'completed') {
        addToast('Ekstraksi teks & metadata laporan selesai.');
      } else {
        addToast(res.data.processing_error || 'Ekstraksi gagal.', 'error');
      }
      loadData();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setProcessingId(null);
    }
  };

  const handleDelete = async () => {
    if (!confirmTarget) return;
    setSaving(true);
    try {
      await apiRequest(`/admin/reports/${confirmTarget.id}`, { method: 'DELETE' });
      addToast('Laporan berhasil dihapus.');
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
          <h1 className="page-title">Laporan</h1>
          <p className="page-subtitle">Kelola laporan PDF/DOCX, kategori, dan status publikasi.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate} disabled={!groups.length}>
          <Plus size={16} /> Tambah Laporan
        </button>
      </div>

      {loading ? (
        <div className="card state-box">Memuat daftar laporan...</div>
      ) : error ? (
        <div className="card state-box" style={{ color: 'var(--danger)' }}>{error}</div>
      ) : !reports.length ? (
        <div className="card state-box">Belum ada laporan.</div>
      ) : (
        <div className="card table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Judul Laporan</th>
                <th>Kelompok</th>
                <th>Kategori</th>
                <th>Status</th>
                <th>Ekstraksi</th>
                <th>Dokumen</th>
                <th style={{ textAlign: 'right' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((r) => (
                <tr key={r.id}>
                  <td style={{ fontWeight: 600 }}>{r.title}</td>
                  <td>{r.group?.group_name || '-'}</td>
                  <td>
                    {(r.categories || []).map((c) => (
                      <span key={c.id} className="badge badge-neutral" style={{ marginRight: '0.25rem' }}>{c.name}</span>
                    ))}
                  </td>
                  <td>
                    <span className={`badge ${r.publication_status === 'published' ? 'badge-success' : 'badge-warning'}`}>
                      {r.publication_status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <span className={`badge ${r.processing_status === 'completed' ? 'badge-success' : r.processing_status === 'failed' ? 'badge-warning' : 'badge-neutral'}`}>
                        {r.processing_status || 'idle'}
                      </span>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => processDocument(r)}
                        disabled={processingId === r.id}
                        title="Ekstrak Teks & Metadata"
                      >
                        <Cpu size={13} /> {processingId === r.id ? '...' : 'Proses'}
                      </button>
                      {r.processing_status === 'completed' && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setExtractedModal(r)}
                          title="Lihat Hasil Ekstraksi"
                        >
                          <FileSearch size={13} />
                        </button>
                      )}
                    </div>
                  </td>
                  <td>
                    {r.report_file ? (
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => previewDocument(r)}>
                        <Eye size={14} /> Preview
                      </button>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>Tidak ada file</span>
                    )}
                  </td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => togglePublish(r)}
                      title={r.publication_status === 'published' ? 'Unpublish' : 'Publish'}
                      style={{ marginRight: '0.35rem' }}
                    >
                      {r.publication_status === 'published' ? <EyeOff size={14} /> : <Globe size={14} />}
                    </button>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(r)} style={{ marginRight: '0.35rem' }}>
                      <Pencil size={14} />
                    </button>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => setConfirmTarget(r)}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <div className="modal-backdrop">
          <div className="modal-panel">
            <div className="modal-header">
              <h3 className="modal-title">{modal.mode === 'create' ? 'Tambah Laporan' : 'Edit Laporan'}</h3>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Kelompok</label>
                  <select className="form-control" value={form.group_id} onChange={(e) => setForm({ ...form, group_id: e.target.value })} required>
                    <option value="">Pilih Kelompok</option>
                    {groups.map((g) => (
                      <option key={g.id} value={g.id}>{g.group_name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Status Publikasi</label>
                  <select className="form-control" value={form.publication_status} onChange={(e) => setForm({ ...form, publication_status: e.target.value })}>
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Judul Laporan</label>
                <input className="form-control" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              </div>

              <div className="form-group">
                <label className="form-label">Abstrak / Ringkasan</label>
                <textarea className="form-control" rows={3} value={form.abstract} onChange={(e) => setForm({ ...form, abstract: e.target.value })} />
              </div>

              <div className="form-group">
                <label className="form-label">Isi Teks Laporan (Opsional)</label>
                <textarea className="form-control" rows={4} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
              </div>

              <div className="form-group">
                <label className="form-label">File Laporan (PDF atau DOCX, maks 20 MB)</label>
                <input
                  type="file"
                  className="form-control"
                  accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Kategori</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {categories.map((c) => (
                    <label key={c.id} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.88rem' }}>
                      <input
                        type="checkbox"
                        checked={form.category_ids.includes(c.id)}
                        onChange={() => toggleCategory(c.id)}
                      />
                      {c.name}
                    </label>
                  ))}
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(null)}>Batal</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title="Hapus Laporan"
        message={`Apakah Anda yakin ingin menghapus laporan "${confirmTarget?.title}"?`}
        onConfirm={handleDelete}
        onCancel={() => setConfirmTarget(null)}
        loading={saving}
      />

      {extractedModal && (
        <div className="modal-backdrop">
          <div className="modal-panel">
            <div className="modal-header">
              <h3 className="modal-title">Hasil Ekstraksi: {extractedModal.title}</h3>
            </div>
            {extractedModal.extracted_metadata && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
                <span className="badge badge-neutral">Sumber: {extractedModal.extracted_metadata.source_type}</span>
                <span className="badge badge-neutral">Kata: {extractedModal.extracted_metadata.word_count}</span>
                {extractedModal.extracted_metadata.page_count != null && (
                  <span className="badge badge-neutral">Halaman: {extractedModal.extracted_metadata.page_count}</span>
                )}
                {(extractedModal.extracted_metadata.detected_sections || []).map((sec) => (
                  <span key={sec} className="badge badge-success">{sec}</span>
                ))}
              </div>
            )}
            <div
              style={{
                background: 'var(--bg-subtle)',
                padding: '1rem',
                borderRadius: '8px',
                maxHeight: '340px',
                overflowY: 'auto',
                whiteSpace: 'pre-wrap',
                fontSize: '0.85rem',
                color: 'var(--text-secondary)',
              }}
            >
              {extractedModal.extracted_text || 'Tidak ada teks.'}
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-primary" onClick={() => setExtractedModal(null)}>
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
