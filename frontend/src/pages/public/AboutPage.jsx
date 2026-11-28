import { BookOpen, Building2, Sparkles, Users } from 'lucide-react';

const pillars = [
  {
    icon: BookOpen,
    color: '#1d4ed8',
    bg: '#dbeafe',
    title: 'Dokumentasi Terpadu',
    desc: 'Mengarsipkan laporan kegiatan, program kerja desa, foto lapangan, dan video dokumentasi secara rapi dan mudah ditelusuri.',
  },
  {
    icon: Sparkles,
    color: '#0f766e',
    bg: '#ccfbf1',
    title: 'AI Diseminasi Studio',
    desc: 'Membantu ekstraksi dokumen laporan untuk menghasilkan struktur presentasi yang informatif, dapat diedit, serta diekspor ke PPTX dan PDF.',
  },
  {
    icon: Building2,
    color: '#7c3aed',
    bg: '#ede9fe',
    title: 'Kolaborasi Multi-Kampus',
    desc: 'Mendukung pengelolaan kelompok lintas perguruan tinggi (UNU Jogja, UBN, UGM, Umpati) dengan isolasi data masing-masing kampus.',
  },
];

export default function AboutPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '980px', margin: '0 auto' }}>
      <div className="card" style={{ padding: '2rem' }}>
        <span className="badge badge-primary" style={{ marginBottom: '0.75rem' }}>Tentang Platform</span>
        <h1 className="page-title" style={{ marginBottom: '0.75rem', fontSize: '1.7rem' }}>
          Tentang Portal Living Lab & Labsos
        </h1>
        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75, marginBottom: '1rem' }}>
          Portal Living Lab & Labsos adalah sistem informasi akademik untuk mendokumentasikan, mempublikasikan, dan mendiseminasikan hasil kegiatan pengabdian serta laboratorium sosial masyarakat secara transparan dan terstruktur.
        </p>
        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75, margin: 0 }}>
          Seluruh laporan kegiatan, program kerja desa, foto dokumentasi, video lapangan, serta materi presentasi dikelola melalui CMS terpusat oleh administrator, editor, dosen pembimbing, dan mahasiswa sebelum dipublikasikan kepada masyarakat luas.
        </p>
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

      <div className="card" style={{ padding: '1.5rem 2rem', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <span className="stat-icon" style={{ background: '#fef3c7', color: '#d97706' }}>
          <Users size={19} />
        </span>
        <div style={{ flex: 1, minWidth: '240px' }}>
          <div style={{ fontWeight: 700, fontSize: '0.98rem' }}>Alur Verifikasi Berjenjang</div>
          <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
            Dosen memberikan mandat tugas, mahasiswa mengunggah bukti lengkap (Laporan, Foto, PPT), lalu dosen memverifikasi sebelum publikasi.
          </div>
        </div>
      </div>
    </div>
  );
}
