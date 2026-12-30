// ===== 축하 엔딩: 모든 차시를 클리어하고 마지막 버티기까지 성공하면 나와요 =====
window.Ending = (() => {
  const $ = q => document.querySelector(q);
  let raf = 0, timers = [], onEnd = null;
  const calm = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COLORS = ['#ffe066', '#ff8fd0', '#7fe7ff', '#9dff9a', '#c7a6ff', '#ffb37a', '#ffffff'];

  // name: 학생 이름, stages: 클리어한 차시 수, units: 단원 수
  function show({ name, stages, units, button, onClose }) {
    onEnd = onClose;
    const d = new Date(), T = APP_CONFIG.ENDING_TEXT;
    $('#end-title').textContent = T.title;
    $('#end-sub').textContent = T.sub;
    $('#end-name').textContent = `👑 ${name} 대장, ${units}개 단원 ${stages}개 차시 모두 클리어!`;
    $('#end-wish').textContent = T.wish;
    $('#end-from').innerHTML = '';
    const until = Date.parse(T.fromUntil || ''), open = !(Date.now() >= until);      // 정한 시각이 지나면 보이지 않아요
    (open ? T.from : []).map(b => new TextDecoder().decode(Uint8Array.from(atob(b), c => c.charCodeAt(0)))).forEach(t => { const p = document.createElement('p'); p.textContent = t; $('#end-from').append(p); });
    $('#end-badge').textContent = `🏅 우주대작전 명예 대장 · ${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`;
    $('#end-close').textContent = button || '결과 보기 ▶';
    $('#screen-ending').classList.remove('hidden');
    $('#screen-ending').scrollTop = 0;
    Sound.fanfare();
    timers = [setTimeout(() => Sound.combo(), 2600), setTimeout(() => Sound.fanfare(), 7200)];
    run();
  }
  function close() {
    cancelAnimationFrame(raf); timers.forEach(clearTimeout); timers = [];
    $('#screen-ending').classList.add('hidden');
    const cb = onEnd; onEnd = null; if (cb) cb();
  }

  // 불꽃놀이·색종이·축하 비행 (작은 캔버스를 크게 늘려 픽셀 느낌으로)
  function run() {
    const cv = $('#end-canvas'), g = cv.getContext('2d');
    const px = Math.max(2, Math.round(Math.min(innerWidth, innerHeight) / 220));
    let W, H;
    const size = () => { W = cv.width = Math.ceil(innerWidth / px); H = cv.height = Math.ceil(innerHeight / px); g.imageSmoothingEnabled = false; };
    size();
    const stars = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), p: Math.random() * 6 }));
    const paper = Array.from({ length: 70 }, () => ({ x: Math.random(), y: -Math.random(), v: 0.07 + Math.random() * 0.1, p: Math.random() * 6, c: COLORS[(Math.random() * COLORS.length) | 0] }));
    const rockets = [], sparks = [];
    let t = 0, last = performance.now(), next = 0.2;
    const fleet = [[-13, 8, 'gold'], [13, 8, 'gold'], [0, -7, 'ship']];
    function boom(x, y) {
      const c = COLORS[(Math.random() * COLORS.length) | 0], c2 = COLORS[(Math.random() * COLORS.length) | 0], ring = Math.random() < 0.4, n = 80, k = 0.8 + Math.random() * 0.9;
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, v = (ring ? (i % 2 ? 46 : 26) : 8 + Math.random() * 44) * k; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 1.3 + Math.random() * 0.9, c: i % 3 ? c : c2 }); }
      if (sparks.length > 1500) sparks.splice(0, sparks.length - 1500);
    }
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
      if (cv.width !== Math.ceil(innerWidth / px) || cv.height !== Math.ceil(innerHeight / px)) size();
      g.clearRect(0, 0, W, H);
      for (const s of stars) { g.globalAlpha = 0.45 + 0.35 * Math.sin(t * 1.5 + s.p); g.fillStyle = '#fff'; g.fillRect(s.x * W | 0, s.y * H | 0, 1, 1); }
      g.globalAlpha = 1;
      // 축하 비행: 아래에서 올라와 화면 위쪽을 천천히 돌아요
      const up = Math.min(1, t / 2.4), e = 1 - Math.pow(1 - up, 3), fx = W / 2 + Math.sin(t * 0.7) * W * 0.36 * e, fy = H * (1.15 - 1.0 * e) + Math.sin(t * 1.9) * 3;
      next -= dt;
      if (next <= 0) { rockets.push({ x: W * (0.08 + Math.random() * 0.84), y: H, ty: H * (0.1 + Math.random() * 0.45) }); next = t < 1.5 ? 0.12 : 0.2 + Math.random() * 0.35; }
      for (const r of rockets) { r.y -= H * 0.9 * dt; g.fillStyle = '#ffe9a8'; g.fillRect(r.x | 0, r.y | 0, 1, 4); if (r.y <= r.ty) { r.dead = true; boom(r.x, r.ty); } }
      for (let i = rockets.length - 1; i >= 0; i--) if (rockets[i].dead) rockets.splice(i, 1);
      for (const p of sparks) { p.t -= dt; p.vx *= 0.975; p.vy = p.vy * 0.975 + 12 * dt; p.x += p.vx * dt; p.y += p.vy * dt; g.globalAlpha = Math.max(0, Math.min(1, p.t * 1.4)); g.fillStyle = p.c; g.fillRect(p.x | 0, p.y | 0, p.t > 0.7 ? 2 : 1, p.t > 0.7 ? 2 : 1); g.globalAlpha *= 0.35; g.fillRect((p.x - p.vx * 0.07) | 0, (p.y - p.vy * 0.07) | 0, 1, 1); }
      for (let i = sparks.length - 1; i >= 0; i--) if (sparks[i].t <= 0) sparks.splice(i, 1);
      g.globalAlpha = 0.9;
      for (const p of paper) { p.y += p.v * dt; if (p.y > 1.02) { p.y = -0.02; p.x = Math.random(); } g.fillStyle = p.c; g.fillRect((p.x * W + Math.sin(t * 2 + p.p) * 5) | 0, p.y * H | 0, Math.sin(t * 5 + p.p) > 0 ? 3 : 1, 2); }
      g.globalAlpha = 1;
      for (const [x, y, k] of fleet) {
        const sp = Game.sprite(k); if (!sp) continue;
        const X = Math.round(fx + x - sp.width / 2), Y = Math.round(fy + y - sp.height / 2);
        { g.fillStyle = '#ff8a1e'; g.fillRect(X + (sp.width >> 1) - 1, Y + sp.height, 3, 3 + (t * 20 | 0) % 3); g.fillStyle = '#ffd23a'; g.fillRect(X + (sp.width >> 1), Y + sp.height, 1, 3); }
        g.drawImage(sp, X, Y);
      }
      if (!calm()) raf = requestAnimationFrame(frame);
    }
    if (calm()) { t = 3; boom(W * 0.2, H * 0.25); boom(W * 0.8, H * 0.2); }
    raf = requestAnimationFrame(frame);
  }
  document.addEventListener('DOMContentLoaded', () => { $('#end-close').onclick = close; });
  if ($('#end-close')) $('#end-close').onclick = close;
  return { show, close };
})();
