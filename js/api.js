// ===== 기록 저장 (Supabase 연결 / 테스트 모드) =====
// 연결이 실패해도 게임은 계속됩니다.
//  - 차시 열림 상태: 마지막으로 받아 온 값을 기기에 보관해 사용
//  - 점수: 기기에 임시 저장 → 다음에 자동으로 다시 보냄
const Store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 저장 불가 환경 */ } },
};

const Api = (() => {
  const MOCK_PW = 'snow1234';
  const cfg = () => window.APP_CONFIG || {};
  const isMock = () => !((cfg().SUPABASE_URL || '').trim() && (cfg().SUPABASE_KEY || '').trim());

  // Supabase 함수(rpc) 부르기
  async function rpc(fn, args) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 12000);
    try {
      const res = await fetch(cfg().SUPABASE_URL.replace(/\/+$/, '') + '/rest/v1/rpc/' + fn, {
        method: 'POST',
        headers: { 'apikey': cfg().SUPABASE_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify(args || {}),
        signal: ctrl.signal,
      });
      const text = await res.text();
      let j = null; try { j = text ? JSON.parse(text) : null; } catch (e) { /* 빈 응답 */ }
      if (!res.ok) throw new Error((j && j.message) || '서버 오류 (' + res.status + ')');
      return j;
    } finally {
      clearTimeout(timer);
    }
  }

  // ---------- 테스트 모드(기기 안 저장) ----------
  const mock = {
    settings() { return Store.get('mock_open', { '1': true }); },
    setOpen(lesson, open) { const s = mock.settings(); s[lesson] = open; Store.set('mock_open', s); },
    rows() { return Store.get('mock_rank', []); },
    addRow(r) { const rows = mock.rows(); if (!rows.some(x => x.id === r.id)) rows.push(r); Store.set('mock_rank', rows); },
    del(id) { Store.set('mock_rank', mock.rows().filter(r => r.id !== id)); },
  };

  function sortTop(rows, lesson, n) {
    return rows.filter(r => String(r.lesson) === String(lesson))
      .sort((a, b) => b.score - a.score || a.time.localeCompare(b.time))
      .slice(0, n);
  }

  // ---------- 공개 함수 ----------
  async function getSettings() {
    if (isMock()) return { open: mock.settings(), stale: false };
    try {
      // 서버가 잠깐 느릴 때가 있어 한 번 더 시도
      const open = await rpc('ms_settings').catch(() => rpc('ms_settings'));
      Store.set('settings_cache', open);
      return { open, stale: false };
    } catch (e) {
      const cached = Store.get('settings_cache', null);
      // 한 번도 연결된 적이 없으면 첫 단원 1차시는 열어 두어 게임은 할 수 있게
      return { open: cached || { ar1: true }, stale: true, noCache: !cached };
    }
  }

  async function flushQueue() {
    const q = Store.get('score_queue', []);
    if (!q.length) return 0;
    const left = [];
    for (const rec of q) {
      try {
        if (isMock()) mock.addRow(rec);
        else await rpc('ms_submit', { p_rec: rec });
      } catch (e) { left.push(rec); }
    }
    Store.set('score_queue', left);
    return left.length;
  }

  async function submitScore(rec) {
    rec.id = rec.id || (Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
    rec.time = rec.time || new Date().toISOString();
    const q = Store.get('score_queue', []);
    q.push(rec);
    Store.set('score_queue', q);
    const left = await flushQueue();
    return { saved: left === 0, pending: left };
  }

  async function getRanking(lesson) {
    if (isMock()) return { rows: sortTop(mock.rows(), lesson, 20), stale: false };
    try {
      const rows = await rpc('ms_ranking', { p_lesson: String(lesson) }).catch(() => rpc('ms_ranking', { p_lesson: String(lesson) }));
      Store.set('rank_cache_' + lesson, rows);
      return { rows, stale: false };
    } catch (e) {
      return { rows: Store.get('rank_cache_' + lesson, []), stale: true };
    }
  }

  // ---------- 교사용 ----------
  async function adminLogin(pw) {
    if (isMock()) { if (pw !== MOCK_PW) throw new Error('비밀번호가 달라요'); return true; }
    await rpc('ms_login', { p_password: pw });
    return true;
  }
  async function adminSetOpen(pw, lesson, open) {
    if (isMock()) { mock.setOpen(lesson, open); return; }
    await rpc('ms_set_open', { p_password: pw, p_lesson: String(lesson), p_open: !!open });
  }
  async function adminDeleteScore(pw, id) {
    if (isMock()) { mock.del(id); return; }
    await rpc('ms_delete_score', { p_password: pw, p_id: String(id) });
  }
  async function adminStats(pw, lesson) {
    if (isMock()) {
      const rows = mock.rows().filter(r => String(r.lesson) === String(lesson));
      const agg = {};
      rows.forEach(r => (r.log || []).forEach(l => {
        agg[l.type] = agg[l.type] || { type: l.type, total: 0, correct: 0 };
        agg[l.type].total++; if (l.ok) agg[l.type].correct++;
      }));
      return { stats: Object.values(agg) };
    }
    return { stats: await rpc('ms_stats', { p_password: pw, p_lesson: String(lesson) }) };
  }

  return { isMock, getSettings, submitScore, flushQueue, getRanking, adminLogin, adminSetOpen, adminDeleteScore, adminStats, MOCK_PW };
})();
