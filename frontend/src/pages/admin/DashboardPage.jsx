import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, FolderKanban, Image, Presentation, Users, Video } from 'lucide-react';
import { apiRequest } from '../../services/api';

const statMeta = [
  { key: 'total_groups', label: 'Kelompok', icon: Users, color: '#1d4ed8', bg: '#dbeafe' },
  { key: 'total_reports', label: 'Laporan', icon: FileText, color: '#059669', bg: '#d1fae5' },
  { key: 'total_programs', label: 'Program Kerja', icon: FolderKanban, color: '#7c3aed', bg: '#ede9fe' },
  { key: 'total_photos', label: 'Foto Kegiatan', icon: Image, color: '#d97706', bg: '#fef3c7' },
  { key: 'total_videos', label: 'Video Kegiatan', icon: Video, color: '#dc2626', bg: '#fee2e2' },
  { key: 'total_presentations', label: 'Presentasi', icon: Presentation, color: '#0891b2', bg: '#cffafe' },
];

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/admin/dashboard')
      .then((res) => setData(res))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="card state-box">Memuat statistik dashboard...</div>;
  if (error) return <div className="card state-box" style={{ color: 'var(--danger)' }}>{error}</div>;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Ringkasan dokumentasi Living Lab & Labsos dari database.</p>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
          gap: '1rem',
          marginBottom: '1.5rem',
        }}
      >
        {statMeta.map(({ key, label, icon: Icon, color, bg }) => (
          <div key={key} className="card" style={{ padding: '1.15rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>{label}</span>
              <span className="stat-icon" style={{ background: bg, color }}><Icon size={18} /></span>
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>{data?.stats?.[key] ?? 0}</div>
          </div>
        ))}
      </div>

      <div className="card" style={{ padding: '1.25rem' }}>
        <h2 style={{ margin: '0 0 1rem', fontSize: '1.05rem' }}>Aktivitas Terbaru</h2>
        {!data?.recent_activities?.length ? (
          <div className="state-box" style={{ padding: '1.5rem' }}>Belum ada aktivitas terbaru.</div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tipe</th>
                  <th>Judul</th>
                  <th>Kelompok</th>
                  <th>Status</th>
                  <th>Waktu</th>
                </tr>
              </thead>
              <tbody>
                {data.recent_activities.map((item) => (
                  <tr key={`${item.type}-${item.id}`}>
                    <td>
                      <span className="badge badge-neutral">{item.type === 'report' ? 'Laporan' : 'Media'}</span>
                    </td>
                    <td style={{ fontWeight: 500 }}>{item.title}</td>
                    <td>{item.context || '-'}</td>
                    <td>
                      <span className={`badge ${item.status === 'published' ? 'badge-success' : 'badge-warning'}`}>
                        {item.status}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                      {item.timestamp ? new Date(item.timestamp).toLocaleString('id-ID') : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </motion.div>
  );
}
