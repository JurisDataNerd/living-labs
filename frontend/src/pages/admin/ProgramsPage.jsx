import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import ConfirmDialog from '../../components/ConfirmDialog';

const emptyProgram = {
  group_id: '',
  title: '',
  description: '',
  objectives: '',
  implementation_date: '',
  results: '',
  impact: '',
};

export default function ProgramsPage() {
  const { addToast } = useToast();
  const [programs, setPrograms] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyProgram);
  const [saving, setSaving] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [pRes, gRes] = await Promise.all([
        apiRequest('/admin/programs'),
        apiRequest('/admin/groups'),
      ]);
      setPrograms(pRes.data);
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

  const openCreate = () => {
    setForm({ ...emptyProgram, group_id: groups[0]?.id || '' });
    setModal({ mode: 'create' });
  };

  const openEdit = (p) => {
    setForm({
      group_id: p.group_id,
      title: p.title,
      description: p.description || '',
      objectives: p.objectives || '',
      implementation_date: p.implementation_date ? p.implementation_date.slice(0, 10) : '',
      results: p.results || '',
      impact: p.impact || '',
    });
    setModal({ mode: 'edit', id: p.id });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (modal.mode === 'create') {
        await apiRequest('/admin/programs', { method: 'POST', body: JSON.stringify(form) });
        addToast('Program kerja berhasil ditambahkan.');
      } else {
        await apiRequest(`/admin/programs/${modal.id}`, { method: 'PUT', body: JSON.stringify(form) });
        addToast('Program kerja berhasil diperbarui.');
      }
      setModal(null);
      loadData();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmTarget) return;
    setSaving(true);
    try {
      await apiRequest(`/admin/programs/${confirmTarget.id}`, { method: 'DELETE' });
      addToast('Program kerja berhasil dihapus.');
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
          <h1 className="page-title">Program Kerja</h1>
          <p className="page-subtitle">Dokumentasikan tujuan, pelaksanaan, hasil, dan dampak program kerja.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate} disabled={!groups.length}>
          <Plus size={16} /> Tambah Program
        </button>
      </div>

      {loading ? (
        <div className="card state-box">Memuat program kerja...</div>
      ) : error ? (
        <div className="card state-box" style={{ color: 'var(--danger)' }}>{error}</div>
      ) : !programs.length ? (
        <div className="card state-box">Belum ada program kerja.</div>
      ) : (
        <div className="card table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Judul Program</th>
                <th>Kelompok</th>
                <th>Tanggal Pelaksanaan</th>
                <th>Media</th>
                <th style={{ textAlign: 'right' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {programs.map((p) => (
                <tr key={p.id}>
                  <td style={{ fontWeight: 600 }}>{p.title}</td>
                  <td>{p.group?.group_name || '-'}</td>
                  <td>{p.implementation_date ? new Date(p.implementation_date).toLocaleDateString('id-ID') : '-'}</td>
                  <td>{p.media_count ?? 0}</td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(p)} style={{ marginRight: '0.35rem' }}>
                      <Pencil size={14} />
                    </button>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => setConfirmTarget(p)}>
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
              <h3 className="modal-title">{modal.mode === 'create' ? 'Tambah Program Kerja' : 'Edit Program Kerja'}</h3>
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
                  <label className="form-label">Tanggal Pelaksanaan</label>
                  <input type="date" className="form-control" value={form.implementation_date} onChange={(e) => setForm({ ...form, implementation_date: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Judul Program</label>
                <input className="form-control" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Deskripsi</label>
                <textarea className="form-control" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Tujuan</label>
                <textarea className="form-control" rows={2} value={form.objectives} onChange={(e) => setForm({ ...form, objectives: e.target.value })} />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Hasil</label>
                  <textarea className="form-control" rows={2} value={form.results} onChange={(e) => setForm({ ...form, results: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Dampak</label>
                  <textarea className="form-control" rows={2} value={form.impact} onChange={(e) => setForm({ ...form, impact: e.target.value })} />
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
        title="Hapus Program Kerja"
        message={`Apakah Anda yakin ingin menghapus program "${confirmTarget?.title}"?`}
        onConfirm={handleDelete}
        onCancel={() => setConfirmTarget(null)}
        loading={saving}
      />
    </div>
  );
}
