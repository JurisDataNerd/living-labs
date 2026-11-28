import { useEffect, useState } from 'react';
import { ExternalLink, Film, Link as LinkIcon, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { apiRequest, fetchProtectedBlobUrl } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import ConfirmDialog from '../../components/ConfirmDialog';

function ProtectedThumb({ media }) {
  const [src, setSrc] = useState(null);

  useEffect(() => {
    if (media.file_type !== 'image') return;
    let active = true;
    let objectUrl = null;

    fetchProtectedBlobUrl(`/admin/media/${media.id}/thumbnail`)
      .then((url) => {
        objectUrl = url;
        if (active) setSrc(url);
      })
      .catch(() => {});

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [media.id, media.file_type]);

  if (media.file_type === 'image') {
    return src ? (
      <img src={src} alt={media.title} style={{ width: '100%', height: '160px', objectFit: 'cover', display: 'block' }} />
    ) : (
      <div style={{ width: '100%', height: '160px', background: 'var(--bg-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
        Memuat gambar...
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height: '160px', background: '#0f172a', color: '#f8fafc', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
      {media.file_type === 'video_url' ? <LinkIcon size={28} /> : <Film size={28} />}
      <span style={{ fontSize: '0.78rem' }}>{media.file_type === 'video_url' ? 'Video URL' : 'Video File'}</span>
    </div>
  );
}

export default function MediaPage() {
  const { addToast } = useToast();
  const [items, setItems] = useState([]);
  const [groups, setGroups] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [uploadModal, setUploadModal] = useState(false);
  const [mode, setMode] = useState('files');
  const [files, setFiles] = useState([]);
  const [form, setForm] = useState({ group_id: '', program_id: '', title: '', description: '', video_url: '' });
  const [editItem, setEditItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [mRes, gRes, pRes] = await Promise.all([
        apiRequest('/admin/media'),
        apiRequest('/admin/groups'),
        apiRequest('/admin/programs'),
      ]);
      setItems(mRes.data);
      setGroups(gRes.data);
      setPrograms(pRes.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openUpload = () => {
    setForm({ group_id: groups[0]?.id || '', program_id: '', title: '', description: '', video_url: '' });
    setFiles([]);
    setMode('files');
    setUploadModal(true);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (mode === 'url') {
        await apiRequest('/admin/media', {
          method: 'POST',
          body: JSON.stringify({
            group_id: form.group_id,
            program_id: form.program_id || null,
            title: form.title,
            description: form.description,
            video_url: form.video_url,
          }),
        });
      } else {
        const fd = new FormData();
        fd.append('group_id', form.group_id);
        if (form.program_id) fd.append('program_id', form.program_id);
        if (form.title) fd.append('title', form.title);
        if (form.description) fd.append('description', form.description);
        Array.from(files).forEach((file) => fd.append('files[]', file));

        await apiRequest('/admin/media', { method: 'POST', body: fd });
      }
      addToast('Media berhasil ditambahkan.');
      setUploadModal(false);
      loadData();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest(`/admin/media/${editItem.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: editItem.title,
          description: editItem.description || '',
          program_id: editItem.program_id || null,
        }),
      });
      addToast('Metadata media diperbarui.');
      setEditItem(null);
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
      await apiRequest(`/admin/media/${confirmTarget.id}`, { method: 'DELETE' });
      addToast('Media berhasil dihapus.');
      setConfirmTarget(null);
      loadData();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const previewMedia = async (item) => {
    if (item.file_type === 'video_url') {
      window.open(item.file_path, '_blank', 'noopener,noreferrer');
      return;
    }
    try {
      const url = await fetchProtectedBlobUrl(`/admin/media/${item.id}/file`);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Media Galeri</h1>
          <p className="page-subtitle">Unggah foto kegiatan (multi-upload), video, atau tautan video.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openUpload} disabled={!groups.length}>
          <Plus size={16} /> Tambah Media
        </button>
      </div>

      {loading ? (
        <div className="card state-box">Memuat galeri media...</div>
      ) : error ? (
        <div className="card state-box" style={{ color: 'var(--danger)' }}>{error}</div>
      ) : !items.length ? (
        <div className="card state-box">Belum ada foto atau video yang diunggah.</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' }}>
          {items.map((item) => (
            <div key={item.id} className="card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <ProtectedThumb media={item} />
              <div style={{ padding: '0.9rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{item.title}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {item.group?.group_name || '-'} {item.program ? `• ${item.program.title}` : ''}
                </div>
                {item.description && (
                  <p style={{ margin: '0.2rem 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{item.description}</p>
                )}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.35rem', marginTop: 'auto', paddingTop: '0.6rem' }}>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => previewMedia(item)} title="Buka">
                    <ExternalLink size={14} />
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditItem({ ...item, program_id: item.program_id || '' })}>
                    <Pencil size={14} />
                  </button>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => setConfirmTarget(item)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {uploadModal && (
        <div className="modal-backdrop">
          <div className="modal-panel">
            <div className="modal-header">
              <h3 className="modal-title">Tambah Media</h3>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
              <button type="button" className={`btn btn-sm ${mode === 'files' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setMode('files')}>
                <Upload size={14} /> Upload Foto/Video
              </button>
              <button type="button" className={`btn btn-sm ${mode === 'url' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setMode('url')}>
                <LinkIcon size={14} /> Tautan Video URL
              </button>
            </div>
            <form onSubmit={handleUpload}>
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
                  <label className="form-label">Program Kerja (Opsional)</label>
                  <select className="form-control" value={form.program_id} onChange={(e) => setForm({ ...form, program_id: e.target.value })}>
                    <option value="">Tanpa Program</option>
                    {programs.map((p) => (
                      <option key={p.id} value={p.id}>{p.title}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Judul {mode === 'files' ? '(Opsional, otomatis dari nama file)' : ''}</label>
                <input className="form-control" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required={mode === 'url'} />
              </div>

              {mode === 'files' ? (
                <div className="form-group">
                  <label className="form-label">Pilih File (JPG, PNG, WEBP, MP4, WEBM — maks 10 file)</label>
                  <input type="file" multiple accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" className="form-control" onChange={(e) => setFiles(e.target.files)} required />
                </div>
              ) : (
                <div className="form-group">
                  <label className="form-label">URL Video (YouTube / Vimeo / dll)</label>
                  <input type="url" className="form-control" value={form.video_url} onChange={(e) => setForm({ ...form, video_url: e.target.value })} placeholder="https://..." required />
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Deskripsi</label>
                <textarea className="form-control" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setUploadModal(false)}>Batal</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Mengunggah...' : 'Simpan'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editItem && (
        <div className="modal-backdrop">
          <div className="modal-panel" style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <h3 className="modal-title">Edit Metadata Media</h3>
            </div>
            <form onSubmit={handleUpdate}>
              <div className="form-group">
                <label className="form-label">Judul</label>
                <input className="form-control" value={editItem.title} onChange={(e) => setEditItem({ ...editItem, title: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Program Kerja</label>
                <select className="form-control" value={editItem.program_id} onChange={(e) => setEditItem({ ...editItem, program_id: e.target.value })}>
                  <option value="">Tanpa Program</option>
                  {programs.map((p) => (
                    <option key={p.id} value={p.id}>{p.title}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Deskripsi</label>
                <textarea className="form-control" rows={3} value={editItem.description || ''} onChange={(e) => setEditItem({ ...editItem, description: e.target.value })} />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setEditItem(null)}>Batal</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title="Hapus Media"
        message={`Apakah Anda yakin ingin menghapus media "${confirmTarget?.title}"?`}
        onConfirm={handleDelete}
        onCancel={() => setConfirmTarget(null)}
        loading={saving}
      />
    </div>
  );
}
