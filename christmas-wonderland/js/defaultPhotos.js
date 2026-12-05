// Generates 10 atmospheric Christmas / Winter Wonderland artworks on offscreen canvases
// so the 3D photo frames & heart wall look rich immediately before the user selects their own photos.

const THEMES = [
  { title: '星夜圣诞树', subtitle: 'STARRY CHRISTMAS', c1: '#0e1b3c', c2: '#2d1e48', accent: '#ffd970', motif: 'tree' },
  { title: '极光冬夜', subtitle: 'AURORA NIGHT', c1: '#071b26', c2: '#134e4a', accent: '#6ee7b7', motif: 'aurora' },
  { title: '初雪浪漫', subtitle: 'FIRST SNOWFALL', c1: '#1a2442', c2: '#3b4a78', accent: '#e0f2fe', motif: 'snow' },
  { title: '童话城堡', subtitle: 'FAIRYTALE CASTLE', c1: '#171232', c2: '#43235c', accent: '#f6d365', motif: 'castle' },
  { title: '暖冬热可可', subtitle: 'WARM WINTER', c1: '#351814', c2: '#6e2c1b', accent: '#fbbf24', motif: 'heart' },
  { title: '旋转木马之夜', subtitle: 'MIDNIGHT CAROUSEL', c1: '#231438', c2: '#5d2754', accent: '#f9a8d4', motif: 'star' },
  { title: '烟花倒数', subtitle: 'FIREWORKS BLOOM', c1: '#0c1028', c2: '#261844', accent: '#fda4af', motif: 'firework' },
  { title: '平安夜钟声', subtitle: 'SILENT NIGHT', c1: '#0f2035', c2: '#223d5a', accent: '#fde68a', motif: 'moon' },
  { title: '冬日心愿', subtitle: 'WINTER WISHES', c1: '#2b132b', c2: '#642048', accent: '#fbcfe8', motif: 'heart' },
  { title: '星河与你', subtitle: 'GALAXY & YOU', c1: '#0a142e', c2: '#1c335e', accent: '#93c5fd', motif: 'star' },
];

