// ===== 문제 창 (게임이 멈춘 동안 표시) =====
const Quiz = (() => {
  const $ = sel => document.querySelector(sel);
  // ㄱㄴㄷ 쓰기 자판과, 컴퓨터 두벌식 자판에서의 위치
  const JAMO = { KeyR: 'ㄱ', KeyS: 'ㄴ', KeyE: 'ㄷ', KeyF: 'ㄹ', KeyA: 'ㅁ', KeyQ: 'ㅂ', KeyT: 'ㅅ', KeyD: 'ㅇ', KeyW: 'ㅈ', KeyC: 'ㅊ', KeyZ: 'ㅋ', KeyX: 'ㅌ' };
  let p = null, sel = null, done = null, input = '', widget = null, fr = null, frAt = 'n';

  function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  // left: 남은 기회, failText: 마지막까지 틀렸을 때 버튼 글자
  let left = 1, why = '', failText = '';
  function show(problem, reason, onDone, opts) {
    left = (opts && opts.tries) || 1; why = reason; failText = (opts && opts.failText) || '계속하기 ▶';
    p = problem; done = onDone; input = ''; fr = { w: '', n: '', d: '' }; frAt = 'n';
    sel = p.type === 'mc' && p.multi ? new Set() : null;
    widget = null;
    const box = $('#quiz-card');
    box.innerHTML = '';
    box.classList.toggle('draw-card', p.type === 'draw');
    box.append(el('div', 'quiz-tag', (reason === 'gift' ? '❓ 미스터리 캡슐 문제!' : '📡 우주 통신 문제!') + (p.tag ? ' · 📚 ' + p.tag : '') + ` · 기회 ${left}번`));
    box.append(el('div', 'quiz-text', p.text + (p.multi ? ' <span class="multi">(정답 여러 개)</span>' : '')));
    const main = el('div', 'quiz-main' + (p.figure && p.type !== 'mc' && p.type !== 'tap' ? ' side' : ''));
    if (p.figure) main.append(el('div', 'quiz-fig', p.figure));
    box.append(main);

    const area = el('div', 'quiz-area');
    if (p.type === 'mc') {
      const grid = el('div', 'opts' + (p.options.some(o => o.svg) ? ' fig-opts' + (p.options.length === 3 ? ' three' : '') : ''));
      p.options.forEach((o, i) => {
        const b = el('button', 'opt', `<span class="opt-no">${'①②③④⑤'[i]}</span>` + (o.svg ? `<span class="opt-svg">${o.svg}</span>` : `<span>${o.label}</span>`));
        b.onclick = () => {
          Sound.click();
          if (p.multi) { sel.has(i) ? sel.delete(i) : sel.add(i); }
          else sel = i;
          grid.querySelectorAll('.opt').forEach((x, j) => x.classList.toggle('picked', p.multi ? sel.has(j) : sel === j));
          updateCheck();
        };
        grid.append(b);
      });
      area.append(grid);
    } else if (p.type === 'ox') {
      const grid = el('div', 'opts ox');
      [['O', true], ['X', false]].forEach(([t, v]) => {
        const b = el('button', 'opt ox-btn ' + (v ? 'o' : 'x'), t);
        b.onclick = () => { Sound.click(); sel = v; grid.querySelectorAll('.opt').forEach(x => x.classList.toggle('picked', x === b)); updateCheck(); };
        grid.append(b);
      });
      area.append(grid);
    } else if (p.type === 'tap') {
      area.append(el('div', 'tap-hint', '👆 그림에서 면을 눌러 골라요'));
      main.querySelectorAll('.face-hit').forEach(poly => {
        poly.addEventListener('click', () => {
          if ($('#quiz-check').dataset.locked) return;
          Sound.click(); sel = poly.dataset.face;
          main.querySelectorAll('.face-hit').forEach(x => x.classList.toggle('picked', x === poly));
          updateCheck();
        });
      });
    } else if (p.type === 'draw') {
      widget = Sketch.mount(area, p.puzzle, () => updateCheck());
    } else if (p.type === 'num') {
      const disp = el('div', 'num-disp', `<span id="num-val"></span><span class="unit">${p.unit || ''}</span>`);
      const pad = el('div', 'keypad');
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', p.dec ? '.' : 'C'].forEach(k => {
        const b = el('button', 'key' + (k === '⌫' || k === 'C' ? ' fn' : ''), k);
        b.onclick = () => press(k);
        pad.append(b);
      });
      area.append(disp, pad);
    } else if (p.type === 'letter') {
      const pad = el('div', 'keypad');
      Object.values(JAMO).forEach(k => { const b = el('button', 'key', k); b.onclick = () => press(k); pad.append(b); });
      area.append(el('div', 'num-disp', '<span class="unit">점</span><span id="num-val"></span>'), pad);
    } else if (p.type === 'frac') {
      // 분수 답 쓰기: 칸을 눌러 고르고 숫자를 넣어요. 자연수 칸은 대분수나 자연수일 때만
      const disp = el('div', 'num-disp frac-disp', `<button class="fbox" data-at="w"></button><span class="fcol"><button class="fbox" data-at="n"></button><span class="fline"></span><button class="fbox" data-at="d"></button></span><span class="unit">${p.unit || ''}</span>`);
      disp.querySelectorAll('.fbox').forEach(b => { b.onclick = () => { if ($('#quiz-check').dataset.locked) return; Sound.click(); frAt = b.dataset.at; renderNum(); }; });
      const pad = el('div', 'keypad');
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '➜'].forEach(k => {
        const b = el('button', 'key' + (k === '⌫' || k === '➜' ? ' fn' : ''), k);
        if (k === '➜') b.title = '다음 칸';
        b.onclick = () => press(k);
        pad.append(b);
      });
      area.append(disp, el('div', 'tap-hint', '약분할 수 있으면 꼭 <b>약분해서</b> 써요. 자연수는 왼쪽 칸에 써요.'), pad);
    }
    main.append(area);

    const fb = el('div', 'quiz-feedback'); fb.id = 'quiz-fb';
    box.append(fb);
    const btn = el('button', 'big-btn check-btn', '정답 확인 ✔'); btn.id = 'quiz-check'; btn.disabled = true;
    btn.onclick = check;
    box.append(btn);

    $('#quiz').classList.remove('hidden');
    renderNum();
  }

  function press(k) {
    if (!p || !['num', 'frac', 'letter'].includes(p.type) || $('#quiz-check').dataset.locked) return;
    Sound.click();
    if (p.type === 'letter') { input = k; renderNum(); updateCheck(); return; }
    if (p.type === 'frac') {
      if (k === '➜') frAt = { w: 'n', n: 'd', d: 'w' }[frAt];
      else if (k === '⌫') fr[frAt] = fr[frAt].slice(0, -1);
      else if (fr[frAt].length < 3) fr[frAt] = (fr[frAt] === '0' ? '' : fr[frAt]) + k;
      renderNum(); updateCheck(); return;
    }
    if (k === '⌫') input = input.slice(0, -1);
    else if (k === 'C') input = '';
    else if (k === '.') { if (p.dec && !input.includes('.')) input = (input || '0') + '.'; }
    else if (input.length < (p.dec ? 7 : p.maxLen || 4)) input = (input === '0' ? '' : input) + k;
    renderNum(); updateCheck();
  }
  // 쓴 분수를 [분자, 분모]로 (덜 썼으면 null)
  function fracValue() {
    const w = fr.w === '' ? 0 : Number(fr.w), n = Number(fr.n), d = Number(fr.d);
    if (fr.n === '' && fr.d === '') return fr.w === '' ? null : [w, 1];
    if (fr.n === '' || fr.d === '' || d === 0) return null;
    return [w * d + n, d];
  }
  // 더 약분할 수 없고, 대분수라면 분수 부분이 진분수인지 (가분수로만 쓴 기약분수도 인정)
  function fracReduced() {
    if (fr.n === '' && fr.d === '') return true;
    const w = Number(fr.w || 0), n = Number(fr.n), d = Number(fr.d);
    return Shape.gcd(n, d) === 1 && !(w > 0 && n >= d);
  }
  function renderNum() {
    document.querySelectorAll('#quiz-card .fbox').forEach(b => { b.textContent = fr[b.dataset.at]; b.classList.toggle('on', b.dataset.at === frAt); });
    const v = document.getElementById('num-val'); if (v) v.textContent = input || ' '; }

  // 키보드로도 입력 가능
  addEventListener('keydown', e => {
    if (!p || $('#quiz').classList.contains('hidden')) return;
    if (p.type === 'num') {
      if (/^[0-9]$/.test(e.key)) press(e.key);
      if (e.key === 'Backspace') press('⌫');
      if (e.key === '.') press('.');
    }
    if (p.type === 'letter' && JAMO[e.code]) press(JAMO[e.code]);
    if (p.type === 'frac') {
      if (/^[0-9]$/.test(e.key)) press(e.key);
      if (e.key === 'Backspace') press('⌫');
      if (e.key === '/' || e.key === 'Tab' || e.key === 'ArrowDown') { e.preventDefault(); press('➜'); }
    }
    if (e.key === 'Enter') { const b = $('#quiz-check'); if (b && !b.disabled) { e.preventDefault(); b.click(); } }
  });

  function hasAnswer() {
    if (p.type === 'num' || p.type === 'letter') return input.length > 0;
    if (p.type === 'frac') return !!fracValue();
    if (p.type === 'draw') return widget && widget.hasAnswer();
    if (p.type === 'tap') return !!sel;
    if (p.multi) return sel.size > 0;
    return sel !== null && sel !== undefined;
  }
  function updateCheck() { const b = $('#quiz-check'); if (b && !b.dataset.locked) b.disabled = !hasAnswer(); }

  function answerText() {
    if (p.type === 'num') return p.answer.toLocaleString('ko-KR', { maximumFractionDigits: 6 }) + (p.unit || '');
    if (p.type === 'letter') return '점 ' + p.answer;
    if (p.type === 'frac') return p.answerHtml + (p.unit || '');
    if (p.type === 'draw') return '그림의 초록색 선을 확인해요';
    if (p.type === 'tap') return '그림에 초록색으로 표시한 면';
    if (p.type === 'ox') return p.answer ? 'O' : 'X';
    const idx = p.multi ? p.answer : [p.answer];
    return idx.map(i => '①②③④⑤'[i] + (p.options[i].label ? ' ' + p.options[i].label : '')).join(', ');
  }

  function check() {
    const btn = $('#quiz-check');
    btn.dataset.locked = '1';
    let ok, sameSize = false;
    const more = left > 1;       // 틀려도 다시 풀 기회가 있는지
    if (p.type === 'draw') ok = widget.check(more);
    else if (p.type === 'tap') {
      ok = p.answer.includes(sel);
      document.querySelectorAll('#quiz-card .face-hit').forEach(x => {
        x.classList.add('locked');
        if (p.answer.includes(x.dataset.face) && (ok ? x.dataset.face === sel : !more)) x.classList.add('right');
        else if (x.dataset.face === sel) x.classList.add('wrong');
      });
    }
    else if (p.type === 'letter') ok = input === p.answer;
    else if (p.type === 'num') ok = Math.abs(Number(input) - p.answer) < 1e-9;
    else if (p.type === 'frac') { const v = fracValue(); sameSize = v[0] * p.answer[1] === v[1] * p.answer[0]; ok = sameSize && fracReduced(); }   // 크기가 같고 약분까지 해야 정답
    else if (p.type === 'ox') ok = sel === p.answer;
    else if (p.multi) ok = sel.size === p.answer.length && p.answer.every(i => sel.has(i));
    else ok = sel === p.answer;

    // 보기에 정답/오답 표시
    document.querySelectorAll('#quiz-card .opt').forEach((b, i) => {
      b.disabled = true;
      let isAns;
      if (p.type === 'ox') isAns = (i === 0) === p.answer;
      else isAns = p.multi ? p.answer.includes(i) : p.answer === i;
      if (isAns && (ok || !more)) b.classList.add('right');
      else if (b.classList.contains('picked')) b.classList.add('wrong');
    });
    document.querySelectorAll('#quiz-card .key').forEach(b => b.disabled = true);
    const disp = document.querySelector('#quiz-card .num-disp');
    if (disp) disp.classList.add(ok ? 'right' : 'wrong');

    const fb = $('#quiz-fb');
    if (ok) {
      Sound.correct();
      fb.className = 'quiz-feedback good';
      fb.innerHTML = `<b>정답이에요! 🎉</b><div class="explain">${p.explain || ''}</div>`;
      btn.textContent = '보상 고르기 🎁';
    } else if (more) {
      // 정답은 알려 주지 않고 한 번 더. 보기 고르기 문제는 같은 유형의 새 문제로 바꿔요
      Sound.wrong();
      const fresh = (p.type === 'mc' || p.type === 'ox' || p.type === 'tap') && p.again;
      fb.className = 'quiz-feedback bad';
      fb.innerHTML = `<b>${sameSize ? '크기는 같아요! 약분까지 해서 다시 써 볼까요?' : '아쉬워요! 다시 생각해 볼까요?'}</b><div class="explain">기회가 ${left - 1}번 남았어요.${fresh ? ' 비슷한 새 문제가 나와요.' : ''}</div>`;
      btn.textContent = '다시 풀기 ↻';
      btn.disabled = false;
      btn.onclick = () => { delete btn.dataset.locked; show(fresh ? p.again() : p, why, done, { tries: left - 1, failText }); };
      return;
    } else {
      Sound.wrong();
      fb.className = 'quiz-feedback bad';
      const head = p.type === 'draw' ? '아쉬워요! 빨간 선은 잘못 그린 선, 초록 선은 그려야 했던 선이에요.' : sameSize ? `크기는 같지만 끝까지 정리하지 않았어요! 약분한 답은 ${answerText()}` : `아쉬워요! 정답은 ${answerText()}`;
      fb.innerHTML = `<b>${head}</b><div class="explain">${p.explain || ''}</div>`;
      btn.textContent = failText;
    }
    btn.disabled = false;
    btn.onclick = () => { delete btn.dataset.locked; finish(ok); };
  }

  function finish(ok) {
    const cb = done; p = null;
    if (!ok) { $('#quiz').classList.add('hidden'); cb(false, null); return; }
    showRewards(Game.rewardChoices(), key => { $('#quiz').classList.add('hidden'); cb(true, key); });
  }

  function showRewards(list, onPick) {
    const box = $('#quiz-card');
    box.innerHTML = '';
    box.append(el('div', 'quiz-tag', '🎁 보상을 하나 고르세요'));
    const grid = el('div', 'rewards');
    list.forEach(r => {
      const b = el('button', 'reward', `<div class="r-icon">${r.icon}</div><div class="r-name">${r.name}</div><div class="r-desc">${r.desc}</div>`);
      b.onclick = () => { Sound.click(); onPick(r.key); };
      grid.append(b);
    });
    box.append(grid);
  }

  return { show };
})();
