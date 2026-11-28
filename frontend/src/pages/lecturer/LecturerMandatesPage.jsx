import { useEffect, useState } from 'react';
import { Check, ExternalLink, Plus, Send, Trash2, X } from 'lucide-react';
import { apiRequest, fetchProtectedBlobUrl } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import ConfirmDialog from '../../components/ConfirmDialog';

const emptyMandate = {
  student_id: '',
  title: '',
  plan_notes: '',
  due_date: '',
  program_id: '',
};

export default function LecturerMandatesPage() {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [mandates, setMandates] = useState([]);
  const [students, setStudents] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(emptyMandate);
  const [saving, setSaving] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [mRes, sRes, pRes] = await Promise.all([
        apiRequest('/lecturer/mandates'),
        apiRequest('/lecturer/students'),
        apiRequest('/public/programs'),
      ]);
      setMandates(mRes.data || []);
      setStudents(sRes.data || []);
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
    setForm({ ...emptyMandate, student_id: students[0]?.id || '' });
    setModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest('/lecturer/mandates', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          due_date: form.due_date || null,
          program_id: form.program_id || null,
        }),
      });
      addToast('Mandat berhasil dikirim ke mahasiswa.');
      setModal(false);
      loadData();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleVerify = async (task, verified) => {
    try {
      await apiRequest(`/lecturer/mandates/${task.id}/verify`, {
        method: 'POST',
        body: JSON.stringify({ verified }),
      });
      addToast(verified ? 'Tugas mahasiswa diverifikasi DONE!' : 'Tugas ditandai BELUM selesai.');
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
      await apiRequest(`/lecturer/mandates/${confirmTarget.id}`, { method: 'DELETE' });
      addToast('Mandat berhasil dihapus.');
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
          <h1 className="page-title">Mandat & Verifikasi Mahasiswa</h1>
          <p className="page-subtitle">
            {user?.campus?.name ? `${user.campus.name} • ` : ''}
            Berikan mandat dan verifikasi tugas mahasiswa setelah Laporan, Foto, dan PPT diunggah.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate} disabled={!students.length}>
          <Plus size={16} /> Beri Mandat Baru
        </button>
      </div>

      {loading ? (
        <div className="card state-box">Memuat daftar mandat & pengumpulan...</div>
      ) : error ? (
        <div className="card state-box" style={{ color: 'var(--danger)' }}>{error}</div>
      ) : !mandates.length ? (
        <div className="card state-box">
          {students.length
            ? 'Belum ada mandat atau tugas mahasiswa yang siap diverifikasi.'
            : 'Belum ada akun mahasiswa terdaftar di kampus Anda.'}
        </div>
      ) : (
        <div className="card table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Tugas / Mandat</th>
                <th>Mahasiswa</th>
                <th>Bukti (Laporan • Foto • PPT)</th>
                <th>Verifikasi Dosen</th>
                <th style={{ textAlign: 'right' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {mandates.map((m) => {
                const allUploaded = Boolean(m.submission_report_path && m.submission_photo_path && m.submission_ppt_path);
                return (
                  <tr key={m.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{m.title}</div>
                      {m.plan_notes && (
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{m.plan_notes}</div>
                      )}
                    </td>
                    <td>{m.user?.name || '-'}</td>
                    <td>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                        {m.submission_report_path ? (
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => previewEvidence(m.id, 'report')}>
                            <ExternalLink size={12} /> Laporan
                          </button>
                        ) : (
                          <span className="badge badge-neutral">Laporan ✗</span>
                        )}
                        {m.submission_photo_path ? (
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => previewEvidence(m.id, 'photo')}>
                            <ExternalLink size={12} /> Foto
                          </button>
                        ) : (
                          <span className="badge badge-neutral">Foto ✗</span>
                        )}
                        {m.submission_ppt_path ? (
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => previewEvidence(m.id, 'ppt')}>
                            <ExternalLink size={12} /> PPT
                          </button>
                        ) : (
                          <span className="badge badge-neutral">PPT ✗</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${m.verification_status === 'verified' ? 'badge-success' : m.verification_status === 'rejected' ? 'badge-warning' : 'badge-neutral'}`}>
                        {m.verification_status === 'verified'
                          ? 'Done (Terverifikasi)'
                          : m.verification_status === 'rejected'
                          ? 'Belum Selesai'
                          : 'Menunggu'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      {allUploaded && (
                        <>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => handleVerify(m, true)}
                            style={{ marginRight: '0.35rem' }}
                            title="Verifikasi Done"
                          >
                            <Check size={14} /> Done
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleVerify(m, false)}
                            style={{ marginRight: '0.35rem' }}
                            title="Tandai Belum Selesai"
                          >
                            <X size={14} /> Belum
                          </button>
                        </>
                      )}
                      {m.is_mandate && (
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => setConfirmTarget(m)}>
                          <Trash2 size={14} />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <div className="modal-backdrop">
          <div className="modal-panel" style={{ maxWidth: '520px' }}>
            <div className="modal-header">
              <h3 className="modal-title">Beri Mandat ke Mahasiswa</h3>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Pilih Mahasiswa</label>
                <select className="form-control" value={form.student_id} onChange={(e) => setForm({ ...form, student_id: e.target.value })} required>
                  <option value="">Pilih Mahasiswa</option>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.email})
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Judul Mandat</label>
                <input className="form-control" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Target Tanggal</label>
                  <input type="date" className="form-control" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Terkait Program (Opsional)</label>
                  <select className="form-control" value={form.program_id} onChange={(e) => setForm({ ...form, program_id: e.target.value })}>
                    <option value="">Umum</option>
                    {programs.map((p) => (
                      <option key={p.id} value={p.id}>{p.title}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Instruksi / Detail Mandat</label>
                <textarea className="form-control" rows={4} value={form.plan_notes} onChange={(e) => setForm({ ...form, plan_notes: e.target.value })} placeholder="Tuliskan instruksi mandat untuk mahasiswa..." />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Batal</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  <Send size={15} /> {saving ? 'Mengirim...' : 'Kirim Mandat'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title="Hapus Mandat"
        message={`Apakah Anda yakin ingin menghapus mandat "${confirmTarget?.title}"?`}
        onConfirm={handleDelete}
        onCancel={() => setConfirmTarget(null)}
        loading={saving}
      />
    </div>
  );
}
