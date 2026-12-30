// ===== 새 단원용 그림·글자 도우미 (분수 글자, 평면도형, 회전판, 주머니, 표) =====
const Shape = (() => {
  const INK = '#22304d', FILL = '#cfe6ff', FILL2 = '#ffe2a8', RED = '#e8364f', BLUE = '#2f5fd0';
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);

  // ---------- 분수 글자 ----------
  const f = (n, d) => `<span class="fr"><i>${n}</i><i>${d}</i></span>`;
  const m = (w, n, d) => `<span class="mx">${w}${f(n, d)}</span>`;
  // 기약분수(대분수·자연수)로 쓰기
  function nice(n, d) {
    const g = gcd(n, d); n /= g; d /= g;
    if (d === 1) return String(n);
    const w = Math.floor(n / d);
    return w ? m(w, n - w * d, d) : f(n, d);
  }

  // ---------- 조사 (숫자를 읽었을 때 받침이 있는지) ----------
  const hasFinal = x => '013678'.includes(String(x).slice(-1));
  const eun = x => (hasFinal(x) ? '은' : '는');
  const iga = x => (hasFinal(x) ? '이' : '가');
  const eul = x => (hasFinal(x) ? '을' : '를');
  const gwa = x => (hasFinal(x) ? '과' : '와');

  // ---------- SVG 틀 ----------
  function svg(inner, x0, y0, x1, y1, maxW, maxH, pad) {
    pad = pad == null ? 6 : pad;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0 - pad} ${y0 - pad} ${x1 - x0 + pad * 2} ${y1 - y0 + pad * 2}" style="width:100%;max-width:${maxW || 290}px;max-height:${maxH || 210}px">${inner}</svg>`;
  }
  const line = (x1, y1, x2, y2, o) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${(o && o.c) || INK}" stroke-width="${(o && o.w) || 2.5}" ${o && o.dash ? 'stroke-dasharray="6 5"' : ''} stroke-linecap="round"/>`;
  const poly = (pts, fill, sw) => `<polygon points="${pts.map(p => p.join(',')).join(' ')}" fill="${fill || FILL}" stroke="${INK}" stroke-width="${sw || 2.5}" stroke-linejoin="round"/>`;
  const text = (x, y, t, o) => `<text x="${x}" y="${y}" font-size="${(o && o.s) || 17}" fill="${(o && o.c) || INK}" text-anchor="${(o && o.a) || 'middle'}" dominant-baseline="middle" font-family="HakgyoSan, sans-serif" paint-order="stroke" stroke="#fff" stroke-width="4">${t}</text>`;
  // 직각 표시: 점 (x,y)에서 가로 sx, 세로 sy 방향
  const right = (x, y, sx, sy) => `<path d="M${x + 9 * sx},${y} l0,${9 * sy} l${-9 * sx},0" fill="none" stroke="${INK}" stroke-width="1.6"/>`;

  // ---------- 평면도형 ----------
  const fit = (w, h) => Math.min(190 / w, 120 / h);     // 실제 비율대로 그리기
  function rect(w, h, lw, lh, fill) {
    const k = fit(w, h), W = Math.max(34, w * k), H = Math.max(34, h * k);
    return svg(poly([[0, 0], [W, 0], [W, H], [0, H]], fill) + right(0, H, 1, -1) + (lw ? text(W / 2, H + 17, lw) : '') + (lh ? text(W + 8, H / 2, lh, { a: 'start' }) : ''), -8, 0, W + 62, H + 26);
  }
  // 평행사변형: 밑변 b, 높이 h, 비스듬한 변(방해 정보)은 선택
  function para(b, h, lb, lh, ls) {
    const k = fit(b * 1.35, h), W = b * k, H = h * k, s = Math.max(18, W * 0.28);
    return svg(poly([[s, 0], [W + s, 0], [W, H], [0, H]]) + line(s, 0, s, H, { dash: 1, c: RED, w: 2 }) + right(s, H, 1, -1)
      + text(W / 2, H + 17, lb) + text(s + 7, H / 2, lh, { a: 'start', c: RED }) + (ls ? text(W + s / 2 + 9, H / 2 + 4, ls, { a: 'start' }) : ''), 0, 0, W + s + (ls ? 50 : 6), H + 26);
  }
  // 삼각형: 꼭대기 위치 t(밑변에 대한 비율, 1보다 크면 높이가 바깥에)
  function tri(b, h, t, lb, lh, ls) {
    const k = fit(b * Math.max(1, t), h), W = b * k, H = h * k, x = W * t;
    return svg(poly([[0, H], [W, H], [x, 0]]) + (t > 1 ? line(W, H, x, H, { dash: 1, w: 1.8 }) : '') + line(x, 0, x, H, { dash: 1, c: RED, w: 2 }) + right(x, H, t > 1 || t > 0.6 ? -1 : 1, -1)
      + text(W / 2, H + 17, lb) + text(x + 7, H * 0.55, lh, { a: 'start', c: RED }) + (ls ? text(x / 2 - 9, H / 2 - 6, ls, { a: 'end' }) : ''), ls ? -34 : 0, 0, Math.max(W, x + 52), H + 26);
  }
  function rhombus(d1, d2, l1, l2, box) {
    const k = fit(d1, d2), W = d1 * k, H = d2 * k;
    return svg((box ? `<rect x="0" y="0" width="${W}" height="${H}" fill="${FILL2}" stroke="${INK}" stroke-width="2"/>` : '') + poly([[W / 2, 0], [W, H / 2], [W / 2, H], [0, H / 2]])
      + line(0, H / 2, W, H / 2, { dash: 1, c: RED, w: 2 }) + line(W / 2, 0, W / 2, H, { dash: 1, c: BLUE, w: 2 }) + right(W / 2, H / 2, 1, -1)
      + (box ? text(W / 2, H + 17, l1) + text(W + 8, H / 2, l2, { a: 'start' }) : text(W * 0.27, H / 2 + 12, l1, { c: RED, s: 15 }) + text(W / 2 + 6, H * 0.8, l2, { a: 'start', c: BLUE, s: 15 })), 0, 0, W + (box ? 56 : 4), H + (box ? 26 : 4));
  }
  function trap(a, b, h, la, lb, lh) {
    const L = Math.max(a, b), k = fit(L * 1.1, h), A = a * k, B = b * k, H = h * k, off = (B - A) * 0.4, x0 = Math.min(0, off);
    const hx = Math.max(0, off) + 0.5;
    return svg(poly([[off, 0], [off + A, 0], [B, H], [0, H]]) + line(hx, 0, hx, H, { dash: 1, c: RED, w: 2 }) + right(hx, H, 1, -1)
      + text(off + A / 2, -14, la) + text(B / 2, H + 17, lb) + text(hx + 7, H / 2, lh, { a: 'start', c: RED }), x0, -22, Math.max(B, off + A, 90) + 4, H + 26);
  }
  function regular(n, label) {
    const r = 66, P = Array.from({ length: n }, (_, i) => { const a = Math.PI / 2 + Math.PI / n + i * 2 * Math.PI / n; return [r * Math.cos(a), r * Math.sin(a)].map(v => +v.toFixed(1)); });
    const yb = Math.max(...P.map(p => p[1]));
    return svg(poly(P) + text(0, yb + 18, label), -72, -70, 72, yb + 28, 210);
  }
  // 모눈 위의 직사각형 (한 칸 1 cm²)
  function grid(w, h) {
    const u = 22, W = w + 2, H = h + 2; let g = '';
    g += `<rect x="${u}" y="${u}" width="${w * u}" height="${h * u}" fill="${FILL}"/>`;
    for (let i = 0; i <= W; i++) g += line(i * u, 0, i * u, H * u, { c: '#a9bbd3', w: 1 });
    for (let j = 0; j <= H; j++) g += line(0, j * u, W * u, j * u, { c: '#a9bbd3', w: 1 });
    g += `<rect x="${u}" y="${u}" width="${w * u}" height="${h * u}" fill="none" stroke="${INK}" stroke-width="3"/>`;
    return svg(g, 0, 0, W * u, H * u, 260, 200, 3);
  }
  // ㄴ자 모양: 큰 직사각형 W×H 에서 오른쪽 위 w×h 를 뺀 모양
  function ell(W, H, w, h, showAll) {
    const k = fit(W, H), a = W * k, b = H * k, c = w * k, d = h * k;
    return svg(poly([[0, 0], [a - c, 0], [a - c, d], [a, d], [a, b], [0, b]])
      + text(a / 2, b + 17, W + ' cm') + text(-8, b / 2, H + ' cm', { a: 'end' })
      + (showAll ? `<path d="M${a - c},0 H${a} V${d}" fill="none" stroke="${INK}" stroke-width="1.6" stroke-dasharray="5 5"/>` + text(a - c / 2, -13, w + ' cm') + text(a + 8, d / 2, h + ' cm', { a: 'start' }) : ''), -60, showAll ? -22 : -4, a + (showAll ? 56 : 6), b + 26);
  }

  // ---------- 분수 그림 ----------
  // d칸 띠 k개에 n칸씩 색칠
  function bars(n, d, k) {
    const W = 200, H = 24, gap = 9; let g = '';
    for (let r = 0; r < k; r++) for (let i = 0; i < d; i++)
      g += `<rect x="${i * W / d}" y="${r * (H + gap)}" width="${W / d}" height="${H}" fill="${i < n ? '#7db7ff' : '#fff'}" stroke="${INK}" stroke-width="1.8"/>`;
    return svg(g, 0, 0, W, k * (H + gap) - gap, 240, 190, 3);
  }
  // (분수)×(분수): 가로 n1/d1, 세로 n2/d2 겹친 넓이
  function area(n1, d1, n2, d2) {
    const W = 170, H = 130; let g = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/><rect x="0" y="0" width="${W * n1 / d1}" height="${H}" fill="#cfe6ff"/><rect x="0" y="0" width="${W * n1 / d1}" height="${H * n2 / d2}" fill="#ff9fb0"/>`;
    for (let i = 0; i <= d1; i++) g += line(i * W / d1, 0, i * W / d1, H, { w: 1.6 });
    for (let j = 0; j <= d2; j++) g += line(0, j * H / d2, W, j * H / d2, { w: 1.6 });
    return svg(g, 0, 0, W, H, 210, 170, 3);
  }
  // 별 total개를 groups묶음으로
  function starsIn(total, groups) {
    const per = total / groups, cols = Math.min(per, 6), rows = Math.ceil(per / cols), u = 19, bw = cols * u + 10, bh = rows * u + 10, gc = Math.min(groups, bw > 80 ? 2 : 3); let g = '';
    for (let q = 0; q < groups; q++) {
      const x = (q % gc) * (bw + 8), y = Math.floor(q / gc) * (bh + 8);
      g += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="8" fill="#fff8e0" stroke="#d9a400" stroke-width="1.6"/>`;
      for (let i = 0; i < per; i++) g += text(x + 5 + u * (i % cols + 0.5), y + 6 + u * (Math.floor(i / cols) + 0.5), '★', { c: '#f0a800', s: 16 });
    }
    return svg(g, 0, 0, gc * (bw + 8) - 8, Math.ceil(groups / gc) * (bh + 8) - 8, 280, 200, 3);
  }

  // ---------- 가능성 그림 ----------
  const COLORS = { 빨간색: '#ff7a86', 파란색: '#7db7ff', 노란색: '#ffe07a', 초록색: '#8fdc9f' };
  // 회전판: ['빨간색','파란색',...] 똑같은 크기의 칸 (색 이름도 써 줘서 색만으로 구별하지 않게)
  function spinner(cells, maxW) {
    const n = cells.length, r = 70; let g = '';
    if (new Set(cells).size === 1) g += `<circle r="${r}" fill="${COLORS[cells[0]]}" stroke="${INK}" stroke-width="2.5"/>`;
    cells.forEach((c, i) => {
      const a = -Math.PI / 2 + i * 2 * Math.PI / n, b = a + 2 * Math.PI / n, q = (a + b) / 2;
      const P = t => `${(r * Math.cos(t)).toFixed(1)},${(r * Math.sin(t)).toFixed(1)}`;
      if (n > 1) g += `<path d="M0,0 L${P(a)} A${r},${r} 0 ${b - a > Math.PI ? 1 : 0} 1 ${P(b)} Z" fill="${COLORS[c]}" stroke="${INK}" stroke-width="2"/>`;
      g += text((r * 0.63 * Math.cos(q)).toFixed(1), (r * 0.63 * Math.sin(q)).toFixed(1), c.slice(0, 2), { s: 14 });
    });
    g += `<path transform="rotate(20)" d="M0,-34 L6,4 L-6,4 Z" fill="${INK}"/><circle r="6" fill="${INK}"/>`;
    return svg(g, -72, -72, 72, 72, maxW || 190, 190, 2);
  }
  // 주머니 속 공: {빨간색:3, 파란색:1}
  function bag(balls) {
    const list = Object.entries(balls).flatMap(([c, n]) => Array(n).fill(c)); let g = '';
    const cols = Math.min(4, list.length), rows = Math.ceil(list.length / cols), u = 38, W = cols * u + 24, H = rows * u + 20;
    g += `<path d="M6,0 H${W - 6} Q${W + 10},${H * 0.6} ${W - 14},${H + 10} H14 Q-10,${H * 0.6} 6,0 Z" fill="#f4ead8" stroke="${INK}" stroke-width="2.5"/>`;
    list.forEach((c, i) => {
      const x = 12 + u * (i % cols + 0.5), y = 14 + u * (Math.floor(i / cols) + 0.5);
      g += `<circle cx="${x}" cy="${y}" r="16" fill="${COLORS[c]}" stroke="${INK}" stroke-width="2"/>` + text(x, y + 1, c.slice(0, 1), { s: 14 });
    });
    return svg(g, -8, 0, W + 8, H + 12, 220, 180, 3);
  }

  // ---------- 자료 표 ----------
  function table(rows) {
    return '<table class="dt">' + rows.map((r, i) => '<tr>' + r.map((c, j) => (i === 0 || j === 0 ? `<th>${c}</th>` : `<td>${c}</td>`)).join('') + '</tr>').join('') + '</table>';
  }

  return { gcd, f, m, nice, hasFinal, eun, iga, eul, gwa, rect, para, tri, rhombus, trap, regular, grid, ell, bars, area, starsIn, spinner, bag, table };
})();

// 서로 다른 보기만 골라 정답 1개 + 오답 3개까지 (val: 크기 비교용)
Problems.choice = (p, right, wrongs) => {
  const seen = new Set([String(right)]), w = [];
  for (const x of Problems.util.shuffle(wrongs)) { if (w.length < 3 && !seen.has(String(x))) { seen.add(String(x)); w.push(x); } }
  return Problems.util.mc(p, [{ label: right, ok: true }, ...w.map(x => ({ label: x, ok: false }))]);
};
// O/X 은행: [문장, 정답, 설명]
Problems.ox = (key, bank) => { const [t, a, e] = Problems.util.pick(bank); return { kind: 'O/X 개념 확인', key: key + t, type: 'ox', text: t, answer: a, explain: e }; };
