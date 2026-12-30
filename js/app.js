// ===== 화면 흐름 =====
(() => {
  const $ = s => document.querySelector(s);
  const screens = ['#screen-title', '#screen-name', '#screen-lessons', '#screen-pause', '#quiz', '#screen-over', '#screen-rank'];
  function show(id) { screens.forEach(s => $(s).classList.toggle('hidden', s !== id)); }
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let name = Store.get('player_name', '');
  let lesson = null;            // 현재 차시
  let log = [];                 // 이번 판 문제 기록 [{type, ok}]
  let recent = [];              // 최근 문제 key (중복 방지)
  let openMap = {};
  // 교사 화면에서 여는 '슈퍼 합체 미리 해 보기' (기록·클리어는 저장하지 않아요)
  const preview = new URLSearchParams(location.search).get('preview') === 'super';

  // ---------- 차시 클리어 (이 기기에 이름별로 저장) ----------
  // ① 문제 CLEAR_QUIZ개를 맞히기(한 문제에 기회 세 번, 못 맞히면 차시 처음부터) → ② 공격받지 않고 CLEAR_SECONDS초 버티기
  const NEED_Q = APP_CONFIG.CLEAR_QUIZ, NEED_T = APP_CONFIG.CLEAR_SECONDS;
  const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  const holdName = NEED_T % 60 ? NEED_T + '초' : NEED_T / 60 + '분';
  const superStages = LESSONS.filter(L => APP_CONFIG.SUPER_NEED.includes(L.unit) && L.ready);
  const mine = key => Store.get(key, {})[name] || {};
  const setMine = (key, id, v) => { const all = Store.get(key, {}); (all[name] = all[name] || {})[id] = v; Store.set(key, all); };
  const isClear = id => !!mine('cleared')[id];
  const solved = id => Math.min(NEED_Q, mine('solved')[id] || 0);     // 지금까지 맞힌 문제 (우주선이 고장 나도 남아요)
  const superLeft = () => superStages.filter(L => !isClear(L.id)).length;
  const hasSuper = () => preview || superLeft() === 0;
  let mission = false;          // 이번 판이 클리어 도전인지 (이미 클리어한 차시는 자유 비행)
  let runClear = false;         // 이번 판에서 클리어했는지
  function beginHold(text) { Game.startHold(NEED_T); Game.banner(text, '#aef0ff'); }
  function onHoldHit() {
    if (APP_CONFIG.CLEAR_HIT_RESETS_QUIZ) { setMine('solved', lesson.id, 0); Game.stopHold(); Game.banner('💥 공격받았어요! 문제부터 다시', '#ff9b9b'); }
    else beginHold(`💥 공격받았어요! ${holdName} 다시 시작`);
  }
  function onHoldDone() {
    const had = hasSuper();
    setMine('cleared', lesson.id, true); mission = false; runClear = true;
    Game.banner(!had && hasSuper() ? '🌟 올클리어! 슈퍼 합체 열쇠 획득!' : `🎖️ ${lesson.no} 클리어!`, '#ffe066');
    Sound.combo();
  }

  if (preview) { $('#test-badge').textContent = '👀 슈퍼 합체 미리 해 보기 (기록 저장 안 함)'; $('#test-badge').classList.remove('hidden'); }
  else if (Api.isMock()) $('#test-badge').classList.remove('hidden');

  // ---------- 게임 연결 ----------
  Game.init($('#game'), {
    onQuiz: reason => {
      const st = Game.getState();
      const fin = !!lesson.final;
      // 단원 평가는 '적용' 단계부터 시작
      // 클리어 도전 중에는 맞힌 문제 수에 따라 기본 → 적용 → 심화로 올라가요
      const byQuiz = Math.min(2, Math.floor(solved(lesson.id) * 3 / NEED_Q));
      const level = mission ? (fin ? Math.max(1, byQuiz) : byQuiz) : fin ? Math.min(2, 1 + Math.floor((st.wave - 1) / 3)) : Math.min(2, Math.floor((st.wave - 1) / 2));
      let pool = null;
      if (fin) {
        const inUnit = LESSONS.filter(L => L.unit === lesson.unit && !L.final && L.ready);
        const opened = inUnit.filter(L => openMap[L.id]);
        pool = (opened.length ? opened : inUnit).map(L => L.id);
      }
      const p = Problems.next(lesson.id, level, recent, pool, mission);
      recent.push(p.key); if (fin) recent.push('L' + p.lesson);
      while (recent.length > 10) recent.shift();
      if (fin) p.tag = (LESSONS.find(L => L.id === p.lesson) || {}).no;
      Quiz.show(p, reason, (ok, reward) => {
        log.push({ type: (fin ? '[' + p.tag + '] ' : '') + p.kind, ok, lesson: p.lesson });
        if (mission && !ok) { restartMission(); return; }
        Game.onQuizResult(ok);
        if (reward) Game.applyReward(reward);
        if (mission) {
          const n = solved(lesson.id) + 1; setMine('solved', lesson.id, n);
          if (n >= NEED_Q) { beginHold(`🛡️ 문제 끝! ${holdName} 동안 공격을 피하세요`); Sound.combo(); }
        }
        Game.resume();
      }, { tries: APP_CONFIG.QUIZ_TRIES, failText: mission ? '차시 처음부터 다시 ↻' : '계속하기 ▶' });
    },
    onHoldHit, onHoldDone,
    onGameOver: res => setTimeout(() => gameOver(res), 700),
    onFrame: hud,
    onError: () => {
      const d = document.createElement('div'); d.className = 'err-box';
      d.innerHTML = '게임 화면을 불러오지 못했어요.<br>새로고침해 주세요.';
      document.body.append(d);
    },
  });

  // ---------- HUD ----------
  let hudCache = {};
  function setText(id, v) { if (hudCache[id] !== v) { hudCache[id] = v; $(id).textContent = v; } }
  function setHtml(id, v) { if (hudCache[id] !== v) { hudCache[id] = v; $(id).innerHTML = v; } }
  function hud(st, mode) {
    if (!st || mode === 'menu') return;
    setText('#hud-lives', '❤️'.repeat(Math.max(0, st.lives)) + '🤍'.repeat(Math.max(0, APP_CONFIG.MAX_LIVES - Math.max(0, st.lives))));
    setText('#hud-score', st.score.toLocaleString());
    setText('#hud-wave', st.wave);
    const pct = Math.max(0, Math.min(100, 100 - st.quizT / (st.quizInterval || APP_CONFIG.QUIZ_INTERVAL) * 100));
    $('#hud-quizbar').style.width = pct + '%';
    const pw = [];
    if (st.hold != null) pw.push(`🛡️ 버티기 ${clock(Math.ceil(st.hold))}`);
    else if (mission) pw.push(`📝 문제 ${solved(lesson.id)}/${NEED_Q}`);
    else if (runClear) pw.push('🎖️ 클리어!');
    $('.quiz-timer').classList.toggle('hidden', st.hold != null);
    if (st.twin) pw.push(st.twin === 2 ? '🌟 슈퍼 합체! 공격력 ×3' : '🚀🚀 합체! 공격력 ×2');
    if (st.freeze > 0) pw.push('⏸️ ' + Math.ceil(st.freeze));
    if (st.triple > 0) pw.push('🔱 ' + Math.ceil(st.triple));
    if (st.rapid > 0) pw.push('⚡ ' + Math.ceil(st.rapid));
    if (st.shield > 0) pw.push('🛡️ ' + Math.ceil(st.shield));
    if (st.rage > 0) pw.push('🚨 비상 경보 · ' + Math.ceil(st.rage) + '초');
    else if (st.anger > 1.01) pw.push('👾 속도 ×' + st.anger.toFixed(1));
    setHtml('#hud-powers', pw.map(x => `<span class="power">${x}</span>`).join(''));
  }

  // ---------- 시작 / 이름 ----------
  $('#btn-start').onclick = () => { Sound.unlock(); Sound.click(); name ? openLessons() : askName(); };
  function askName() { show('#screen-name'); $('#name-input').value = name; setTimeout(() => $('#name-input').focus(), 50); }
  $('#btn-name').onclick = () => {
    const v = $('#name-input').value.trim().slice(0, 14);
    if (!v) { $('#name-input').focus(); return; }
    name = v; Store.set('player_name', name); Sound.click(); openLessons();
  };
  $('#name-input').addEventListener('keydown', e => { if (e.key === 'Enter') $('#btn-name').click(); });
  $('#btn-rename').onclick = askName;

  // ---------- 차시 선택 ----------
  async function openLessons() {
    show('#screen-lessons');
    $('#who-name').textContent = name;
    renderLessons(true);
    const r = await Api.getSettings();
    openMap = r.open || {};
    const msg = $('#conn-msg');
    if (r.stale) {
      msg.classList.remove('hidden');
      msg.textContent = r.noCache ? '⚠️ 기록 서버에 연결하지 못해서 1차시만 열어 두었어요. 점수는 이 기기에 보관했다가 연결되면 보낼게요.' : '⚠️ 기록 서버 연결이 불안정해요. 마지막으로 받은 차시 정보를 보여 줄게요.';
    } else msg.classList.add('hidden');
    renderLessons(false);
    Api.flushQueue();
  }
  $('#btn-refresh').onclick = () => { Sound.click(); openLessons(); };

  const lessonName = L => (UNITS.find(u => u.id === L.unit) || {}).short + ' ' + L.no;
  let unit = Store.get('unit', null);
  const openCount = u => LESSONS.filter(L => L.unit === u.id && L.ready && openMap[L.id]).length;
  function renderUnits(loading) {
    // 마지막에 고른 단원 → 없으면 열린 차시가 있는 첫 단원
    if (!UNITS.some(u => u.id === unit)) {
      if (loading) unit = null;
      else unit = (UNITS.find(u => openCount(u)) || UNITS[0]).id;
    }
    const bar = $('#unit-bar');
    bar.innerHTML = '';
    UNITS.forEach(u => {
      const b = document.createElement('button'), n = openCount(u);
      b.className = 'unit-tab' + (u.id === unit ? ' on' : '') + (!loading && !n ? ' closed' : '');
      b.innerHTML = `<span class="u-icon">${u.icon}</span><span class="u-name">${u.short}</span><span class="u-sub">${loading ? u.term : n ? `${n}개 열림` : '🔒 잠김'}</span>`;
      b.onclick = () => { Sound.click(); unit = u.id; Store.set('unit', unit); renderLessons(loading); };
      bar.append(b);
    });
  }
  function renderGoal() {
    const box = $('#super-goal'), n = superStages.length, left = superLeft();
    const names = APP_CONFIG.SUPER_NEED.map(id => UNITS.find(u => u.id === id).short).join(' · ');
    const where = UNITS.find(u => u.id === APP_CONFIG.SUPER_IN).short;
    box.classList.toggle('got', hasSuper());
    box.innerHTML = hasSuper()
      ? `<b>🌟 슈퍼 합체 열쇠 획득!</b> <span>${where} 단원에서 ${APP_CONFIG.TWIN_STREAK}번 연속 정답이나 대왕 격파로 황금 편대를 만나요. 공격력 3배!</span>`
      : `<b>🔑 슈퍼 합체 열쇠 ${n - left}/${n}</b> <span>${names}을 모두 클리어하면 ${where} 단원에 황금 편대가 나타나요! (클리어: 문제 ${NEED_Q}개를 모두 맞히고 ${holdName} 동안 공격받지 않기)</span>`;
  }
  function renderLessons(loading) {
    renderUnits(loading);
    renderGoal();
    const grid = $('#lesson-grid');
    grid.innerHTML = '';
    const best = Store.get('best', {});
    LESSONS.filter(L => L.unit === (unit || UNITS[0].id)).forEach(L => {
      const isOpen = !!openMap[L.id];
      const card = document.createElement('div');
      card.className = 'lesson' + (isOpen && L.ready ? '' : ' locked');
      let acts;
      if (loading) acts = '<div class="lock-msg">불러오는 중…</div>';
      else if (!isOpen) acts = '<div class="lock-msg">🔒 아직 잠겨 있어요</div>';
      else if (!L.ready) acts = '<div class="lock-msg">🛠️ 준비 중이에요</div>';
      else acts = `<div class="acts"><button class="play">시작 ▶</button><button class="rank-btn">🏆</button></div>`;
      card.innerHTML = `<div class="icon">${L.icon}</div><div class="no">${L.no}</div><div class="ttl">${L.title}</div><div class="sub">${L.sub}</div>`
        + `<div class="clear${isClear(L.id) ? ' done' : ''}">${isClear(L.id) ? '🎖️ 클리어!' : solved(L.id) >= NEED_Q ? `📝 문제 완료! 🛡️ ${holdName} 버티기 도전` : `📝 문제 ${solved(L.id)}/${NEED_Q}`}</div>`
        + (best[L.id] ? `<div class="best">내 최고 ${best[L.id].toLocaleString()}점</div>` : '') + acts;
      const play = card.querySelector('.play');
      if (play) play.onclick = () => startLesson(L);
      const rb = card.querySelector('.rank-btn');
      if (rb) rb.onclick = () => showRankModal(L);
      grid.append(card);
    });
  }

  // ---------- 게임 시작 ----------
  function startLesson(L) {
    Sound.unlock(); Sound.click();
    lesson = L; log = []; recent = []; runClear = false;
    mission = !preview && !isClear(L.id);
    show(null);
    $('#hud').classList.remove('hidden');
    hudCache = {};
    countdown(() => {
      Game.start({ boss: !!L.final, super: L.unit === APP_CONFIG.SUPER_IN && hasSuper() });
      if (mission) {
        if (solved(L.id) >= NEED_Q) beginHold(`🛡️ ${holdName} 동안 공격을 피하세요!`);
        else Game.banner(`📝 문제 ${NEED_Q}개를 모두 맞혀요! (${solved(L.id)}/${NEED_Q})`, '#ffffff');
      }
    });
  }
  // 한 문제를 세 번 안에 못 풀면: 이번 판 기록은 남기고 그 차시를 처음부터
  function restartMission() {
    const st = Game.getState();
    if (st.score > 0) Api.submitScore(record({ score: st.score, wave: st.wave, time: Math.round(st.t) }));
    setMine('solved', lesson.id, 0);
    Game.stop();
    startLesson(lesson);
  }
  function record(res) {
    return { name, lesson: lesson.id, score: res.score, wave: res.wave, correct: log.filter(l => l.ok).length, total: log.length, seconds: res.time, log };
  }
  function countdown(done) {
    const c = $('#countdown');
    c.classList.remove('hidden');
    let n = 3;
    const step = () => {
      if (n === 0) { c.textContent = '발사!'; Sound.wave(); setTimeout(() => { c.classList.add('hidden'); done(); }, 450); return; }
      c.textContent = n; Sound.click(); n--; setTimeout(step, 650);
    };
    step();
  }

  // ---------- 일시정지 / 소리 ----------
  $('#btn-pause').onclick = () => { if (Game.getMode() === 'play') { Game.pause(); show('#screen-pause'); } };
  $('#btn-resume').onclick = () => { show(null); Game.resume(); };
  $('#btn-quit').onclick = () => { Game.stop(); $('#hud').classList.add('hidden'); openLessons(); };
  addEventListener('keydown', e => {
    if (e.key === 'Escape' || e.key === 'p') {
      if (Game.getMode() === 'play') $('#btn-pause').click();
      else if (!$('#screen-pause').classList.contains('hidden')) $('#btn-resume').click();
    }
  });
  const soundIcon = () => { $('#btn-sound').textContent = Sound.isOn() ? '🔊' : '🔇'; };
  $('#btn-sound').onclick = () => { Sound.toggle(); soundIcon(); };
  soundIcon();
  // 다른 창으로 가면 자동 일시정지
  document.addEventListener('visibilitychange', () => { if (document.hidden && Game.getMode() === 'play') $('#btn-pause').click(); });

  // ---------- 게임 끝 ----------
  let lastRecId = null;
  async function gameOver(res) {
    $('#hud').classList.add('hidden');
    const correct = log.filter(l => l.ok).length;
    $('#res-score').textContent = res.score.toLocaleString();
    $('#res-wave').textContent = res.wave;
    $('#res-acc').textContent = `${correct}/${log.length}`;
    $('#res-kills').textContent = res.kills;
    const best = Store.get('best', {});
    const isBest = !preview && res.score > (best[lesson.id] || 0);
    if (isBest) { best[lesson.id] = res.score; Store.set('best', best); }
    $('.over-title').textContent = isBest && res.score > 0 ? '🎉 내 최고 기록이에요!' : '우주선이 고장 났어요! 💫';
    $('#rank-title').textContent = `🏆 ${lessonName(lesson)} 랭킹`;
    // 단원 평가: 차시별 정답률
    const bd = $('#res-breakdown');
    if (lesson.final && log.length) {
      const by = {};
      log.forEach(l => { by[l.lesson] = by[l.lesson] || { n: 0, ok: 0 }; by[l.lesson].n++; if (l.ok) by[l.lesson].ok++; });
      bd.innerHTML = '<div class="bd-title">📊 차시별 정답</div>' + LESSONS.filter(L => by[L.id]).map(L => {
        const b = by[L.id], pct = Math.round(b.ok / b.n * 100);
        return `<div class="bd-row"><span>${L.no} ${L.title}</span><div class="bd-bar"><div style="width:${pct}%"></div></div><span class="bd-num">${b.ok}/${b.n}</span></div>`;
      }).join('');
      bd.classList.remove('hidden');
    } else bd.classList.add('hidden');
    const n = solved(lesson.id);
    $('#res-clear').textContent = preview ? ''
      : runClear ? `🎖️ ${lessonName(lesson)} 클리어!` + (superStages.includes(lesson) && superLeft() ? ` 슈퍼 합체 열쇠까지 ${superLeft()}개 남았어요.` : '')
        : isClear(lesson.id) ? '🎖️ 이미 클리어한 차시예요!'
          : n >= NEED_Q ? `문제는 모두 풀었어요! 다시 하면 ${holdName} 버티기부터 도전해요 💪`
            : `클리어까지 문제 ${NEED_Q - n}개와 ${holdName} 버티기가 남았어요. 맞힌 문제는 그대로 이어져요 💪`;
    show('#screen-over');
    $('#save-msg').textContent = '☁️ 기록을 저장하는 중…';
    $('#rank-list').innerHTML = '<div class="rank-empty">불러오는 중…</div>';

    if (preview) { $('#save-msg').textContent = '👀 미리 해 보기라서 기록은 저장하지 않아요.'; $('#rank-list').innerHTML = ''; return; }
    const rec = record(res);
    const r = await Api.submitScore(rec);
    lastRecId = rec.id;
    $('#save-msg').textContent = r.saved ? '✅ 랭킹에 기록했어요!' : '☁️ 지금은 저장하지 못했어요. 다음에 접속하면 자동으로 저장돼요.';
    const rk = await Api.getRanking(lesson.id);
    renderRank($('#rank-list'), rk.rows, rec.id);
  }
  function renderRank(box, rows, meId) {
    if (!rows.length) { box.innerHTML = '<div class="rank-empty">아직 기록이 없어요. 첫 번째 주인공이 되어 보세요!</div>'; return; }
    box.innerHTML = rows.map((r, i) => `<div class="rank-row${r.id === meId ? ' me' : ''}">
      <span class="pos">${['🥇', '🥈', '🥉'][i] || (i + 1)}</span><span>${esc(r.name)}</span>
      <span class="sc">${Number(r.score).toLocaleString()}점</span><span class="wv">난이도 ${r.wave}</span></div>`).join('');
  }
  $('#btn-again').onclick = () => startLesson(lesson);
  $('#btn-home').onclick = () => { Game.stop(); openLessons(); };

  async function showRankModal(L) {
    Sound.click();
    $('#rank2-title').textContent = `🏆 ${lessonName(L)} 랭킹`;
    $('#rank2-list').innerHTML = '<div class="rank-empty">불러오는 중…</div>';
    show('#screen-rank');
    const rk = await Api.getRanking(L.id);
    renderRank($('#rank2-list'), rk.rows, lastRecId);
  }
  $('#btn-rank-close').onclick = () => openLessons();

  show('#screen-title');
})();
