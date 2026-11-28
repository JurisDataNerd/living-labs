import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowDown, ArrowLeft, ArrowUp, Download, Image as ImageIcon, Plus, Save, Trash2 } from 'lucide-react';
import { apiRequest, fetchProtectedBlobUrl } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const SLIDE_TYPES = [
  'cover',
  'background',
  'problem',
  'objectives',
  'program_overview',
  'timeline',
  'activity',
  'results',
  'impact',
  'statistics',
  'conclusion',
  'closing',
];

const SLIDE_LAYOUTS = [
  { value: 'title-center', label: 'Judul Tengah' },
  { value: 'bullets', label: 'Daftar Poin' },
  { value: 'split-media', label: 'Teks + Foto' },
  { value: 'timeline', label: 'Timeline' },
  { value: 'stats-grid', label: 'Statistik' },
];

function MediaThumb({ mediaId }) {
  const [src, setSrc] = useState(null);

  useEffect(() => {
    let active = true;
    let url = null;
    fetchProtectedBlobUrl(`/admin/media/${mediaId}/thumbnail`)
      .then((u) => {
        url = u;
        if (active) setSrc(u);
      })
      .catch(() => {});

    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [mediaId]);

  if (!src) {
    return <div style={{ width: '100%', height: '90px', background: 'var(--bg-subtle)', borderRadius: '6px' }} />;
  }

  return <img src={src} alt="" style={{ width: '100%', height: '90px', objectFit: 'cover', borderRadius: '6px', display: 'block' }} />;
}

export default function PresentationEditorPage() {
  const { id } = useParams();
  const { addToast } = useToast();

  const [presentation, setPresentation] = useState(null);
  const [title, setTitle] = useState('');
  const [slides, setSlides] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [mediaList, setMediaList] = useState([]);
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      apiRequest(`/admin/presentations/${id}`),
      apiRequest('/admin/media?file_type=image'),
    ])
      .then(([pRes, mRes]) => {
        const p = pRes.data;
        setPresentation(p);
        setTitle(p.title);
        setSlides(p.presentation_data?.slides || []);
        setMediaList(mRes.data || []);
      })
      .catch((err) => addToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [id, addToast]);

  const activeSlide = slides[activeIndex] || null;

  const updateSlide = (patch) => {
    setSlides((prev) =>
      prev.map((s, idx) => (idx === activeIndex ? { ...s, ...patch } : s))
    );
  };

  const addSlide = () => {
    const next = {
      id: `slide-${Date.now()}`,
      type: 'activity',
      layout: 'bullets',
      title: 'Slide Baru',
      subtitle: '',
      content: ['Poin kegiatan baru'],
      media_ids: [],
      source: [],
    };
    setSlides((prev) => [...prev, next]);
    setActiveIndex(slides.length);
  };

  const deleteSlide = (index) => {
    if (slides.length <= 1) {
      addToast('Minimal harus ada 1 slide.', 'error');
      return;
    }
    setSlides((prev) => prev.filter((_, idx) => idx !== index));
    setActiveIndex((prev) => Math.max(0, prev >= index ? prev - 1 : prev));
  };

  const moveSlide = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= slides.length) return;
    setSlides((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy;
    });
    setActiveIndex(target);
  };

  const toggleMediaOnSlide = (mediaId) => {
    if (!activeSlide) return;
    const current = activeSlide.media_ids || [];
    const exists = current.includes(mediaId);
    const updated = exists ? current.filter((m) => m !== mediaId) : [...current, mediaId];
    updateSlide({
      media_ids: updated,
      layout: updated.length > 0 && activeSlide.layout === 'bullets' ? 'split-media' : activeSlide.layout,
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        title,
        presentation_data: {
          ...(presentation.presentation_data || {}),
          title,
          slides,
        },
      };
      const res = await apiRequest(`/admin/presentations/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      setPresentation(res.data);
      addToast('Perubahan presentasi berhasil disimpan.');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="card state-box">Memuat editor presentasi...</div>;
  if (!presentation) return <div className="card state-box">Presentasi tidak ditemukan.</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Link to="/admin/presentations" className="btn btn-secondary btn-sm">
            <ArrowLeft size={16} /> Kembali
          </Link>
          <div>
            <h1 className="page-title" style={{ fontSize: '1.25rem' }}>Editor Presentasi</h1>
            <p className="page-subtitle">{presentation.group?.group_name}</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={async () => {
              try {
                const { exportPresentationToPptx } = await import('../../utils/presentationExport');
                await exportPresentationToPptx({ ...presentation, title, presentation_data: { ...(presentation.presentation_data || {}), title, slides } });
                addToast('PPTX berhasil diekspor.');
              } catch (err) {
                addToast(err.message, 'error');
              }
            }}
          >
            <Download size={16} /> Ekspor PPTX
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={async () => {
              try {
                const { exportPresentationToPdf } = await import('../../utils/presentationExport');
                await exportPresentationToPdf({ ...presentation, title, presentation_data: { ...(presentation.presentation_data || {}), title, slides } });
                addToast('PDF berhasil diekspor.');
              } catch (err) {
                addToast(err.message, 'error');
              }
            }}
          >
            <Download size={16} /> Ekspor PDF
          </button>
          <button type="button" className="btn btn-primary" onClick={handleSave} disabled={saving}>
            <Save size={16} /> {saving ? 'Menyimpan...' : 'Simpan Presentasi'}
          </button>
        </div>
      </div>

      <div className="card" style={{ padding: '1rem' }}>
        <label className="form-label">Judul Presentasi</label>
        <input className="form-control" value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: '1rem', alignItems: 'start' }}>
        <div className="card" style={{ padding: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
            <strong style={{ fontSize: '0.9rem' }}>Daftar Slide ({slides.length})</strong>
            <button type="button" className="btn btn-primary btn-sm" onClick={addSlide}>
              <Plus size={14} /> Tambah
            </button>
          </div>

          {slides.map((s, idx) => (
            <div
              key={s.id || idx}
              onClick={() => setActiveIndex(idx)}
              style={{
                padding: '0.6rem',
                borderRadius: '8px',
                border: idx === activeIndex ? '2px solid var(--brand-primary)' : '1px solid var(--border-color)',
                background: idx === activeIndex ? '#eff6ff' : '#fff',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                <span>#{idx + 1} • {s.type}</span>
                <div style={{ display: 'flex', gap: '0.15rem' }} onClick={(e) => e.stopPropagation()}>
                  <button type="button" className="btn btn-secondary btn-sm" style={{ padding: '0.15rem 0.3rem' }} onClick={() => moveSlide(idx, -1)} disabled={idx === 0}>
                    <ArrowUp size={12} />
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" style={{ padding: '0.15rem 0.3rem' }} onClick={() => moveSlide(idx, 1)} disabled={idx === slides.length - 1}>
                    <ArrowDown size={12} />
                  </button>
                  <button type="button" className="btn btn-danger btn-sm" style={{ padding: '0.15rem 0.3rem' }} onClick={() => deleteSlide(idx)}>
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
              <div style={{ fontWeight: 600, fontSize: '0.86rem', marginTop: '0.2rem' }}>{s.title || 'Tanpa Judul'}</div>
            </div>
          ))}
        </div>

        {activeSlide ? (
          <div className="card" style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="grid-2">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Tipe Slide</label>
                <select className="form-control" value={activeSlide.type} onChange={(e) => updateSlide({ type: e.target.value })}>
                  {SLIDE_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Layout Slide</label>
                <select className="form-control" value={activeSlide.layout || 'bullets'} onChange={(e) => updateSlide({ layout: e.target.value })}>
                  {SLIDE_LAYOUTS.map((l) => (
                    <option key={l.value} value={l.value}>{l.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Judul Slide</label>
                <input className="form-control" value={activeSlide.title || ''} onChange={(e) => updateSlide({ title: e.target.value })} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Subjudul (Opsional)</label>
                <input className="form-control" value={activeSlide.subtitle || ''} onChange={(e) => updateSlide({ subtitle: e.target.value })} />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Poin Konten (1 baris = 1 poin)</label>
              <textarea
                className="form-control"
                rows={6}
                value={(activeSlide.content || []).join('\n')}
                onChange={(e) => updateSlide({ content: e.target.value.split('\n') })}
              />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <label className="form-label" style={{ margin: 0 }}>Foto pada Slide ({(activeSlide.media_ids || []).length})</label>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowMediaPicker(true)}>
                  <ImageIcon size={14} /> Pilih / Ganti Foto
                </button>
              </div>

              {(activeSlide.media_ids || []).length === 0 ? (
                <div style={{ padding: '0.85rem', background: 'var(--bg-subtle)', borderRadius: '8px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Belum ada foto dipilih untuk slide ini.
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.65rem' }}>
                  {(activeSlide.media_ids || []).map((mid) => (
                    <div key={mid} className="card" style={{ padding: '0.4rem' }}>
                      <MediaThumb mediaId={mid} />
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        style={{ width: '100%', marginTop: '0.35rem' }}
                        onClick={() => toggleMediaOnSlide(mid)}
                      >
                        Hapus Foto
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="card state-box">Pilih atau tambahkan slide untuk mulai mengedit.</div>
        )}
      </div>

      {showMediaPicker && (
        <div className="modal-backdrop">
          <div className="modal-panel" style={{ maxWidth: '720px' }}>
            <div className="modal-header">
              <h3 className="modal-title">Pilih Foto dari Galeri</h3>
            </div>
            {!mediaList.length ? (
              <div className="state-box">Belum ada foto di Media Galeri.</div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.75rem' }}>
                {mediaList.map((m) => {
                  const selected = (activeSlide?.media_ids || []).includes(m.id);
                  return (
                    <div
                      key={m.id}
                      onClick={() => toggleMediaOnSlide(m.id)}
                      className="card"
                      style={{
                        padding: '0.45rem',
                        cursor: 'pointer',
                        border: selected ? '2px solid var(--brand-primary)' : '1px solid var(--border-color)',
                        background: selected ? '#eff6ff' : '#fff',
                      }}
                    >
                      <MediaThumb mediaId={m.id} />
                      <div style={{ fontSize: '0.8rem', fontWeight: 600, marginTop: '0.35rem' }}>{m.title}</div>
                    </div>
                  );
                })}
              </div>
            )}
            <div className="modal-actions">
              <button type="button" className="btn btn-primary" onClick={() => setShowMediaPicker(false)}>
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
