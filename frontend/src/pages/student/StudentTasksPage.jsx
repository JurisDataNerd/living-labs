import { useEffect, useState } from 'react';
import { CheckCircle2, Circle, ExternalLink, Eye, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { apiRequest, fetchProtectedBlobUrl } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import ConfirmDialog from '../../components/ConfirmDialog';

const emptyTask = {
  title: '',
  plan_notes: '',
  status: 'planned',
  due_date: '',
  program_id: '',
};

export default function StudentTasksPage() {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [tasks, setTasks] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modal, setModal] = useState(null);
  const [detailTask, setDetailTask] = useState(null);
  const [form, setForm] = useState(emptyTask);
  const [evidenceFiles, setEvidenceFiles] = useState({ report_file: null, photo_file: null, ppt_file: null });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [tRes, pRes] = await Promise.all([
        apiRequest('/student/tasks'),
        apiRequest('/public/programs'),
      ]);
      setTasks(tRes.data || []);
      setPrograms(pRes.data || []);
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
    setForm(emptyTask);
    setModal({ mode: 'create' });
  };

  const openEdit = (task) => {
    setForm({
      title: task.title,
      plan_notes: task.plan_notes || '',
      status: task.status === 'completed' ? 'in_progress' : task.status,
      due_date: task.due_date ? task.due_date.slice(0, 10) : '',
      program_id: task.program_id || '',
    });
    setModal({ mode: 'edit', id: task.id });
  };

  const openDetail = (task) => {
    setDetailTask(task);
    setEvidenceFiles({ report_file: null, photo_file: null, ppt_file: null });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        due_date: form.due_date || null,
        program_id: form.program_id || null,
      };

      if (modal.mode === 'create') {
        await apiRequest('/student/tasks', { method: 'POST', body: JSON.stringify(payload) });
        addToast('Rencana tugas berhasil ditambahkan.');
      } else {
        await apiRequest(`/student/tasks/${modal.id}`, { method: 'PUT', body: JSON.stringify(payload) });
        addToast('Rencana tugas berhasil diperbarui.');
      }
      setModal(null);
      loadData();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleUploadEvidence = async (e) => {
    e.preventDefault();
    if (!detailTask) return;
    setUploading(true);
    try {
      const fd = new FormData();
      if (evidenceFiles.report_file) fd.append('report_file', evidenceFiles.report_file);
      if (evidenceFiles.photo_file) fd.append('photo_file', evidenceFiles.photo_file);
      if (evidenceFiles.ppt_file) fd.append('ppt_file', evidenceFiles.ppt_file);

      const res = await apiRequest(`/student/tasks/${detailTask.id}/evidence`, {
        method: 'POST',
        body: fd,
      });
      setDetailTask(res.data);
      setEvidenceFiles({ report_file: null, photo_file: null, ppt_file: null });
      addToast('Bukti tugas berhasil diunggah.');
      loadData();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleToggleComplete = async (task) => {
    try {
      const res = await apiRequest(`/student/tasks/${task.id}/toggle-complete`, { method: 'POST' });
      addToast(
        res.data.status === 'completed'
          ? 'Tugas ditandai selesai!'
          : 'Tugas dikembalikan ke daftar dikerjakan.'
      );
      if (detailTask?.id === task.id) {
        setDetailTask(res.data);
      }
      loadData();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const previewEvidence = async (taskId, type) => {
    try {
      const url = await fetchProtectedBlobUrl(`/student/tasks/${taskId}/evidence/${type}`);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleDelete = async () => {
    if (!confirmTarget) return;
    setSaving(true);
    try {
      await apiRequest(`/student/tasks/${confirmTarget.id}`, { method: 'DELETE' });
      addToast('Tugas berhasil dihapus.');
      setConfirmTarget(null);
      loadData();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const visibleTasks = filter === 'all' ? tasks : tasks.filter((t) => t.status === filter);
  const completedCount = tasks.filter((t) => t.status === 'completed').length;

  const hasAllEvidence = (t) =>
    Boolean(t?.submission_report_path && t?.submission_photo_path && t?.submission_ppt_path);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Rencana & Tugas Saya</h1>
          <p className="page-subtitle">
            {user?.campus?.name ? `${user.campus.name} • ` : ''}
            Unggah Laporan, Foto, dan PPT untuk verifikasi dosen ({completedCount}/{tasks.length} selesai).
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} /> Buat Plan / Tugas
        </button>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '1rem' }}>
        {[
          { key: 'all', label: `Semua (${tasks.length})` },
          { key: 'planned', label: 'Direncanakan' },
          { key: 'in_progress', label: 'Sedang Dikerjakan' },
          { key: 'completed', label: `Selesai (${completedCount})` },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={`btn btn-sm ${filter === tab.key ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="card state-box">Memuat daftar tugas...</div>
      ) : error ? (
        <div className="card state-box" style={{ color: 'var(--danger)' }}>{error}</div>
      ) : !visibleTasks.length ? (
        <div className="card state-box">Belum ada tugas pada kategori ini. Klik "Buat Plan / Tugas" untuk memulai.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {visibleTasks.map((task) => {
            const isDone = task.status === 'completed';
            return (
              <div
                key={task.id}
                className="card"
                style={{
                  padding: '1rem 1.2rem',
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  opacity: isDone ? 0.85 : 1,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem', flex: 1 }}>
                  <button
                    type="button"
                    onClick={() => handleToggleComplete(task)}
                    title={isDone ? 'Tandai belum selesai' : 'Tandai sudah dikerjakan'}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      padding: 0,
                      cursor: 'pointer',
                      color: isDone ? 'var(--success)' : 'var(--text-muted)',
                      marginTop: '0.15rem',
                    }}
                  >
                    {isDone ? <CheckCircle2 size={22} /> : <Circle size={22} />}
                  </button>
                  <div>
                    <button
                      type="button"
                      onClick={() => openDetail(task)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        padding: 0,
                        textAlign: 'left',
                        cursor: 'pointer',
                        fontWeight: 700,
                        fontSize: '1rem',
                        color: 'var(--text-primary)',
                        textDecoration: isDone ? 'line-through' : 'none',
                      }}
                    >
                      {task.title}
                    </button>
                    {task.plan_notes && (
                      <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>
                        {task.plan_notes}
                      </p>
                    )}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.5rem', fontSize: '0.78rem' }}>
                      {task.is_mandate && (
                        <span className="badge badge-warning">
                          Mandat Dosen{task.assigned_by?.name ? `: ${task.assigned_by.name}` : ''}
                        </span>
                      )}
                      <span className={`badge ${isDone ? 'badge-success' : task.status === 'in_progress' ? 'badge-warning' : 'badge-neutral'}`}>
                        {isDone ? 'Selesai' : task.status === 'in_progress' ? 'Dikerjakan' : 'Rencana'}
                      </span>
                      <span className={`badge ${task.verification_status === 'verified' ? 'badge-success' : task.verification_status === 'rejected' ? 'badge-warning' : 'badge-neutral'}`}>
                        {task.verification_status === 'verified'
                          ? 'Terverifikasi Dosen'
                          : task.verification_status === 'rejected'
                          ? 'Belum Disetujui Dosen'
                          : 'Menunggu Verifikasi'}
                      </span>
                      <span className={`badge ${hasAllEvidence(task) ? 'badge-success' : 'badge-neutral'}`}>
                        Bukti: {[task.submission_report_path && 'Laporan', task.submission_photo_path && 'Foto', task.submission_ppt_path && 'PPT'].filter(Boolean).length}/3
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.35rem', flexShrink: 0 }}>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => openDetail(task)} title="Lihat Isi Tugas & Upload Bukti">
                    <Eye size={14} /> Detail
                  </button>
                  {!task.is_mandate && (
                    <>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(task)}>
                        <Pencil size={14} />
                      </button>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => setConfirmTarget(task)}>
                        <Trash2 size={14} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modal && (
        <div className="modal-backdrop">
          <div className="modal-panel" style={{ maxWidth: '520px' }}>
            <div className="modal-header">
              <h3 className="modal-title">{modal.mode === 'create' ? 'Buat Rencana / Tugas Baru' : 'Edit Rencana / Tugas'}</h3>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Judul Tugas</label>
                <input className="form-control" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select className="form-control" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    <option value="planned">Rencana</option>
                    <option value="in_progress">Sedang Dikerjakan</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Target Tanggal</label>
                  <input type="date" className="form-control" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Terkait Program Kerja (Opsional)</label>
                <select className="form-control" value={form.program_id} onChange={(e) => setForm({ ...form, program_id: e.target.value })}>
                  <option value="">Umum / Pribadi</option>
                  {programs.map((p) => (
                    <option key={p.id} value={p.id}>{p.title}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Catatan Rencana / Langkah Kerja</label>
                <textarea className="form-control" rows={4} value={form.plan_notes} onChange={(e) => setForm({ ...form, plan_notes: e.target.value })} placeholder="Tuliskan langkah atau rencana pelaksanaan..." />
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
        title="Hapus Tugas"
        message={`Apakah Anda yakin ingin menghapus tugas "${confirmTarget?.title}"?`}
        onConfirm={handleDelete}
        onCancel={() => setConfirmTarget(null)}
        loading={saving}
      />

      {detailTask && (
        <div className="modal-backdrop" onClick={() => setDetailTask(null)}>
          <div className="modal-panel" style={{ maxWidth: '620px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{detailTask.title}</h3>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '1rem' }}>
              {detailTask.is_mandate ? (
                <span className="badge badge-warning">
                  Mandat Dosen{detailTask.assigned_by?.name ? `: ${detailTask.assigned_by.name}` : ''}
                </span>
              ) : (
                <span className="badge badge-neutral">Rencana Pribadi</span>
              )}
              <span className={`badge ${detailTask.verification_status === 'verified' ? 'badge-success' : detailTask.verification_status === 'rejected' ? 'badge-warning' : 'badge-neutral'}`}>
                {detailTask.verification_status === 'verified'
                  ? 'Terverifikasi Dosen (Done)'
                  : detailTask.verification_status === 'rejected'
                  ? 'Belum Disetujui Dosen'
                  : 'Menunggu Verifikasi Dosen'}
              </span>
              {detailTask.due_date && (
                <span className="badge badge-neutral">
                  Target: {new Date(detailTask.due_date).toLocaleDateString('id-ID')}
                </span>
              )}
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <div className="form-label" style={{ marginBottom: '0.35rem' }}>
                {detailTask.is_mandate ? 'Isi / Instruksi Mandat' : 'Isi Rencana / Catatan Tugas'}
              </div>
              <div
                style={{
                  background: 'var(--bg-subtle)',
                  padding: '0.9rem',
                  borderRadius: '8px',
                  whiteSpace: 'pre-wrap',
                  fontSize: '0.9rem',
                  color: 'var(--text-primary)',
                }}
              >
                {detailTask.plan_notes || 'Tidak ada catatan tambahan.'}
              </div>
            </div>

            {detailTask.verification_notes && (
              <div style={{ background: 'var(--warning-soft)', color: '#92400e', padding: '0.75rem', borderRadius: '8px', fontSize: '0.86rem', marginBottom: '1rem' }}>
                <strong>Catatan Dosen:</strong> {detailTask.verification_notes}
              </div>
            )}

            <form onSubmit={handleUploadEvidence} className="card" style={{ padding: '1rem', background: '#f8fafc', marginBottom: '1rem' }}>
              <div style={{ fontWeight: 700, fontSize: '0.92rem', marginBottom: '0.75rem' }}>
                Syarat Verifikasi Selesai: Upload Laporan, Foto, dan PPT
              </div>

              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="form-label">1. Laporan (PDF / DOCX)</label>
                  {detailTask.submission_report_path && (
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => previewEvidence(detailTask.id, 'report')}>
                      <ExternalLink size={12} /> Lihat Laporan
                    </button>
                  )}
                </div>
                <input
                  type="file"
                  accept=".pdf,.docx"
                  className="form-control"
                  onChange={(e) => setEvidenceFiles({ ...evidenceFiles, report_file: e.target.files?.[0] || null })}
                />
              </div>

              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="form-label">2. Foto Dokumentasi (JPG / PNG / WEBP)</label>
                  {detailTask.submission_photo_path && (
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => previewEvidence(detailTask.id, 'photo')}>
                      <ExternalLink size={12} /> Lihat Foto
                    </button>
                  )}
                </div>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="form-control"
                  onChange={(e) => setEvidenceFiles({ ...evidenceFiles, photo_file: e.target.files?.[0] || null })}
                />
              </div>

              <div className="form-group" style={{ marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="form-label">3. File Presentasi / PPT (PPTX / PDF)</label>
                  {detailTask.submission_ppt_path && (
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => previewEvidence(detailTask.id, 'ppt')}>
                      <ExternalLink size={12} /> Lihat PPT
                    </button>
                  )}
                </div>
                <input
                  type="file"
                  accept=".pptx,.pdf"
                  className="form-control"
                  onChange={(e) => setEvidenceFiles({ ...evidenceFiles, ppt_file: e.target.files?.[0] || null })}
                />
              </div>

              <button type="submit" className="btn btn-primary btn-sm" disabled={uploading}>
                <Upload size={14} /> {uploading ? 'Mengunggah...' : 'Upload Bukti Terpilih'}
              </button>
            </form>

            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setDetailTask(null)}>
                Tutup
              </button>
              <button
                type="button"
                className={`btn ${detailTask.status === 'completed' ? 'btn-secondary' : 'btn-primary'}`}
                onClick={() => handleToggleComplete(detailTask)}
                disabled={!hasAllEvidence(detailTask) && detailTask.status !== 'completed'}
              >
                {detailTask.status === 'completed' ? 'Tandai Belum Selesai' : 'Tandai Sudah Dikerjakan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
