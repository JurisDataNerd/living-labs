import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import ConfirmDialog from '../../components/ConfirmDialog';

export default function CategoriesPage() {
  const { addToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ name: '', description: '' });
  const [saving, setSaving] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/admin/categories');
      setCategories(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (modal.mode === 'create') {
        await apiRequest('/admin/categories', { method: 'POST', body: JSON.stringify(form) });
        addToast('Kategori berhasil ditambahkan.');
      } else {
        await apiRequest(`/admin/categories/${modal.id}`, { method: 'PUT', body: JSON.stringify(form) });
        addToast('Kategori berhasil diperbarui.');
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
      await apiRequest(`/admin/categories/${confirmTarget.id}`, { method: 'DELETE' });
      addToast('Kategori berhasil dihapus.');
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
          <h1 className="page-title">Kategori Laporan</h1>
          <p className="page-subtitle">Kelompokkan laporan Living Lab & Labsos berdasarkan tema kegiatan.</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setForm({ name: '', description: '' });
            setModal({ mode: 'create' });
          }}
        >
          <Plus size={16} /> Tambah Kategori
        </button>
      </div>

      {loading ? (
        <div className="card state-box">Memuat kategori...</div>
      ) : error ? (
        <div className="card state-box" style={{ color: 'var(--danger)' }}>{error}</div>
      ) : !categories.length ? (
        <div className="card state-box">Belum ada kategori.</div>
      ) : (
        <div className="card table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Nama</th>
                <th>Slug</th>
                <th>Deskripsi</th>
                <th>Laporan</th>
                <th style={{ textAlign: 'right' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c.id}>
                  <td style={{ fontWeight: 600 }}>{c.name}</td>
                  <td><code>{c.slug}</code></td>
                  <td>{c.description || '-'}</td>
                  <td>{c.reports_count ?? 0}</td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setForm({ name: c.name, description: c.description || '' });
                        setModal({ mode: 'edit', id: c.id });
                      }}
                      style={{ marginRight: '0.35rem' }}
                    >
                      <Pencil size={14} />
                    </button>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => setConfirmTarget(c)}>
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
          <div className="modal-panel" style={{ maxWidth: '460px' }}>
            <div className="modal-header">
              <h3 className="modal-title">{modal.mode === 'create' ? 'Tambah Kategori' : 'Edit Kategori'}</h3>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Nama Kategori</label>
                <input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Deskripsi</label>
                <textarea className="form-control" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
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
        title="Hapus Kategori"
        message={`Apakah Anda yakin ingin menghapus kategori "${confirmTarget?.name}"?`}
        onConfirm={handleDelete}
        onCancel={() => setConfirmTarget(null)}
        loading={saving}
      />
    </div>
  );
}
