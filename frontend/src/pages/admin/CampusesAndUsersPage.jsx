import { useEffect, useState } from 'react';
import { Building2, Plus, ShieldCheck, ShieldOff, Trash2, UserPlus } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import ConfirmDialog from '../../components/ConfirmDialog';

export default function CampusesAndUsersPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const isSuperAdmin = user?.role === 'super_admin';

  const [campuses, setCampuses] = useState([]);
  const [users, setUsers] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [campusModal, setCampusModal] = useState(false);
  const [campusForm, setCampusForm] = useState({ name: '', code: '', description: '' });

  const [userModal, setUserModal] = useState(false);
  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    password: '',
    role: isSuperAdmin ? 'admin' : 'student',
    campus_id: '',
    group_id: '',
    is_active: true,
  });

  const [saving, setSaving] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const requests = [
        apiRequest('/admin/users'),
        apiRequest('/admin/groups'),
      ];
      if (isSuperAdmin) {
        requests.push(apiRequest('/admin/campuses'));
      }
      const [uRes, gRes, cRes] = await Promise.all(requests);
      setUsers(uRes.data || []);
      setGroups(gRes.data || []);
      if (cRes) {
        setCampuses(cRes.data || []);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [isSuperAdmin]);

  const handleCreateCampus = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest('/admin/campuses', { method: 'POST', body: JSON.stringify(campusForm) });
      addToast('Kampus berhasil ditambahkan.');
      setCampusModal(false);
      setCampusForm({ name: '', code: '', description: '' });
      loadData();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...userForm,
        group_id: userForm.group_id || null,
      };
      if (!isSuperAdmin) {
        delete payload.campus_id;
      }
      await apiRequest('/admin/users', { method: 'POST', body: JSON.stringify(payload) });
      addToast('Akun pengguna berhasil dibuat.');
      setUserModal(false);
      loadData();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePrivilege = async (targetUser) => {
    try {
      await apiRequest(`/admin/users/${targetUser.id}/toggle-privilege`, { method: 'POST' });
      addToast(
        targetUser.is_active
          ? `Akses login ${targetUser.name} dinonaktifkan.`
          : `Akses login ${targetUser.name} diaktifkan.`
      );
      loadData();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleDelete = async () => {
    if (!confirmTarget) return;
    setSaving(true);
    try {
      await apiRequest(`/admin/users/${confirmTarget.id}`, { method: 'DELETE' });
      addToast('Akun pengguna berhasil dihapus.');
      setConfirmTarget(null);
      loadData();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">
            {isSuperAdmin ? 'Manajemen Kampus & Admin/Pengguna' : 'Dosen & Hak Akses Mahasiswa'}
          </h1>
          <p className="page-subtitle">
            {isSuperAdmin
              ? 'Kelola kampus (UNU Jogja, UBN, UGM, UNPATTI) dan tambahkan admin kampus, dosen, atau mahasiswa.'
              : `Tambahkan dosen atau berikan/cabut izin login mahasiswa untuk ${user?.campus?.name || 'kampus Anda'}.`}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {isSuperAdmin && (
            <button type="button" className="btn btn-secondary" onClick={() => setCampusModal(true)}>
              <Building2 size={16} /> Tambah Kampus
            </button>
          )}
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setUserForm({
                name: '',
                email: '',
                password: '',
                role: isSuperAdmin ? 'admin' : 'student',
                campus_id: campuses[0]?.id || '',
                group_id: '',
                is_active: true,
              });
              setUserModal(true);
            }}
          >
            <UserPlus size={16} /> {isSuperAdmin ? 'Tambah Admin / User' : 'Tambah Dosen / Mahasiswa'}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="card state-box">Memuat data...</div>
      ) : error ? (
        <div className="card state-box" style={{ color: 'var(--danger)' }}>{error}</div>
      ) : (
        <>
          {isSuperAdmin && (
            <div className="card" style={{ padding: '1.25rem' }}>
              <h2 style={{ margin: '0 0 0.85rem', fontSize: '1.05rem' }}>Daftar Kampus ({campuses.length})</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.85rem' }}>
                {campuses.map((c) => (
                  <div key={c.id} className="card" style={{ padding: '0.9rem', background: '#f8fafc' }}>
                    <div style={{ fontWeight: 700 }}>{c.name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Kode: {c.code}</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.4rem' }}>
                      {c.users_count ?? 0} Akun • {c.groups_count ?? 0} Kelompok
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="card table-wrap">
            {!users.length ? (
              <div className="state-box">Belum ada akun pengguna yang terdaftar.</div>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Nama</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Kampus</th>
                    <th>Kelompok</th>
                    <th>Izin Login</th>
                    <th style={{ textAlign: 'right' }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td style={{ fontWeight: 600 }}>{u.name}</td>
                      <td>{u.email}</td>
                      <td><span className="badge badge-neutral">{u.role}</span></td>
                      <td>{u.campus?.name || '-'}</td>
                      <td>{u.group?.group_name || '-'}</td>
                      <td>
                        <span className={`badge ${u.is_active ? 'badge-success' : 'badge-warning'}`}>
                          {u.is_active ? 'Aktif' : 'Dinonaktifkan'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        {u.role !== 'super_admin' && (
                          <>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleTogglePrivilege(u)}
                              title={u.is_active ? 'Cabut Izin Login' : 'Berikan Izin Login'}
                              style={{ marginRight: '0.35rem' }}
                            >
                              {u.is_active ? <ShieldOff size={14} /> : <ShieldCheck size={14} />}
                            </button>
                            {u.id !== user?.id && (
                              <button type="button" className="btn btn-danger btn-sm" onClick={() => setConfirmTarget(u)}>
                                <Trash2 size={14} />
                              </button>
                            )}
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {campusModal && (
        <div className="modal-backdrop">
          <div className="modal-panel" style={{ maxWidth: '460px' }}>
            <div className="modal-header">
              <h3 className="modal-title">Tambah Kampus Baru</h3>
            </div>
            <form onSubmit={handleCreateCampus}>
              <div className="form-group">
                <label className="form-label">Nama Kampus</label>
                <input className="form-control" value={campusForm.name} onChange={(e) => setCampusForm({ ...campusForm, name: e.target.value })} placeholder="Contoh: UNU Jogja" required />
              </div>
              <div className="form-group">
                <label className="form-label">Kode Singkat (Opsional)</label>
                <input className="form-control" value={campusForm.code} onChange={(e) => setCampusForm({ ...campusForm, code: e.target.value })} placeholder="unu-jogja" />
              </div>
              <div className="form-group">
                <label className="form-label">Deskripsi</label>
                <textarea className="form-control" rows={2} value={campusForm.description} onChange={(e) => setCampusForm({ ...campusForm, description: e.target.value })} />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setCampusModal(false)}>Batal</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {userModal && (
        <div className="modal-backdrop">
          <div className="modal-panel" style={{ maxWidth: '520px' }}>
            <div className="modal-header">
              <h3 className="modal-title">{isSuperAdmin ? 'Tambah Admin Kampus / Pengguna' : 'Tambah Akun Mahasiswa'}</h3>
            </div>
            <form onSubmit={handleCreateUser}>
              <div className="form-group">
                <label className="form-label">Nama Lengkap</label>
                <input className="form-control" value={userForm.name} onChange={(e) => setUserForm({ ...userForm, name: e.target.value })} required />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input type="email" className="form-control" value={userForm.email} onChange={(e) => setUserForm({ ...userForm, email: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input type="password" className="form-control" value={userForm.password} onChange={(e) => setUserForm({ ...userForm, password: e.target.value })} minLength={6} required />
                </div>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Role</label>
                  <select className="form-control" value={userForm.role} onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}>
                    {isSuperAdmin && <option value="admin">Admin Kampus</option>}
                    <option value="lecturer">Dosen (Lecturer)</option>
                    <option value="editor">Editor</option>
                    <option value="student">Mahasiswa (Student)</option>
                  </select>
                </div>
                {isSuperAdmin ? (
                  <div className="form-group">
                    <label className="form-label">Kampus</label>
                    <select className="form-control" value={userForm.campus_id} onChange={(e) => setUserForm({ ...userForm, campus_id: e.target.value })} required>
                      <option value="">Pilih Kampus</option>
                      {campuses.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="form-group">
                    <label className="form-label">Kelompok (Opsional)</label>
                    <select className="form-control" value={userForm.group_id} onChange={(e) => setUserForm({ ...userForm, group_id: e.target.value })}>
                      <option value="">Tanpa Kelompok</option>
                      {groups.map((g) => (
                        <option key={g.id} value={g.id}>{g.group_name}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.88rem' }}>
                <input type="checkbox" checked={userForm.is_active} onChange={(e) => setUserForm({ ...userForm, is_active: e.target.checked })} />
                Berikan izin login (Aktif)
              </label>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setUserModal(false)}>Batal</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title="Hapus Akun"
        message={`Apakah Anda yakin ingin menghapus akun "${confirmTarget?.name}"?`}
        onConfirm={handleDelete}
        onCancel={() => setConfirmTarget(null)}
        loading={saving}
      />
    </div>
  );
}
