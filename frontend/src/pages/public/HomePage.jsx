import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { PARTNER_CAMPUSES, resolveCampusMeta } from '../../constants/campuses';
import { CampusBadge } from '../../components/CampusLogos';
import bandaHeroImg from '../../assets/banda-neira-hero.jpg';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export default function HomePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/public/home')
      .then((res) => setData(res))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="card state-box">Memuat halaman...</div>;
  if (error) return <div className="card state-box" style={{ color: 'var(--danger)' }}>{error}</div>;

  const campusCountMap = {};
  for (const c of data?.campuses || []) {
    const meta = resolveCampusMeta(c);
    if (meta) {
      campusCountMap[meta.code] = c.groups_count ?? 0;
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2.25rem' }}>
      <section className="card consortium-hero">
        <div className="consortium-hero-grid">
          <div className="consortium-hero-copy">
            <h1 className="consortium-hero-title">
              Konsorsium Living Labs Kampus
            </h1>

            <p className="consortium-hero-desc">
              Arsip laporan, program kerja, galeri kegiatan, dan materi presentasi KKN kolaborasi UGM, UBN, UNU, dan UNPATTI.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', marginBottom: '1.25rem' }}>
              <Link to="/reports" className="btn btn-primary">
                Lihat Laporan <ArrowRight size={16} />
              </Link>
              <Link to="/groups" className="btn btn-secondary">
                Daftar Kelompok
              </Link>
            </div>

            <div className="consortium-meta-bar">
              <Link to="/groups" className="consortium-meta-item">
                <strong>{data.stats.groups}</strong> Kelompok
              </Link>
              <Link to="/reports" className="consortium-meta-item">
                <strong>{data.stats.reports}</strong> Laporan
              </Link>
              <Link to="/programs" className="consortium-meta-item">
                <strong>{data.stats.programs}</strong> Program
              </Link>
              <Link to="/gallery" className="consortium-meta-item">
                <strong>{data.stats.media}</strong> Media
              </Link>
              <Link to="/presentations" className="consortium-meta-item">
                <strong>{data.stats.presentations ?? 0}</strong> Presentasi
              </Link>
            </div>
          </div>

          <div className="consortium-hero-figure">
            <img src={bandaHeroImg} alt="Dokumentasi lapangan Konsorsium Living Labs Kampus" />
          </div>
        </div>
      </section>

      <section>
        <div className="section-header">
          <h2 className="section-title">Kampus Anggota</h2>
          <Link to="/groups" className="section-link">
            Semua kelompok <ArrowRight size={15} />
          </Link>
        </div>

        <div className="campus-partner-grid">
          {PARTNER_CAMPUSES.map((campus) => (
            <Link
              key={campus.code}
              to={`/groups?campus=${campus.code}`}
              className="card card-interactive campus-partner-card"
            >
              <div className="campus-partner-logo-wrap">
                <img src={campus.logo} alt={campus.alt} loading="lazy" />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: '0.96rem', color: 'var(--text-primary)' }}>
                  {campus.shortName}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.35 }}>
                  {campus.fullName}
                </div>
                {typeof campusCountMap[campus.code] === 'number' && (
                  <div style={{ fontSize: '0.74rem', color: 'var(--brand-primary)', fontWeight: 600, marginTop: '0.25rem' }}>
                    {campusCountMap[campus.code]} Kelompok
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {data.latest_media?.length > 0 && (
        <section>
          <div className="section-header">
            <h2 className="section-title">Galeri Foto</h2>
            <Link to="/gallery" className="section-link">
              Semua foto <ArrowRight size={15} />
            </Link>
          </div>

          <div className="bento-gallery">
            {data.latest_media.slice(0, 5).map((m, idx) => (
              <Link key={m.id} to="/gallery" className={`bento-item ${idx === 0 ? 'featured' : ''}`}>
                <img src={`${API_BASE}/public/media/${m.id}/thumbnail`} alt={m.title} />
                <div className="bento-caption">
                  <span style={{ fontSize: '0.72rem', color: '#93c5fd', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    {m.group?.group_name}
                  </span>
                  <div style={{ fontWeight: 700, fontSize: idx === 0 ? '1.1rem' : '0.88rem', lineHeight: 1.3, marginTop: '0.2rem' }}>
                    {m.title}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="section-header">
          <h2 className="section-title">Laporan Terbaru</h2>
          <Link to="/reports" className="section-link">
            Semua laporan <ArrowRight size={15} />
          </Link>
        </div>

        {!data.latest_reports?.length ? (
          <div className="card state-box">Belum ada laporan yang dipublikasikan.</div>
        ) : (
          <div className="report-index-list">
            {data.latest_reports.map((report) => (
              <Link key={report.id} to={`/reports/${report.slug}`} className="report-index-item">
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.35rem' }}>
                    <CampusBadge campus={report.group?.campus} />
                    <span style={{ fontSize: '0.8rem', color: 'var(--brand-primary)', fontWeight: 600 }}>
                      {report.group?.group_name}
                      {report.group?.village ? ` · ${report.group.village.village_name}` : ''}
                    </span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '1.04rem', lineHeight: 1.35, marginBottom: '0.3rem' }}>
                    {report.title}
                  </div>
                  <p style={{ margin: 0, fontSize: '0.87rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                    {report.abstract ? report.abstract.slice(0, 150) + (report.abstract.length > 150 ? '...' : '') : 'Lihat detail laporan kegiatan.'}
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.4rem' }}>
                  {report.published_at && (
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {new Date(report.published_at).toLocaleDateString('id-ID')}
                    </span>
                  )}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', justifyContent: 'flex-end' }}>
                    {(report.categories || []).slice(0, 2).map((c) => (
                      <span key={c.id} className="badge badge-neutral">{c.name}</span>
                    ))}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="section-header">
          <h2 className="section-title">Program Kerja</h2>
          <Link to="/programs" className="section-link">
            Semua program <ArrowRight size={15} />
          </Link>
        </div>

        {!data.latest_programs?.length ? (
          <div className="card state-box">Belum ada program kerja terdokumentasi.</div>
        ) : (
          <div className="cards-grid">
            {data.latest_programs.map((program) => (
              <Link
                key={program.id}
                to={`/programs/${program.id}`}
                className="card card-interactive"
                style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <CampusBadge campus={program.group?.campus} />
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '0.28rem' }}>
                    <Calendar size={13} />
                    {program.implementation_date ? new Date(program.implementation_date).toLocaleDateString('id-ID') : '-'}
                  </span>
                </div>
                <div style={{ fontWeight: 700, fontSize: '1.02rem', lineHeight: 1.38 }}>{program.title}</div>
                <p style={{ margin: 0, fontSize: '0.87rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                  {program.description ? program.description.slice(0, 120) + (program.description.length > 120 ? '...' : '') : 'Detail program kerja.'}
                </p>
                <div style={{ marginTop: 'auto', paddingTop: '0.6rem', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  <span>{program.group?.group_name}</span>
                  <span className="badge badge-neutral">{program.media_count ?? 0} Media</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