function drawMotif(ctx, motif, accent, w, h) {
  const cx = w / 2;
  const cy = h * 0.44;
  ctx.save();

  if (motif === 'tree') {
    for (let i = 0; i < 4; i++) {
      const y = cy - 95 + i * 52;
      const spread = 42 + i * 28;
      ctx.beginPath();
      ctx.moveTo(cx, y);
      ctx.lineTo(cx - spread, y + 66);
      ctx.lineTo(cx + spread, y + 66);
      ctx.closePath();
      ctx.fillStyle = i % 2 === 0 ? 'rgba(22, 101, 74, 0.92)' : 'rgba(17, 82, 62, 0.92)';
      ctx.fill();
    }
    ctx.fillStyle = '#5c3a21';
    ctx.fillRect(cx - 14, cy + 125, 28, 36);
    // Star
    ctx.fillStyle = accent;
    ctx.shadowColor = accent;
    ctx.shadowBlur = 24;
    ctx.beginPath();
    ctx.arc(cx, cy - 102, 13, 0, Math.PI * 2);
    ctx.fill();
    // Ornaments
    for (let i = 0; i < 18; i++) {
      const row = Math.floor(i / 4);
      const ox = cx + (Math.sin(i * 2.7) * (25 + row * 24));
      const oy = cy - 55 + row * 46 + (i % 3) * 10;
      ctx.fillStyle = i % 3 === 0 ? '#ffd970' : i % 3 === 1 ? '#fb7185' : '#93c5fd';
      ctx.beginPath();
      ctx.arc(ox, oy, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (motif === 'aurora') {
    for (let i = 0; i < 3; i++) {
      const grad = ctx.createLinearGradient(0, cy - 110, w, cy + 80);
      grad.addColorStop(0, 'rgba(52, 211, 153, 0)');
      grad.addColorStop(0.5, i === 1 ? 'rgba(167, 139, 250, 0.5)' : 'rgba(52, 211, 153, 0.55)');
      grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 36 - i * 8;
      ctx.beginPath();
      ctx.moveTo(30, cy + 20 - i * 35);
      ctx.bezierCurveTo(w * 0.35, cy - 120, w * 0.65, cy + 70, w - 30, cy - 60 + i * 20);
      ctx.stroke();
    }
  } else if (motif === 'heart') {
    ctx.translate(cx, cy + 10);
    ctx.scale(1.15, 1.15);
    ctx.shadowColor = accent;
    ctx.shadowBlur = 32;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 48);
    ctx.bezierCurveTo(-90, -10, -85, -95, 0, -40);
    ctx.bezierCurveTo(85, -95, 90, -10, 0, 48);
    ctx.stroke();
    ctx.fillStyle = 'rgba(251, 182, 206, 0.2)';
    ctx.fill();
  } else if (motif === 'castle') {
    ctx.fillStyle = 'rgba(246, 211, 101, 0.16)';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    const towers = [
      { x: cx - 80, w: 34, h: 120 },
      { x: cx - 32, w: 64, h: 165 },
      { x: cx + 46, w: 34, h: 120 },
    ];
    towers.forEach((t) => {
      ctx.fillRect(t.x, cy + 110 - t.h, t.w, t.h);
      ctx.strokeRect(t.x, cy + 110 - t.h, t.w, t.h);
      ctx.beginPath();
      ctx.moveTo(t.x - 5, cy + 110 - t.h);
      ctx.lineTo(t.x + t.w / 2, cy + 110 - t.h - 46);
      ctx.lineTo(t.x + t.w + 5, cy + 110 - t.h);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
  } else if (motif === 'firework') {
    ctx.shadowColor = accent;
    ctx.shadowBlur = 18;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const r1 = 22;
      const r2 = i % 2 === 0 ? 115 : 82;
      ctx.strokeStyle = i % 3 === 0 ? '#ffd970' : accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      ctx.stroke();
    }
  } else if (motif === 'moon') {
    ctx.shadowColor = accent;
    ctx.shadowBlur = 30;
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(cx, cy - 10, 68, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(cx + 28, cy - 22, 60, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  } else if (motif === 'snow') {
    ctx.strokeStyle = accent;
    ctx.shadowColor = accent;
    ctx.shadowBlur = 18;
    ctx.lineWidth = 3.5;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * 86, cy + Math.sin(a) * 86);
      ctx.stroke();
    }
  } else {
    ctx.shadowColor = accent;
    ctx.shadowBlur = 26;
    ctx.fillStyle = accent;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 78 : 30;
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

export function generateDefaultPhotos() {
  const w = 512;
  const h = 640;

  return THEMES.map((t, idx) => {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, t.c1);
    bg.addColorStop(1, t.c2);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Soft radial glow
    const glow = ctx.createRadialGradient(w / 2, h * 0.42, 20, w / 2, h * 0.42, 260);
    glow.addColorStop(0, 'rgba(255, 240, 200, 0.16)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Stars & Snow specks
    for (let i = 0; i < 75; i++) {
      const sx = ((i * 97 + idx * 53) % w);
      const sy = ((i * 131 + idx * 71) % (h - 140));
      const r = (i % 3) + 0.8;
      ctx.fillStyle = `rgba(255, 255, 255, ${0.25 + (i % 5) * 0.14})`;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Center artwork motif
    drawMotif(ctx, t.motif, t.accent, w, h);

    // Inner gold frame
    ctx.strokeStyle = 'rgba(246, 211, 101, 0.42)';
    ctx.lineWidth = 2;
    ctx.strokeRect(22, 22, w - 44, h - 44);

    // Typography at bottom
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(246, 211, 101, 0.8)';
    ctx.font = '600 13px Georgia, serif';
    ctx.fillText(t.subtitle, w / 2, h - 98);

    ctx.fillStyle = '#fff9ec';
    ctx.font = 'bold 34px "Noto Serif SC", Georgia, serif';
    ctx.fillText(t.title, w / 2, h - 56);

    return {
      id: `default-${idx + 1}`,
      title: t.title,
      dataUrl: canvas.toDataURL('image/jpeg', 0.88),
      isDefault: true,
    };
  });
}
