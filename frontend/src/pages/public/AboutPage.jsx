import { BookOpen, Building2, Presentation, Users } from 'lucide-react';
import { PARTNER_CAMPUSES } from '../../constants/campuses';

const pillars = [
  {
    icon: BookOpen,
    color: 'var(--brand-primary)',
    bg: 'var(--brand-soft)',
    title: 'Arsip Laporan & Program',
    desc: 'Menyimpan laporan kegiatan, program kerja desa, foto, dan video dokumentasi.',
  },
  {
    icon: Presentation,
    color: 'var(--brand-accent)',
    bg: 'var(--success-soft)',
    title: 'Studio Presentasi',
    desc: 'Menyusun draf slide dari dokumen laporan untuk diedit, diputar di browser, dan diekspor ke PPTX/PDF.',
  },
  {
    icon: Building2,
    color: 'var(--warning)',
    bg: 'var(--warning-soft)',
    title: 'Empat Kampus Mitra',
    desc: 'Pengelolaan data terpisah untuk UGM, UBN, UNU Jogja, dan UNPATTI dalam satu portal bersama.',
  },
];

export default function AboutPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '980px', margin: '0 auto' }}>
      <div className="card" style={{ padding: '2rem' }}>
        <h1 className="page-title" style={{ marginBottom: '0.65rem', fontSize: '1.65rem' }}>
          Konsorsium Living Labs Kampus
        </h1>
        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0 }}>
          Portal dokumentasi kegiatan KKN yang dikelola oleh administrator kampus, editor, dosen pembimbing, dan mahasiswa dari UGM, UBN, UNU Jogja, dan UNPATTI sebelum dipublikasikan.
        </p>
      </div>

      <div className="campus-partner-grid">
        {PARTNER_CAMPUSES.map((campus) => (
          <div key={campus.code} className="card campus-partner-card">
            <div className="campus-partner-logo-wrap">
              <img src={campus.logo} alt={campus.alt} loading="lazy" />
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>{campus.shortName}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.35 }}>{campus.fullName}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
        {pillars.map(({ icon: Icon, color, bg, title, desc }) => (
          <div key={title} className="card" style={{ padding: '1.4rem' }}>
            <span className="stat-icon" style={{ background: bg, color, marginBottom: '0.85rem' }}>
              <Icon size={19} />
            </span>
            <h2 style={{ margin: '0 0 0.45rem', fontSize: '1.05rem' }}>{title}</h2>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.65 }}>{desc}</p>
          </div>
        ))}
      </div>

      <div className="card" style={{ padding: '1.35rem 1.75rem', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <span className="stat-icon" style={{ background: 'var(--warning-soft)', color: 'var(--warning)' }}>
          <Users size={19} />
        </span>
        <div style={{ flex: 1, minWidth: '240px' }}>
          <div style={{ fontWeight: 700, fontSize: '0.98rem' }}>Alur Verifikasi</div>
          <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
            Dosen memberi tugas, mahasiswa mengunggah laporan/foto/PPT, dan dosen memverifikasi sebelum publikasi.
          </div>
        </div>
      </div>
    </div>
  );
}
