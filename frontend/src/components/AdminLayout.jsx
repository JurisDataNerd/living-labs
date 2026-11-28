import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  CheckSquare,
  ExternalLink,
  FileText,
  FolderKanban,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Presentation,
  Shield,
  Sparkles,
  Tags,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const cmsNavItems = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/groups', label: 'Kelompok & Desa', icon: Users },
  { to: '/admin/reports', label: 'Laporan', icon: FileText },
  { to: '/admin/programs', label: 'Program Kerja', icon: FolderKanban },
  { to: '/admin/media', label: 'Media Galeri', icon: ImageIcon },
  { to: '/admin/presentations', label: 'Presentasi', icon: Presentation },
  { to: '/admin/ai-studio', label: 'AI Studio', icon: Sparkles },
  { to: '/admin/categories', label: 'Kategori', icon: Tags },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isStudent = user?.role === 'student';
  const isLecturer = user?.role === 'lecturer';
  const isAdmin = user?.role === 'super_admin' || user?.role === 'admin';

  const navItems = isStudent
    ? [{ to: '/student/tasks', label: 'Tugas & Plan Saya', icon: CheckSquare }]
    : isLecturer
    ? [{ to: '/lecturer/mandates', label: 'Mandat & Verifikasi', icon: CheckSquare }]
    : [
        cmsNavItems[0],
        ...(isAdmin
          ? [
              {
                to: '/admin/users',
                label: user?.role === 'super_admin' ? 'Kampus & Admin' : 'Dosen & Mahasiswa',
                icon: Shield,
              },
            ]
          : []),
        ...cmsNavItems.slice(1),
      ];

  const roleLabels = {
    super_admin: 'Super Admin',
    admin: 'Admin Kampus',
    editor: 'Editor Kampus',
    lecturer: 'Dosen Pembimbing',
    student: 'Mahasiswa',
  };

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <div
        className={sidebarOpen ? 'admin-sidebar-backdrop open' : 'admin-sidebar-backdrop'}
        onClick={() => setSidebarOpen(false)}
      />
      <aside className={sidebarOpen ? 'admin-sidebar open' : 'admin-sidebar'}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 0.5rem 1.25rem' }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1.05rem', letterSpacing: '-0.01em' }}>Living Lab & Labsos</div>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
              {isStudent ? 'Workspace Mahasiswa' : isLecturer ? 'Workspace Dosen' : 'Admin & Studio Panel'}
            </div>
          </div>
          <button
            type="button"
            className="btn btn-sm mobile-only"
            onClick={() => setSidebarOpen(false)}
            style={{ background: 'transparent', color: '#fff' }}
            aria-label="Tutup Menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', flex: 1, overflowY: 'auto' }}>
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setSidebarOpen(false)}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '0.65rem',
                padding: '0.65rem 0.8rem',
                borderRadius: '8px',
                fontSize: '0.9rem',
                fontWeight: 500,
                background: isActive ? 'var(--bg-sidebar-active)' : 'transparent',
                color: isActive ? '#ffffff' : '#cbd5e1',
              })}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div style={{ borderTop: '1px solid #1e293b', paddingTop: '0.9rem', marginTop: '0.9rem' }}>
          <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{user?.name}</div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.2rem' }}>{user?.email}</div>
          <div style={{ fontSize: '0.72rem', color: '#60a5fa', fontWeight: 600, marginBottom: '0.75rem' }}>
            {roleLabels[user?.role] || user?.role}
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="btn btn-sm"
            style={{ width: '100%', background: '#1e293b', color: '#f8fafc', justifyContent: 'flex-start' }}
          >
            <LogOut size={16} />
            Keluar
          </button>
        </div>
      </aside>

      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <header
          style={{
            background: 'var(--bg-surface)',
            borderBottom: '1px solid var(--border-color)',
            padding: '0.75rem 1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            position: 'sticky',
            top: 0,
            zIndex: 30,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm mobile-only"
              onClick={() => setSidebarOpen((v) => !v)}
              aria-label="Toggle Menu"
            >
              <Menu size={18} />
            </button>
            <span className="badge badge-primary">
              {roleLabels[user?.role] || user?.role}
              {user?.campus?.name ? ` • ${user.campus.name}` : ''}
            </span>
          </div>
          <Link to="/" className="btn btn-secondary btn-sm">
            <ExternalLink size={14} /> Portal Publik
          </Link>
        </header>

        <main style={{ padding: '1.5rem', maxWidth: '1280px', width: '100%', margin: '0 auto' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
