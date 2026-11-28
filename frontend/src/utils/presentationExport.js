import PptxGenJS from 'pptxgenjs';
import { jsPDF } from 'jspdf';
import { apiRequest, getAuthToken } from '../services/api';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function fetchMediaAsDataUrl(mediaId) {
  const token = getAuthToken();
  const res = await fetch(`${API_BASE}/admin/media/${mediaId}/file`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) return null;

  const blob = await res.blob();
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : null);
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(blob);
  });
}

async function resolveSlideImages(slides) {
  const map = {};
  const ids = new Set();
  for (const s of slides) {
    for (const mid of s.media_ids || []) {
      ids.add(mid);
    }
  }
  await Promise.all(
    Array.from(ids).map(async (id) => {
      map[id] = await fetchMediaAsDataUrl(id);
    })
  );
  return map;
}

function safeSlug(title) {
  return (title || 'presentasi-kkn')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'presentasi-kkn';
}

export async function exportPresentationToPptx(presentation, { syncToServer = true } = {}) {
  const slides = presentation?.presentation_data?.slides || [];
  const imageMap = await resolveSlideImages(slides);

  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_16x9';
  pptx.title = presentation.title || 'Presentasi Living Lab & Labsos';

  slides.forEach((slide, index) => {
    const s = pptx.addSlide();
    const isCoverOrClosing = slide.type === 'cover' || slide.type === 'closing';

    if (isCoverOrClosing) {
      s.background = { color: '0F172A' };
      s.addText(slide.title || presentation.title, {
        x: 0.8,
        y: 1.7,
        w: 8.4,
        h: 1.2,
        fontSize: 30,
        bold: true,
        color: 'FFFFFF',
        align: 'center',
        valign: 'middle',
      });

      if (slide.subtitle) {
        s.addText(slide.subtitle, {
          x: 1.0,
          y: 3.0,
          w: 8.0,
          h: 0.7,
          fontSize: 16,
          color: 'CBD5E1',
          align: 'center',
        });
      }

      if (slide.content?.length) {
        s.addText(slide.content.join(' • '), {
          x: 1.0,
          y: 3.9,
          w: 8.0,
          h: 0.6,
          fontSize: 12,
          color: '94A3B8',
          align: 'center',
        });
      }
      return;
    }

    s.background = { color: 'F8FAFC' };
    s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 10, h: 0.9, fill: { color: '1E3A8A' } });
    s.addText(slide.title || `Slide ${index + 1}`, {
      x: 0.6,
      y: 0.15,
      w: 8.8,
      h: 0.6,
      fontSize: 20,
      bold: true,
      color: 'FFFFFF',
      valign: 'middle',
    });

    const firstMediaId = (slide.media_ids || []).find((id) => imageMap[id]);
    const hasImage = Boolean(firstMediaId);
    const textWidth = hasImage ? 5.2 : 8.8;

    const bullets = (slide.content || []).filter((line) => line && line.trim() !== '');
    if (bullets.length > 0) {
      const bulletRuns = bullets.map((line) => ({
        text: line,
        options: { bullet: true, breakLine: true, fontSize: 14, color: '1E293B' },
      }));
      s.addText(bulletRuns, {
        x: 0.6,
        y: 1.2,
        w: textWidth,
        h: 3.9,
        valign: 'top',
        fit: 'shrink',
      });
    }

    if (hasImage) {
      s.addImage({
        data: imageMap[firstMediaId],
        x: 6.0,
        y: 1.25,
        w: 3.4,
        h: 3.6,
        sizing: { type: 'contain', w: 3.4, h: 3.6 },
      });
    }

    s.addText(`${presentation.title} • ${index + 1}/${slides.length}`, {
      x: 0.6,
      y: 5.2,
      w: 8.8,
      h: 0.3,
      fontSize: 9,
      color: '64748B',
    });
  });

  const fileName = `${safeSlug(presentation.title)}.pptx`;
  const blob = await pptx.write({ outputType: 'blob' });

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);

  if (syncToServer && presentation.id) {
    const fd = new FormData();
    fd.append('pptx_file', blob, fileName);
    await apiRequest(`/admin/presentations/${presentation.id}/export-files`, {
      method: 'POST',
      body: fd,
    });
  }
}

export async function exportPresentationToPdf(presentation, { syncToServer = true } = {}) {
  const slides = presentation?.presentation_data?.slides || [];
  const imageMap = await resolveSlideImages(slides);

  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: [960, 540] });

  slides.forEach((slide, index) => {
    if (index > 0) {
      doc.addPage([960, 540], 'landscape');
    }

    const isCoverOrClosing = slide.type === 'cover' || slide.type === 'closing';
    if (isCoverOrClosing) {
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, 960, 540, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(30);
      const titleLines = doc.splitTextToSize(slide.title || presentation.title, 780);
      doc.text(titleLines, 480, 210, { align: 'center' });

      if (slide.subtitle) {
        doc.setTextColor(203, 213, 225);
        doc.setFontSize(16);
        doc.text(doc.splitTextToSize(slide.subtitle, 720), 480, 290, { align: 'center' });
      }
      return;
    }

    doc.setFillColor(248, 250, 252);
    doc.rect(0, 0, 960, 540, 'F');
    doc.setFillColor(30, 58, 138);
    doc.rect(0, 0, 960, 78, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text(slide.title || `Slide ${index + 1}`, 48, 48);

    const firstMediaId = (slide.media_ids || []).find((id) => imageMap[id]);
    const hasImage = Boolean(firstMediaId);
    const maxTextWidth = hasImage ? 480 : 840;

    doc.setTextColor(30, 41, 59);
    doc.setFontSize(14);
    let y = 125;
    for (const line of slide.content || []) {
      if (!line || !line.trim()) continue;
      const wrapped = doc.splitTextToSize(`• ${line}`, maxTextWidth);
      if (y + wrapped.length * 20 > 495) break;
      doc.text(wrapped, 48, y);
      y += wrapped.length * 20 + 8;
    }

    if (hasImage) {
      try {
        const dataUrl = imageMap[firstMediaId];
        const imgFormat = dataUrl.includes('image/png') ? 'PNG' : 'JPEG';
        doc.addImage(dataUrl, imgFormat, 565, 115, 345, 320, undefined, 'FAST');
      } catch {
        // Skip unsupported image formats gracefully
      }
    }

    doc.setTextColor(100, 116, 139);
    doc.setFontSize(10);
    doc.text(`${presentation.title} • ${index + 1}/${slides.length}`, 48, 518);
  });

  const fileName = `${safeSlug(presentation.title)}.pdf`;
  const blob = doc.output('blob');
  doc.save(fileName);

  if (syncToServer && presentation.id) {
    const fd = new FormData();
    fd.append('pdf_file', blob, fileName);
    await apiRequest(`/admin/presentations/${presentation.id}/export-files`, {
      method: 'POST',
      body: fd,
    });
  }
}
