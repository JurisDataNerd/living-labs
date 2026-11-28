import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const demoAccounts = [
  { label: 'Super Admin', role: 'Semua Kampus', email: 'superadmin@kkn.local', password: 'SuperAdmin2026!' },
  { label: 'Admin UNU Jogja', role: 'Admin Kampus', email: 'admin.unu@kkn.local', password: 'AdminUNU2026!' },
  { label: 'Dosen UNU Jogja', role: 'Dosen Pembimbing', email: 'dosen.unu@kkn.local', password: 'DosenUNU2026!' },
  { label: 'Mahasiswa UNU Jogja', role: 'Khoirul Anam', email: 'khoirul.anam@unu.kkn.local', password: 'MahasiswaUNU2026!' },
];

export default function LoginPage() {
  const { user, login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const getDefaultRoute = (role) => {
    if (role === 'student') return '/student/tasks';
    if (role === 'lecturer') return '/lecturer/mandates';
    return '/admin';
  };

  if (user) {
    return <Navigate to={getDefaultRoute(user.role)} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const loggedUser = await login(email, password);
      addToast('Berhasil masuk ke portal.');
      navigate(getDefaultRoute(loggedUser.role));
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (account) => {
    setEmail(account.email);
    setPassword(account.password);
    setError('');
    setSubmitting(true);
    try {
      const loggedUser = await login(account.email, account.password);
      addToast(`Masuk sebagai ${account.label}.`);
      navigate(getDefaultRoute(loggedUser.role));
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)',
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="card"
        style={{ width: '100%', maxWidth: '430px', padding: '2rem', boxShadow: 'var(--shadow-lg)' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1rem' }}>
          <span
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #1d4ed8 0%, #0f766e 100%)',
              color: '#fff',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <BookOpen size={19} />
          </span>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.3rem', lineHeight: 1.2 }}>Living Lab & Labsos</h1>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Portal Diseminasi & AI Studio</div>
          </div>
        </div>
        <p style={{ margin: '0 0 1.4rem', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
          Masuk sebagai Administrator, Editor, Dosen Pembimbing, atau Mahasiswa.
        </p>

        {error && (
          <div
            style={{
              background: 'var(--danger-soft)',
              color: '#991b1b',
              padding: '0.7rem 0.9rem',
              borderRadius: '6px',
              fontSize: '0.875rem',
              marginBottom: '1rem',
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@kampus.ac.id"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }} disabled={submitting}>
            {submitting ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <div style={{ marginTop: '1.35rem', paddingTop: '1.1rem', borderTop: '1px solid var(--border-color)' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.6rem' }}>
            Demo Akun Presentasi (1-Klik Masuk)
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.5rem' }}>
            {demoAccounts.map((acc) => (
              <button
                key={acc.email}
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={submitting}
                onClick={() => handleDemoLogin(acc)}
                style={{ flexDirection: 'column', alignItems: 'flex-start', padding: '0.5rem 0.65rem', textAlign: 'left', gap: '0.1rem' }}
              >
                <span style={{ fontWeight: 600, fontSize: '0.8rem', color: 'var(--text-primary)' }}>{acc.label}</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{acc.role}</span>
              </button>
            ))}
          </div>
        </div>

        <div style={{ marginTop: '1.25rem', textAlign: 'center' }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.84rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
            <ArrowLeft size={14} /> Kembali ke Portal Publik
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
