/* 해역 경계에 영향을 받지 않는 연속 해도의 항구 표시와 선택 */
(function (root) {
  'use strict';

  function visible(state, frame, ports, options = {}) {
    const {pos, scale, width, height} = frame || {};
    if (!state || !pos || !Number.isFinite(pos[0]) || !Number.isFinite(pos[1]) ||
        !Number.isFinite(scale) || scale <= 0 || !(width > 0 && height > 0)) return [];
    const open = new Set(state.open || []);
    const seen = new Set(state.seenPorts || []);
    const known = new Set(state.fknown || []);
    const allow = options.visible || (p => seen.has(p.i) || known.has(p.i));
    const margin = 24;
    const out = [];
    for (const p of ports || []) {
      if (!p || p.kind === 'find' || !Number.isFinite(p.lon) || !Number.isFinite(p.lat) ||
          (p.region !== state.sea && !open.has(p.region))) continue;
      const dlon = ((p.lon - pos[0] + 180) % 360 + 360) % 360 - 180;
      const x = width / 2 + dlon * scale;
      const y = height / 2 + (pos[1] - p.lat) * scale;
      if (x < -margin || x > width + margin || y < -margin || y > height + margin ||
          !allow(p)) continue;
      out.push({p, x, y, seen: seen.has(p.i)});
    }
    return out;
  }

  function paint(ctx, marks, options = {}) {
    const width = options.width ?? Infinity;
    const height = options.height ?? Infinity;
    const maxLabels = options.maxLabels ?? Math.min(20, Math.max(3, Math.floor(width * height / 22500)));
    const inside = marks.filter(m => m.x >= -6 && m.x <= width + 6 && m.y >= -6 && m.y <= height + 6);
    ctx.save();
    for (const {p, x, y, seen} of inside) {
      ctx.fillStyle = seen ? '#9b2d20' : '#efe4c8';
      ctx.strokeStyle = '#2b2118';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      if (p.kind === 'tribute') ctx.rect(x - 3.5, y - 3.5, 7, 7);
      else ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const labels = [];
    const priority = inside.slice().sort((a, b) => Number(b.seen) - Number(a.seen) ||
      (Number.isFinite(width + height) ?
      Math.hypot(a.x - width / 2, a.y - height / 2) - Math.hypot(b.x - width / 2, b.y - height / 2) : 0));
    for (const {p, x, y, seen} of priority) {
      if (labels.length >= maxLabels) break;
      if (!p.ko) continue;
      const w = Math.ceil(ctx.measureText(p.ko).width) + 8, h = 18;
      const fit = [[x + 8, y - 9], [x - w - 8, y - 9], [x - w / 2, y - h - 8], [x - w / 2, y + 8]]
        .map(([a,b]) => [a,b,a+w,b+h]).find(([a,b,c,d]) => a >= 0 && b >= 0 && c <= width && d <= height &&
          !labels.some(([i,j,k,l]) => a < k+2 && c > i-2 && b < l+2 && d > j-2) &&
          !inside.some(m => m.x > a-4 && m.x < c+4 && m.y > b-4 && m.y < d+4));
      if (!fit) continue;
      const [a,b] = fit;
      labels.push(fit);
      ctx.fillStyle = seen ? '#fff3dcf0' : '#efe4c8e8';
      ctx.fillRect(a, b, w, h);
      if (seen) {
        ctx.lineWidth = 1;
        ctx.strokeStyle = '#9b2d20';
        ctx.strokeRect(a, b, w, h);
      }
      ctx.fillStyle = '#2b2118';
      ctx.fillText(p.ko, a + 4, b + h / 2);
    }
    ctx.restore();
  }

  function hit(marks, x, y, r = 14) {
    let best = null, distance = r * r;
    for (const mark of marks || []) {
      const d = (mark.x - x) ** 2 + (mark.y - y) ** 2;
      if (d < distance || (!best && d === distance)) {
        best = mark;
        distance = d;
      }
    }
    return best;
  }

  root.JVSEAPORTS = {visible, paint, hit};
})(typeof window === 'undefined' ? globalThis : window);
