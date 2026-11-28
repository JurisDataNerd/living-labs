import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  Compass,
  FileText,
  FolderKanban,
  Image as ImageIcon,
  MapPin,
  Play,
  Presentation,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import { apiRequest } from '../../services/api';
import bandaHeroImg from '../../assets/banda-neira-hero.jpg';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

const bandaTags = ['Gunung Api Banda', 'Pala & Fuli Merah', 'Bahari Maluku', 'Benteng Belgica'];

export default function HomePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [heroQuery, setHeroQuery] = useState('');
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    apiRequest('/public/home')
      .then((res) => setData(res))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const q = heroQuery.trim();
    if (q) navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  if (loading) return <div className="card state-box">Memuat beranda Living Lab & Labsos Banda Neira...</div>;
  if (error) return <div className="card state-box" style={{ color: 'var(--danger)' }}>{error}</div>;

  const fadeUp = shouldReduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 20 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.1 },
        transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
      };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2.75rem' }}>
      <section className="hero-banner">
        <div
          className="hero-bg-photo"
          style={{ backgroundImage: `url(${bandaHeroImg})` }}
        />
        <div className="hero-banner-overlay" />

        <div className="hero-inner">
          <div className="hero-grid">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  padding: '0.35rem 0.9rem',
                  borderRadius: '999px',
                  background: 'rgba(255,255,255,0.14)',
                  border: '1px solid rgba(255,255,255,0.24)',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  marginBottom: '1rem',
                  backdropFilter: 'blur(8px)',
                }}
              >
                <MapPin size={14} style={{ color: '#fcd34d' }} />
                Kepulauan Banda Neira • Maluku Tengah
              </div>

              <h1
                className="display-heading"
                style={{
                  margin: '0 0 0.95rem',
                  fontSize: 'clamp(2rem, 3.8vw, 3rem)',
                  lineHeight: 1.12,
                  fontWeight: 700,
                }}
              >
                Jejak Pengabdian &amp; Inovasi di Bumi Pala Banda Neira
              </h1>

              <p style={{ margin: '0 0 1.35rem', maxWidth: '600px', color: '#e2e8f0', fontSize: '1.02rem', lineHeight: 1.68 }}>
                Portal resmi Living Lab &amp; Labsos untuk mendokumentasikan laporan lapangan, ketertelusuran komoditas pala &amp; bahari, galeri visual, serta presentasi interaktif lintas kampus.
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '1.35rem' }}>
                {bandaTags.map((tag) => (
                  <span
                    key={tag}
                    style={{
                      padding: '0.28rem 0.72rem',
                      borderRadius: '999px',
                      background: 'rgba(8, 47, 73, 0.45)',
                      border: '1px solid rgba(255,255,255,0.2)',
                      fontSize: '0.76rem',
                      color: '#f1f5f9',
                      backdropFilter: 'blur(6px)',
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <form onSubmit={handleHeroSearch} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem', maxWidth: '520px', marginBottom: '1.35rem' }}>
                <div style={{ flex: 1, minWidth: '220px', position: 'relative' }}>
                  <Search size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                  <input
                    type="search"
                    className="form-control"
                    value={heroQuery}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    placeholder="Cari laporan Banda Neira, program, atau desa..."
                    style={{ paddingLeft: '2.55rem', height: '44px', border: 'none', borderRadius: '999px', boxShadow: '0 8px 20px rgba(0,0,0,0.16)' }}
                  />
                </div>
                <button type="submit" className="btn btn-primary" style={{ height: '44px', paddingInline: '1.35rem', borderRadius: '999px', background: '#0e7490' }}>
                  Cari
                </button>
              </form>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                <Link to="/reports" className="btn btn-primary" style={{ borderRadius: '999px', padding: '0.65rem 1.3rem', background: '#d97706' }}>
                  Jelajahi Laporan <ArrowRight size={16} />
                </Link>
                <Link
                  to="/presentations"
                  className="btn btn-secondary"
                  style={{ borderRadius: '999px', padding: '0.65rem 1.3rem', background: 'rgba(255,255,255,0.14)', color: '#fff', borderColor: 'rgba(255,255,255,0.28)', backdropFilter: 'blur(8px)' }}
                >
                  <Play size={15} /> Putar Presentasi
                </Link>
              </div>
            </motion.div>

            <motion.div
              className="hero-glass-panel"
              style={{ borderRadius: '18px', padding: '1.5rem' }}
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.95 }}
              animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: [0, -7, 0] }}
              transition={
                shouldReduceMotion
                  ? { duration: 0.3 }
                  : {
                      opacity: { duration: 0.5, delay: 0.15 },
                      scale: { duration: 0.5, delay: 0.15 },
                      y: { duration: 6, repeat: Infinity, ease: 'easeInOut' },
                    }
              }
            >
              <div style={{ fontSize: '0.76rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#fcd34d', fontWeight: 700, marginBottom: '1rem' }}>
                Ekosistem Living Lab
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                  <span className="stat-icon" style={{ background: 'rgba(14,165,233,0.24)', color: '#7dd3fc' }}>
                    <Compass size={18} />
                  </span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Nusa Pala &amp; Bahari</div>
                    <div style={{ fontSize: '0.8rem', color: '#e2e8f0' }}>Pala Banda, Fuli Merah, Cengkeh &amp; Ikan Asar</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                  <span className="stat-icon" style={{ background: 'rgba(16,185,129,0.24)', color: '#6ee7b7' }}>
                    <Presentation size={18} />
                  </span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{data.stats.presentations ?? 0} Presentasi Publik</div>
                    <div style={{ fontSize: '0.8rem', color: '#e2e8f0' }}>Slideshow web animasi &amp; ekspor PPTX/PDF</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                  <span className="stat-icon" style={{ background: 'rgba(245,158,11,0.24)', color: '#fcd34d' }}>
                    <Sparkles size={18} />
                  </span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>AI Diseminasi Studio</div>
                    <div style={{ fontSize: '0.8rem', color: '#e2e8f0' }}>Ekstraksi PDF laporan menjadi slide terstruktur</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        <svg className="hero-wave" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true">
          <path
            fill="var(--bg-page)"
            d="M0,28 C260,64 480,0 740,32 C980,62 1220,10 1440,34 L1440,60 L0,60 Z"
          />
        </svg>
      </section>

      <motion.section {...fadeUp} className="floating-stats-dock">
        <Link to="/groups" className="floating-stat-cell">
          <span className="stat-icon" style={{ width: '44px', height: '44px', background: '#e0f2fe', color: '#0369a1', borderRadius: '12px' }}>
            <Users size={20} />
          </span>
          <div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, lineHeight: 1.1 }}>{data.stats.groups}</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Kelompok Aktif</div>
          </div>
        </Link>
        <Link to="/reports" className="floating-stat-cell">
          <span className="stat-icon" style={{ width: '44px', height: '44px', background: '#ccfbf1', color: '#0f766e', borderRadius: '12px' }}>
            <FileText size={20} />
          </span>
          <div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, lineHeight: 1.1 }}>{data.stats.reports}</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Laporan Terbit</div>
          </div>
        </Link>
        <Link to="/programs" className="floating-stat-cell">
          <span className="stat-icon" style={{ width: '44px', height: '44px', background: '#fef3c7', color: '#b45309', borderRadius: '12px' }}>
            <FolderKanban size={20} />
          </span>
          <div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, lineHeight: 1.1 }}>{data.stats.programs}</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Program Kerja</div>
          </div>
        </Link>
        <Link to="/gallery" className="floating-stat-cell">
          <span className="stat-icon" style={{ width: '44px', height: '44px', background: '#dbeafe', color: '#1d4ed8', borderRadius: '12px' }}>
            <ImageIcon size={20} />
          </span>
          <div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, lineHeight: 1.1 }}>{data.stats.media}</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Dokumentasi Media</div>
          </div>
        </Link>
      </motion.section>

      {data.latest_media?.length > 0 && (
        <motion.section {...fadeUp}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.15rem', gap: '1rem', flexWrap: 'wrap' }}>
            <div>
              <span className="badge badge-primary" style={{ marginBottom: '0.4rem' }}>Galeri Visual</span>
              <h2 className="display-heading" style={{ margin: 0, fontSize: '1.65rem', fontWeight: 700 }}>Potret Lapangan Banda Neira</h2>
            </div>
            <Link to="/gallery" style={{ color: '#0e7490', fontSize: '0.9rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
              Lihat seluruh galeri <ArrowRight size={15} />
            </Link>
          </div>

          <div className="bento-gallery">
            {data.latest_media.slice(0, 5).map((m, idx) => (
              <Link key={m.id} to="/gallery" className={`bento-item ${idx === 0 ? 'featured' : ''}`}>
                <img src={`${API_BASE}/public/media/${m.id}/thumbnail`} alt={m.title} />
                <div className="bento-caption">
                  <span style={{ fontSize: '0.72rem', color: '#7dd3fc', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    {m.group?.group_name}
                  </span>
                  <div style={{ fontWeight: 700, fontSize: idx === 0 ? '1.15rem' : '0.9rem', lineHeight: 1.3, marginTop: '0.2rem' }}>
                    {m.title}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </motion.section>
      )}

      <motion.section {...fadeUp}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.15rem', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <span className="badge badge-success" style={{ marginBottom: '0.4rem' }}>Publikasi Resmi</span>
            <h2 className="display-heading" style={{ margin: 0, fontSize: '1.65rem', fontWeight: 700 }}>Laporan Diseminasi Terbaru</h2>
          </div>
          <Link to="/reports" style={{ color: '#0e7490', fontSize: '0.9rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
            Lihat semua laporan <ArrowRight size={15} />
          </Link>
        </div>

        {!data.latest_reports?.length ? (
          <div className="card state-box">Belum ada laporan yang dipublikasikan.</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(275px, 1fr))', gap: '1.1rem' }}>
            {data.latest_reports.map((report, idx) => (
              <motion.div
                key={report.id}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                whileHover={shouldReduceMotion ? undefined : { y: -5 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
              >
                <Link
                  to={`/reports/${report.slug}`}
                  className="card"
                  style={{
                    padding: '1.35rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.55rem',
                    height: '100%',
                    borderRadius: '16px',
                    boxShadow: '0 8px 24px rgba(15, 23, 42, 0.05)',
                  }}
                >
                  <div style={{ fontSize: '0.78rem', color: '#0e7490', fontWeight: 700 }}>
                    {report.group?.group_name}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '1.05rem', lineHeight: 1.38 }}>{report.title}</div>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                    {report.abstract ? report.abstract.slice(0, 120) + (report.abstract.length > 120 ? '...' : '') : 'Lihat detail laporan kegiatan.'}
                  </p>
                  {report.categories?.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginTop: 'auto', paddingTop: '0.6rem' }}>
                      {report.categories.slice(0, 2).map((c) => (
                        <span key={c.id} className="badge badge-neutral">{c.name}</span>
                      ))}
                    </div>
                  )}
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </motion.section>

      <motion.section {...fadeUp}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.15rem', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <span className="badge badge-warning" style={{ marginBottom: '0.4rem' }}>Aksi Nyata</span>
            <h2 className="display-heading" style={{ margin: 0, fontSize: '1.65rem', fontWeight: 700 }}>Program Kerja Unggulan</h2>
          </div>
          <Link to="/programs" style={{ color: '#0e7490', fontSize: '0.9rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
            Lihat semua program <ArrowRight size={15} />
          </Link>
        </div>

        {!data.latest_programs?.length ? (
          <div className="card state-box">Belum ada program kerja terdokumentasi.</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(275px, 1fr))', gap: '1.1rem' }}>
            {data.latest_programs.map((program, idx) => (
              <motion.div
                key={program.id}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                whileHover={shouldReduceMotion ? undefined : { y: -5 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
              >
                <Link
                  to={`/programs/${program.id}`}
                  className="card"
                  style={{
                    padding: '1.35rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.55rem',
                    height: '100%',
                    borderRadius: '16px',
                    boxShadow: '0 8px 24px rgba(15, 23, 42, 0.05)',
                  }}
                >
                  <div style={{ fontSize: '0.78rem', color: '#b45309', fontWeight: 700 }}>
                    {program.group?.group_name}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '1.05rem', lineHeight: 1.38 }}>{program.title}</div>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                    {program.description ? program.description.slice(0, 120) + (program.description.length > 120 ? '...' : '') : 'Detail program kerja.'}
                  </p>
                  <div style={{ marginTop: 'auto', paddingTop: '0.6rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                      <Calendar size={13} />
                      {program.implementation_date ? new Date(program.implementation_date).toLocaleDateString('id-ID') : '-'}
                    </span>
                    <span className="badge badge-neutral">{program.media_count ?? 0} Media</span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </motion.section>

      <motion.section
        {...fadeUp}
        style={{
          borderRadius: '20px',
          padding: '2.2rem 2rem',
          background: 'linear-gradient(125deg, #082f49 0%, #0e7490 65%, #115e59 100%)',
          color: '#f8fafc',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1.5rem',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <div style={{ maxWidth: '620px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.78rem', color: '#fcd34d', fontWeight: 700, marginBottom: '0.5rem' }}>
            <Sparkles size={14} /> AI DISEMINASI STUDIO
          </div>
          <h2 className="display-heading" style={{ margin: '0 0 0.5rem', fontSize: '1.6rem' }}>
            Siap Presentasikan Hasil Pengabdian Banda Neira?
          </h2>
          <p style={{ margin: 0, color: '#cbd5e1', fontSize: '0.94rem', lineHeight: 1.6 }}>
            Putar slide diseminasi animasi langsung di browser atau unduh materi presentasi dalam format PowerPoint (PPTX) dan PDF.
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.7rem' }}>
          <Link to="/presentations" className="btn btn-primary" style={{ borderRadius: '999px', padding: '0.65rem 1.35rem', background: '#d97706' }}>
            <Play size={15} /> Buka Presentasi
          </Link>
          <Link to="/admin/login" className="btn btn-secondary" style={{ borderRadius: '999px', padding: '0.65rem 1.35rem', background: 'rgba(255,255,255,0.14)', color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }}>
            Masuk Workspace
          </Link>
        </div>
      </motion.section>
    </div>
  );
}
