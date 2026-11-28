import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, X } from 'lucide-react';
import { apiRequest, fetchProtectedBlobUrl } from '../../services/api';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

function SlideImage({ mediaId, mode, reducedMotion }) {
  const [src, setSrc] = useState(null);

  useEffect(() => {
    if (mode === 'public') {
      setSrc(`${API_BASE}/public/media/${mediaId}/file`);
      return;
    }

    let active = true;
    let url = null;
    fetchProtectedBlobUrl(`/admin/media/${mediaId}/file`)
      .then((u) => {
        url = u;
        if (active) setSrc(u);
      })
      .catch(() => {});

    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [mediaId, mode]);

  if (!src) return null;

  return (
    <motion.img
      src={src}
      alt=""
      initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: reducedMotion ? 0 : 0.45 }}
      style={{
        width: '100%',
        maxHeight: '380px',
        objectFit: 'contain',
        borderRadius: '12px',
        background: 'rgba(15, 23, 42, 0.25)',
      }}
    />
  );
}

export default function PresentationPlayerPage({ mode = 'public' }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const containerRef = useRef(null);

  const [presentation, setPresentation] = useState(null);
  const [index, setIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const endpoint = mode === 'admin' ? `/admin/presentations/${id}` : `/public/presentations/${id}`;
    apiRequest(endpoint)
      .then((res) => setPresentation(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id, mode]);

  const slides = presentation?.presentation_data?.slides || [];
  const total = slides.length;
  const activeSlide = slides[index] || null;

  const goNext = useCallback(() => {
    setIndex((prev) => (prev < total - 1 ? prev + 1 : prev));
  }, [total]);

  const goPrev = useCallback(() => {
    setIndex((prev) => (prev > 0 ? prev - 1 : prev));
  }, []);

  const toggleFullscreen = useCallback(async () => {
    if (!document.fullscreenElement) {
      await containerRef.current?.requestFullscreen?.();
    } else {
      await document.exitFullscreen?.();
    }
  }, []);

  useEffect(() => {
    const onFullscreenChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        toggleFullscreen();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev, toggleFullscreen]);

  if (loading) return <div className="state-box" style={{ color: '#fff', background: '#0f172a', minHeight: '100vh' }}>Memuat presentasi...</div>;
  if (error || !presentation || total === 0) {
    return (
      <div style={{ minHeight: '100vh', background: '#0f172a', color: '#f8fafc', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem', padding: '1rem' }}>
        <div>{error || 'Presentasi tidak memiliki slide untuk ditampilkan.'}</div>
        <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>
          Kembali
        </button>
      </div>
    );
  }

  const isCoverOrClosing = activeSlide.type === 'cover' || activeSlide.type === 'closing';
  const isTimeline = activeSlide.type === 'timeline' || activeSlide.layout === 'timeline';
  const mediaIds = activeSlide.media_ids || [];
  const progressPercent = ((index + 1) / total) * 100;

  return (
    <div
      ref={containerRef}
      style={{
        minHeight: '100vh',
        background: '#0f172a',
        color: '#f8fafc',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '1.25rem',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
        <div style={{ fontSize: '0.9rem', color: '#cbd5e1', fontWeight: 600 }}>
          {presentation.title}
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={toggleFullscreen} title="Fullscreen (F)">
            {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => navigate(-1)} title="Tutup">
            <X size={15} /> Tutup
          </button>
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem 0' }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSlide.id || index}
            initial={reducedMotion ? false : { opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, x: -30 }}
            transition={{ duration: reducedMotion ? 0 : 0.3 }}
            style={{
              width: '100%',
              maxWidth: '1040px',
              minHeight: '460px',
              borderRadius: '16px',
              padding: '2.5rem',
              background: isCoverOrClosing
                ? 'linear-gradient(135deg, #1e293b 0%, #1e3a8a 100%)'
                : '#ffffff',
              color: isCoverOrClosing ? '#f8fafc' : '#0f172a',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.4)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: isCoverOrClosing ? 'center' : 'flex-start',
              textAlign: isCoverOrClosing ? 'center' : 'left',
              gap: '1.25rem',
            }}
          >
            <div>
              {!isCoverOrClosing && (
                <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#1d4ed8', fontWeight: 700, marginBottom: '0.35rem' }}>
                  {activeSlide.type.replace('_', ' ')}
                </div>
              )}
              <motion.h1
                initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reducedMotion ? 0 : 0.35 }}
                style={{ margin: 0, fontSize: isCoverOrClosing ? '2.4rem' : '1.85rem', lineHeight: 1.2 }}
              >
                {activeSlide.title}
              </motion.h1>
              {activeSlide.subtitle && (
                <p style={{ margin: '0.5rem 0 0', fontSize: '1.1rem', color: isCoverOrClosing ? '#cbd5e1' : '#475569' }}>
                  {activeSlide.subtitle}
                </p>
              )}
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: mediaIds.length > 0 && !isCoverOrClosing ? 'repeat(auto-fit, minmax(280px, 1fr))' : '1fr',
                gap: '1.75rem',
                alignItems: 'center',
              }}
            >
              {(activeSlide.content || []).length > 0 && (
                <ul
                  style={{
                    margin: 0,
                    paddingLeft: isCoverOrClosing ? 0 : isTimeline ? '1.5rem' : '1.3rem',
                    listStyle: isCoverOrClosing ? 'none' : isTimeline ? 'decimal' : 'disc',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.75rem',
                    fontSize: isCoverOrClosing ? '1rem' : '1.12rem',
                    color: isCoverOrClosing ? '#e2e8f0' : '#1e293b',
                    borderLeft: isTimeline && !isCoverOrClosing ? '3px solid #1d4ed8' : 'none',
                  }}
                >
                  {activeSlide.content.map((point, i) => (
                    <motion.li
                      key={i}
                      initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: reducedMotion ? 0 : 0.08 * (i + 1), duration: reducedMotion ? 0 : 0.28 }}
                    >
                      {point}
                    </motion.li>
                  ))}
                </ul>
              )}

              {mediaIds.length > 0 && !isCoverOrClosing && (
                <SlideImage mediaId={mediaIds[0]} mode={mode} reducedMotion={reducedMotion} />
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div style={{ maxWidth: '1040px', width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
        <div style={{ height: '5px', background: '#1e293b', borderRadius: '999px', overflow: 'hidden' }}>
          <div style={{ width: `${progressPercent}%`, height: '100%', background: '#3b82f6', transition: reducedMotion ? 'none' : 'width 0.25s ease' }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
            Slide {index + 1} dari {total} • Gunakan tombol panah kiri/kanan atau spasi
          </span>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={goPrev} disabled={index === 0}>
              <ChevronLeft size={16} /> Sebelumnya
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={goNext} disabled={index === total - 1}>
              Berikutnya <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
