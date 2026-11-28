import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import ConfirmDialog from '../../components/ConfirmDialog';

const emptyGroup = {
  group_name: '',
  academic_year: '2025/2026',
  period: 'Gelombang I',
  village_id: '',
  campus_id: '',
  leader_name: '',
  description: '',
  status: 'active',
};

const emptyVillage = {
  village_name: '',
  district: '',
  regency: '',
  province: '',
  description: '',
};

export default function GroupsPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const isSuperAdmin = user?.role === 'super_admin';

  const [tab, setTab] = useState('groups');
  const [groups, setGroups] = useState([]);
  const [villages, setVillages] = useState([]);
  const [campuses, setCampuses] = useState([]);
  const [campusFilter, setCampusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [groupModal, setGroupModal] = useState(null);
  const [groupForm, setGroupForm] = useState(emptyGroup);
  const [villageModal, setVillageModal] = useState(null);
  const [villageForm, setVillageForm] = useState(emptyVillage);
  const [saving, setSaving] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const loadData = async (selectedCampus = campusFilter) => {
    setLoading(true);
    setError('');
    try {
      const qs = selectedCampus ? `?campus_id=${selectedCampus}` : '';
      const [gRes, vRes, cRes] = await Promise.all([
        apiRequest(`/admin/groups${qs}`),
        apiRequest('/admin/villages'),
        apiRequest('/admin/campuses'),
      ]);
      setGroups(gRes.data);
      setVillages(vRes.data);
      setCampuses(cRes.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreateGroup = () => {
    setGroupForm({
      ...emptyGroup,
      village_id: villages[0]?.id || '',
      campus_id: isSuperAdmin ? (campuses[0]?.id || '') : (user?.campus_id || ''),
    });
    setGroupModal({ mode: 'create' });
  };

  const openEditGroup = (group) => {
    setGroupForm({
      group_name: group.group_name,
      academic_year: group.academic_year,
      period: group.period,
      village_id: group.village_id,
      campus_id: group.campus_id || '',
      leader_name: group.leader_name,
      description: group.description || '',
      status: group.status,
    });
    setGroupModal({ mode: 'edit', id: group.id });
  };

  const saveGroup = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (groupModal.mode === 'create') {
        await apiRequest('/admin/groups', { method: 'POST', body: JSON.stringify(groupForm) });
        addToast('Kelompok berhasil ditambahkan.');
      } else {
        await apiRequest(`/admin/groups/${groupModal.id}`, { method: 'PUT', body: JSON.stringify(groupForm) });
        addToast('Kelompok berhasil diperbarui.');
      }
      setGroupModal(null);
      loadData();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const openCreateVillage = () => {
    setVillageForm(emptyVillage);
    setVillageModal({ mode: 'create' });
  };

  const openEditVillage = (village) => {
    setVillageForm({
      village_name: village.village_name,
      district: village.district,
      regency: village.regency,
      province: village.province,
      description: village.description || '',
    });
    setVillageModal({ mode: 'edit', id: village.id });
  };

  const saveVillage = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (villageModal.mode === 'create') {
        await apiRequest('/admin/villages', { method: 'POST', body: JSON.stringify(villageForm) });
        addToast('Data desa berhasil ditambahkan.');
      } else {
        await apiRequest(`/admin/villages/${villageModal.id}`, { method: 'PUT', body: JSON.stringify(villageForm) });
        addToast('Data desa berhasil diperbarui.');
      }
      setVillageModal(null);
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
      const endpoint = confirmTarget.type === 'group'
        ? `/admin/groups/${confirmTarget.id}`
        : `/admin/villages/${confirmTarget.id}`;
      await apiRequest(endpoint, { method: 'DELETE' });
      addToast('Data berhasil dihapus.');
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
          <h1 className="page-title">Kelompok & Desa</h1>
          <p className="page-subtitle">Kelola data desa lokasi Living Lab & Labsos dan kelompok mahasiswa.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button type="button" className="btn btn-secondary" onClick={openCreateVillage}>
            <Plus size={16} /> Tambah Desa
          </button>
          <button type="button" className="btn btn-primary" onClick={openCreateGroup} disabled={!villages.length}>
            <Plus size={16} /> Tambah Kelompok
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            type="button"
            className={`btn btn-sm ${tab === 'groups' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setTab('groups')}
          >
            Kelompok ({groups.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${tab === 'villages' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setTab('villages')}
          >
            Daftar Desa ({villages.length})
          </button>
        </div>

        {isSuperAdmin && tab === 'groups' && (
          <select
            className="form-control"
            style={{ width: 'auto', minWidth: '180px' }}
            value={campusFilter}
            onChange={(e) => {
              setCampusFilter(e.target.value);
              loadData(e.target.value);
            }}
          >
            <option value="">Semua Kampus</option>
            {campuses.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        )}
      </div>

      {loading ? (
        <div className="card state-box">Memuat data...</div>
      ) : error ? (
        <div className="card state-box" style={{ color: 'var(--danger)' }}>{error}</div>
      ) : tab === 'groups' ? (
        <div className="card table-wrap">
          {!groups.length ? (
            <div className="state-box">Belum ada kelompok. Tambahkan desa terlebih dahulu lalu buat kelompok.</div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nama Kelompok</th>
                  <th>Kampus</th>
                  <th>Desa</th>
                  <th>Tahun / Periode</th>
                  <th>Ketua</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {groups.map((g) => (
                  <tr key={g.id}>
                    <td style={{ fontWeight: 600 }}>{g.group_name}</td>
                    <td><span className="badge badge-neutral">{g.campus?.name || 'Umum'}</span></td>
                    <td>{g.village?.village_name || '-'}</td>
                    <td>{g.academic_year} • {g.period}</td>
                    <td>{g.leader_name}</td>
                    <td><span className="badge badge-success">{g.status}</span></td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEditGroup(g)} style={{ marginRight: '0.35rem' }}>
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => setConfirmTarget({ type: 'group', id: g.id, name: g.group_name })}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ) : (
        <div className="card table-wrap">
          {!villages.length ? (
            <div className="state-box">Belum ada data desa.</div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Desa</th>
                  <th>Kecamatan</th>
                  <th>Kabupaten/Kota</th>
                  <th>Provinsi</th>
                  <th>Kelompok</th>
                  <th style={{ textAlign: 'right' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {villages.map((v) => (
                  <tr key={v.id}>
                    <td style={{ fontWeight: 600 }}>{v.village_name}</td>
                    <td>{v.district}</td>
                    <td>{v.regency}</td>
                    <td>{v.province}</td>
                    <td>{v.groups_count ?? 0}</td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEditVillage(v)} style={{ marginRight: '0.35rem' }}>
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => setConfirmTarget({ type: 'village', id: v.id, name: v.village_name })}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {groupModal && (
        <div className="modal-backdrop">
          <div className="modal-panel">
            <div className="modal-header">
              <h3 className="modal-title">{groupModal.mode === 'create' ? 'Tambah Kelompok' : 'Edit Kelompok'}</h3>
            </div>
            <form onSubmit={saveGroup}>
              <div className="form-group">
                <label className="form-label">Kampus</label>
                {isSuperAdmin ? (
                  <select className="form-control" value={groupForm.campus_id} onChange={(e) => setGroupForm({ ...groupForm, campus_id: e.target.value })}>
                    <option value="">Umum / Tanpa Kampus</option>
                    {campuses.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                ) : (
                  <input className="form-control" value={user?.campus?.name || 'Kampus Anda'} disabled />
                )}
              </div>
              <div className="form-group">
                <label className="form-label">Nama Kelompok</label>
                <input className="form-control" value={groupForm.group_name} onChange={(e) => setGroupForm({ ...groupForm, group_name: e.target.value })} required />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Tahun Akademik</label>
                  <input className="form-control" value={groupForm.academic_year} onChange={(e) => setGroupForm({ ...groupForm, academic_year: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Periode</label>
                  <input className="form-control" value={groupForm.period} onChange={(e) => setGroupForm({ ...groupForm, period: e.target.value })} required />
                </div>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Desa</label>
                  <select className="form-control" value={groupForm.village_id} onChange={(e) => setGroupForm({ ...groupForm, village_id: e.target.value })} required>
                    <option value="">Pilih Desa</option>
                    {villages.map((v) => (
                      <option key={v.id} value={v.id}>{v.village_name} ({v.district})</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Ketua Kelompok</label>
                  <input className="form-control" value={groupForm.leader_name} onChange={(e) => setGroupForm({ ...groupForm, leader_name: e.target.value })} required />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="form-control" value={groupForm.status} onChange={(e) => setGroupForm({ ...groupForm, status: e.target.value })}>
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Deskripsi</label>
                <textarea className="form-control" rows={3} value={groupForm.description} onChange={(e) => setGroupForm({ ...groupForm, description: e.target.value })} />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setGroupModal(null)}>Batal</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {villageModal && (
        <div className="modal-backdrop">
          <div className="modal-panel">
            <div className="modal-header">
              <h3 className="modal-title">{villageModal.mode === 'create' ? 'Tambah Desa' : 'Edit Desa'}</h3>
            </div>
            <form onSubmit={saveVillage}>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Nama Desa</label>
                  <input className="form-control" value={villageForm.village_name} onChange={(e) => setVillageForm({ ...villageForm, village_name: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Kecamatan</label>
                  <input className="form-control" value={villageForm.district} onChange={(e) => setVillageForm({ ...villageForm, district: e.target.value })} required />
                </div>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Kabupaten / Kota</label>
                  <input className="form-control" value={villageForm.regency} onChange={(e) => setVillageForm({ ...villageForm, regency: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Provinsi</label>
                  <input className="form-control" value={villageForm.province} onChange={(e) => setVillageForm({ ...villageForm, province: e.target.value })} required />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Deskripsi</label>
                <textarea className="form-control" rows={3} value={villageForm.description} onChange={(e) => setVillageForm({ ...villageForm, description: e.target.value })} />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setVillageModal(null)}>Batal</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title="Konfirmasi Hapus"
        message={`Apakah Anda yakin ingin menghapus "${confirmTarget?.name}"?`}
        onConfirm={handleDelete}
        onCancel={() => setConfirmTarget(null)}
        loading={saving}
      />
    </div>
  );
}
