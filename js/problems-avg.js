// ===== 평균과 가능성 (5-2) · [6수04-01] [6수04-04] [6수04-05] [6수04-06] =====
(() => {
  const { R, pick, shuffle, mc } = Problems.util, S = Shape;
  const num = (kind, key, text, answer, unit, explain, figure) => ({ kind, key, type: 'num', text, answer, unit, explain, figure });
  const sum = a => a.reduce((x, y) => x + y, 0);
  // 평균이 자연수로 떨어지는 자료 (모두 같지는 않게)
  function data(n, avg, spread) {
    for (;;) {
      const a = Array.from({ length: n - 1 }, () => avg + R(-spread, spread)), last = avg * n - sum(a);
      a.push(last);
      if (Math.abs(last - avg) <= spread && new Set(a).size > 1 && Math.min(...a) > 0) return shuffle(a);
    }
  }
  const THEME = [
    { head: '요일', cols: ['월', '화', '수', '목', '금'], row: '읽은 책 쪽수(쪽)', what: '하루에 읽은 책 쪽수', u: '쪽', lo: 12, hi: 30, sp: 6 },
    { head: '이름', cols: ['가온', '나래', '다솜', '라온', '마루'], row: '줄넘기(번)', what: '줄넘기 기록', u: '번', lo: 20, hi: 45, sp: 8 },
    { head: '회', cols: ['1회', '2회', '3회', '4회', '5회'], row: '물리친 외계인(마리)', what: '한 회에 물리친 외계인 수', u: '마리', lo: 6, hi: 20, sp: 4 },
    { head: '반', cols: ['1반', '2반', '3반', '4반', '5반'], row: '학생 수(명)', what: '반별 학생 수', u: '명', lo: 20, hi: 26, sp: 3 },
  ];
  const tb = (T, vals) => S.table([[T.head, ...T.cols.slice(0, vals.length)], [T.row, ...vals]]);

  // ---------- 1차시: 평균 구하기 ----------
  Problems.add('av1', [
    { min: 0, w: 5, make() {
      const T = pick(THEME), n = R(3, 4), avg = R(T.lo, T.hi), a = data(n, avg, T.sp);
      return num('평균 구하기', 'a' + T.head + a, `표를 보고 ${T.what}의 <b>평균</b>을 구해 보세요.`, avg, T.u, `(자료의 값을 모두 더한 수) ÷ (자료의 수) = (${a.join(' + ')}) ÷ ${n} = ${sum(a)} ÷ ${n} = ${avg} (${T.u})`, tb(T, a));
    } },
    { min: 0, w: 2, make() {
      const n = R(3, 6), avg = R(5, 15);
      return num('합계로 평균 구하기', 'b' + [n, avg], `학생 ${n}명이 별을 모두 ${n * avg}개 모았어요. 한 명이 모은 별 수의 <b>평균</b>은 몇 개인가요?`, avg, '개', `${n * avg} ÷ ${n} = ${avg} (개)`);
    } },
    { min: 0, w: 2, make: () => Problems.ox('oxav1', [
      ['평균은 자료의 값을 모두 더해 자료의 수로 나눈 값이에요.', true, '자료의 값을 고르게 한 값이라고 할 수 있어요.'],
      ['평균은 언제나 자료의 값 중 하나와 같아요.', false, '2와 4의 평균은 3처럼, 자료에 없는 값이 될 수 있어요.'],
      ['평균은 자료의 값 중 가장 큰 값보다 클 수 없어요.', true, '평균은 가장 작은 값과 가장 큰 값 사이에 있어요.'],
      ['자료의 값이 모두 7이면 평균도 7이에요.', true, '이미 고르니까 평균도 7이에요.'],
      ['평균은 가장 큰 값과 가장 작은 값만 더해 2로 나눈 값이에요.', false, '자료의 값을 모두 더해 자료의 수로 나누어야 해요.'],
    ]) },
    { min: 0, w: 1, make() {
      const m0 = R(4, 9), d = R(1, 3), a = shuffle([m0 - d, m0, m0 + d]);
      return num('고르게 하여 평균 구하기', 'c' + a, `구슬이 상자 3개에 ${a.join('개, ')}개 들어 있어요. 구슬을 옮겨 세 상자를 <b>똑같게</b> 만들면 한 상자에 몇 개가 되나요?`, m0, '개', `많은 상자에서 ${d}개를 적은 상자로 옮기면 모두 ${m0}개로 같아져요. 이 값이 평균이에요.`);
    } },
    { min: 1, w: 3, make() {
      const T = pick(THEME), avg = R(T.lo, T.hi), a = data(5, avg, T.sp);
      return num('평균 구하기', 'd' + T.head + a, `표를 보고 ${T.what}의 <b>평균</b>을 구해 보세요.`, avg, T.u, `(${a.join(' + ')}) ÷ 5 = ${sum(a)} ÷ 5 = ${avg} (${T.u})`, tb(T, a));
    } },
    { min: 2, w: 2, make() {
      const T = pick(THEME), n = R(4, 5), avg = R(T.lo, T.hi); let a;
      do a = data(n, avg, T.sp); while (a.filter(v => v > avg).length === 0);
      const c = a.filter(v => v > avg).length;
      return num('평균과 자료 비교하기', 'e' + T.head + a, `표에서 평균보다 <b>큰</b> 값은 모두 몇 개인가요?`, c, '개', `평균은 ${sum(a)} ÷ ${n} = ${avg} (${T.u})이고, 이보다 큰 값은 ${a.filter(v => v > avg).join(', ')}로 ${c}개예요.`.replace(/로 (\d)개예요/, ' 모두 $1개예요'), tb(T, a));
    } },
  ]);

  // ---------- 2차시: 평균 이용하기 ----------
  Problems.add('av2', [
    { min: 0, w: 3, make() {
      const n = R(3, 7), avg = R(6, 20), [a, b, u] = pick([[`하루에 평균 ${avg}쪽씩 ${n}일 동안 책을 읽었어요.`, '읽은 책은 모두 몇 쪽인가요?', '쪽'], [`${n}모둠이 쓰레기를 한 모둠에 평균 ${avg}개씩 주웠어요.`, '주운 쓰레기는 모두 몇 개인가요?', '개'], [`한 판에 평균 ${avg}마리씩 ${n}판 동안 외계인을 물리쳤어요.`, '물리친 외계인은 모두 몇 마리인가요?', '마리']]);
      return num('평균으로 전체 구하기', 'a' + u + [n, avg], `${a} ${b}`, n * avg, u, `(전체) = (평균) × (자료의 수) = ${avg} × ${n} = ${n * avg} (${u})`);
    } },
    { min: 0, w: 4, make() {
      const T = pick(THEME), n = R(3, 4), avg = R(T.lo, T.hi), a = data(n, avg, T.sp), i = R(0, n - 1), rest = sum(a) - a[i];
      return num('모르는 자료의 값 구하기', 'b' + T.head + a + i, `${T.what}의 평균이 <b>${avg}${T.u}</b>예요. □에 알맞은 수는 얼마인가요?`.replace('쪽</b>예요', '쪽</b>이에요').replace('번</b>예요', '번</b>이에요').replace('명</b>예요', '명</b>이에요'), a[i], T.u, `모두 더하면 ${avg} × ${n} = ${avg * n}이어야 해요. ${avg * n} − ${rest} = ${a[i]}`.replace(`${avg * n}이어야`, avg * n + (S.hasFinal(avg * n) ? '이어야' : '여야')), tb(T, a.map((v, j) => (j === i ? '□' : v))));
    } },
    { min: 0, w: 3, make() {
      const n1 = R(3, 5); let n2 = R(3, 6); if (n2 === n1) n2++;
      let x, y; do { x = R(6, 14); y = R(6, 14); } while (x === y || (x > y) === (x * n1 > y * n2));   // 합계만 보면 헷갈리게
      const w = x > y;
      return mc({ kind: '평균으로 비교하기', key: 'c' + [n1, n2, x, y], text: '두 모둠이 딴 별의 수예요. 한 사람당 딴 별이 <b>더 많은</b> 모둠은 어디인가요?', figure: S.table([['모둠', '학생 수(명)', '딴 별(개)'], ['은하 모둠', n1, n1 * x], ['혜성 모둠', n2, n2 * y]]), explain: `사람 수가 다르니 평균으로 비교해요. 은하 모둠은 ${n1 * x} ÷ ${n1} = ${x} (개), 혜성 모둠은 ${n2 * y} ÷ ${n2} = ${y} (개)예요.` },
        [{ label: '은하 모둠', ok: w }, { label: '혜성 모둠', ok: !w }, { label: '두 모둠이 같아요', ok: false }]);
    } },
    { min: 1, w: 2, make() {
      const n = R(3, 4), avg = R(8, 18), up = R(1, 3), v = avg + up * (n + 1);
      return num('평균을 올리려면', 'd' + [n, avg, up], `${n}회까지 물리친 외계인 수의 평균이 ${avg}마리예요. ${n + 1}회까지의 평균이 <b>${avg + up}마리</b>가 되려면 ${n + 1}회에 몇 마리를 물리쳐야 하나요?`, v, '마리', `${n + 1}회까지 모두 ${avg + up} × ${n + 1} = ${(avg + up) * (n + 1)} (마리), ${n}회까지 ${avg} × ${n} = ${avg * n} (마리)이니 ${(avg + up) * (n + 1)} − ${avg * n} = ${v} (마리)`);
    } },
    { min: 1, w: 2, make() {
      const T = pick(THEME), avg = R(T.lo, T.hi), a = data(5, avg, T.sp), i = R(0, 4), rest = sum(a) - a[i];
      return num('모르는 자료의 값 구하기', 'e' + T.head + a + i, `평균이 <b>${avg}</b>일 때 □에 알맞은 수는 얼마인가요?`, a[i], T.u, `전체는 ${avg} × 5 = ${avg * 5}, 나머지의 합은 ${rest}. ${avg * 5} − ${rest} = ${a[i]}`, tb(T, a.map((v, j) => (j === i ? '□' : v))));
    } },
    { min: 2, w: 2, make() {
      for (;;) {
        const n1 = R(2, 5), n2 = R(2, 5), x = R(6, 16), y = R(6, 16), t = n1 * x + n2 * y;
        if (n1 === n2 || x === y || t % (n1 + n2)) continue;
        return num('두 자료를 합친 평균', 'f' + [n1, n2, x, y], `별을 남학생 ${n1}명은 평균 ${x}개, 여학생 ${n2}명은 평균 ${y}개 모았어요. <b>전체</b> 학생 ${n1 + n2}명은 평균 몇 개를 모았나요?`, t / (n1 + n2), '개', `전체 합은 ${x} × ${n1} + ${y} × ${n2} = ${t} (개)이니 ${t} ÷ ${n1 + n2} = ${t / (n1 + n2)} (개)`);
      }
    } },
  ]);

  // ---------- 가능성: 일이 일어날 경우를 세어 답을 정해요 ----------
  const WORD = ['불가능하다', '~아닐 것 같다', '반반이다', '~일 것 같다', '확실하다'];
  const grade = (k, n) => (k === 0 ? 0 : k === n ? 4 : k * 2 === n ? 2 : k * 2 < n ? 1 : 3);
  const COL = ['빨간색', '파란색', '노란색', '초록색'];
  // [문장, 일어나는 경우 수, 전체 경우 수, 그림]
  const DICE = [['2 이상 6 이하', 5], ['홀수', 3], ['짝수', 3], ['7', 0], ['6 이하', 6], ['1', 1], ['4 이상', 3], ['0', 0], ['2 이상', 5], ['6', 1]];
  function event(only) {
    for (;;) {
      const v = R(0, 3); let e;
      if (v === 0) { const [t, k] = pick(DICE); e = [`주사위 한 개를 굴리면 주사위 눈의 수가 <b>${t}</b>일 거예요.`, k, 6]; }
      else if (v === 1) {
        const n = pick([4, 6, 8]), k = pick([0, 1, n / 2, n - 1, n]), [c, d] = shuffle(COL), cells = shuffle([...Array(k).fill(c), ...Array(n - k).fill(d)]);
        e = [`회전판을 돌리면 화살이 <b>${c}</b>에 멈출 거예요.`, k, n, S.spinner(cells)];
      } else if (v === 2) {
        const n = pick([4, 6]), k = pick([0, 1, n / 2, n - 1, n]), [c, d] = shuffle(COL), b = {}; if (k) b[c] = k; if (n - k) b[d] = n - k;
        e = [`주머니에서 공 한 개를 꺼내면 <b>${c}</b> 공일 거예요.`, k, n, S.bag(b)];
      } else e = pick([
        ['동전을 던지면 <b>그림 면</b>이 나올 거예요.', 1, 2], ['내일은 해가 <b>서쪽</b>에서 뜰 거예요.', 0, 1], ['1월 1일 다음 날은 <b>1월 2일</b>일 거예요.', 1, 1],
        ['계산기로 1 + 1을 누르면 <b>2</b>가 나올 거예요.', 1, 1], ['○× 문제의 답을 아무렇게나 고르면 <b>맞을</b> 거예요.', 1, 2], ['오늘이 월요일이면 내일은 <b>수요일</b>일 거예요.', 0, 1],
        ['1부터 10까지의 수 카드 중 한 장을 뽑으면 <b>10</b>일 거예요.', 1, 10], ['1부터 10까지의 수 카드 중 한 장을 뽑으면 <b>짝수</b>일 거예요.', 5, 10]]);
      const g = grade(e[1], e[2]);
      if (!only || only.includes(g)) return { text: e[0], g, k: e[1], n: e[2], fig: e[3] };
    }
  }
  const why = e => (e.g === 0 ? '절대 일어날 수 없는 일이에요.' : e.g === 4 ? '반드시 일어나는 일이에요.' : e.g === 2 ? `전체 ${e.n}가지 중 ${e.k}가지, 꼭 절반이에요.` : `전체 ${e.n}가지 중 ${e.k}가지라서 절반보다 ${e.g === 1 ? '작아요' : '커요'}.`);

  // ---------- 3차시: 가능성을 말로 표현하고 비교하기 ----------
  Problems.add('av3', [
    { min: 0, w: 5, make() {
      const e = event(R(0, 1) ? [1, 3] : null);
      return mc({ kind: '가능성을 말로 표현하기', key: 'a' + e.text + e.k + '/' + e.n, text: `이 일이 일어날 가능성을 말로 표현해 보세요.<br>"${e.text}"`, figure: e.fig, explain: `${why(e)} 그래서 '${WORD[e.g]}'가 알맞아요.` },
        shuffle([0, 1, 2, 3, 4].filter(i => i !== e.g)).slice(0, 3).concat(e.g).map(i => ({ label: WORD[i], ok: i === e.g })));
    } },
    { min: 0, w: 2, make() {
      const [c, d] = shuffle(COL), ks = shuffle([1, 2, 3, 5]).slice(0, 3), mx = Math.max(...ks);
      return mc({ kind: '가능성 비교하기', key: 'b' + c + ks, text: `화살이 <b>${c}</b>에 멈출 가능성이 가장 <b>높은</b> 회전판은 어느 것인가요?`, explain: `${c}이 차지하는 칸이 많을수록 가능성이 높아요.` },
        ks.map(k => ({ svg: S.spinner(shuffle([...Array(k).fill(c), ...Array(6 - k).fill(d)]), 130), ok: k === mx })));
    } },
    { min: 0, w: 1, make: () => Problems.ox('oxav3', [
      ["'확실하다'는 반드시 일어나는 일에 써요.", true, '언제나 일어나는 일은 확실하다고 해요.'],
      ["'반반이다'는 일어날 가능성과 일어나지 않을 가능성이 같을 때 써요.", true, '동전을 던져 그림 면이 나오는 일처럼요.'],
      ["'불가능하다'는 가끔 일어나는 일에 써요.", false, '절대 일어나지 않는 일에 써요.'],
      ["'~일 것 같다'는 '반반이다'보다 가능성이 높아요.", true, '불가능하다 → ~아닐 것 같다 → 반반이다 → ~일 것 같다 → 확실하다 차례로 높아져요.'],
    ]) },
    { min: 1, w: 3, make() {
      const g = shuffle([0, 1, 2, 3, 4]).slice(0, 3).map(i => event([i])), hi = R(0, 1), t = (hi ? Math.max : Math.min)(...g.map(e => e.g));
      const plain = e => !e.fig; if (!g.every(plain)) return this.make();
      return mc({ kind: '가능성 비교하기', key: 'c' + hi + g.map(e => e.text), text: `일어날 가능성이 가장 <b>${hi ? '높은' : '낮은'}</b> 것은 어느 것인가요?`, explain: g.map(e => `"${e.text.replace(/<\/?b>/g, '')}" → ${WORD[e.g]}`).join('<br>') }, g.map(e => ({ label: e.text.replace(/<\/?b>/g, ''), ok: e.g === t })));
    } },
    { min: 1, w: 3, make() {   // 자료로 가능성 예상하기
      const [c, d] = shuffle(COL), k = pick([1, 2, 3]), N = 40, cnt = N * k / 4, wob = R(-2, 2), x = cnt + wob;
      return mc({ kind: '자료로 가능성 예상하기', key: 'd' + c + d + x, text: `어떤 회전판을 ${N}번 돌린 결과예요. 이 회전판은 어느 것일까요?`, figure: S.table([['색', c, d], ['멈춘 횟수(번)', x, N - x]]), explain: `${N}번 중 ${c}이 ${x}번으로 전체의 약 ${['', '¼', '절반', '¾'][k]}이에요. ${c}이 4칸 중 ${k}칸인 회전판이 가장 알맞아요.` },
        [1, 2, 3].map(q => ({ svg: S.spinner([...Array(q).fill(c), ...Array(4 - q).fill(d)], 130), ok: q === k })));
    } },
  ]);

  // ---------- 4차시: 가능성을 수로 표현하기 ----------
  const half = S.f(1, 2);
  Problems.add('av4', [
    { min: 0, w: 5, make() {
      const e = event([0, 2, 4]);
      return mc({ kind: '가능성을 수로 표현하기', key: 'a' + e.text + e.k + '/' + e.n, text: `이 일이 일어날 가능성을 수로 표현해 보세요.<br>"${e.text}"`, figure: e.fig, explain: `${why(e)} '${WORD[e.g]}'를 수로 나타내면 ${['0', '', half, '', '1'][e.g]}이에요.` },
        [['0', 0], [half, 2], ['1', 4]].map(([l, g]) => ({ label: l, ok: g === e.g })));
    } },
    { min: 0, w: 2, make() {
      const [w, l] = pick([['불가능하다', '0'], ['반반이다', half], ['확실하다', '1']]);
      return mc({ kind: '말과 수 연결하기', key: 'b' + w, text: `가능성이 '<b>${w}</b>'일 때, 이것을 수로 나타내면 얼마인가요?`, explain: `불가능하다는 0, 반반이다는 ${half}, 확실하다는 1이에요.` }, ['0', half, '1'].map(x => ({ label: x, ok: x === l })));
    } },
    { min: 0, w: 2, make: () => Problems.ox('oxav4', [
      ['가능성은 0부터 1까지의 수로 나타내요.', true, '불가능하면 0, 확실하면 1이에요.'],
      ['일어날 가능성이 1이면 반드시 일어나요.', true, '1은 확실하다는 뜻이에요.'],
      ['일어날 가능성이 0이면 가끔은 일어나요.', false, '0은 불가능하다는 뜻이에요.'],
      ['가능성이 2인 일도 있어요.', false, '가장 높은 가능성이 1(확실하다)이에요.'],
      [`동전을 던져 숫자 면이 나올 가능성은 ${half}이에요.`, true, '그림 면과 숫자 면, 두 가지 중 하나예요.'],
    ]) },
    { min: 1, w: 3, make() {   // 가능성에 맞는 회전판
      const [c, d] = shuffle(COL), [l, k] = pick([['0', 0], [half, 2], ['1', 4]]);
      return mc({ kind: '가능성에 맞는 회전판', key: 'c' + c + d + k, text: `화살이 <b>${c}</b>에 멈출 가능성이 <b>${l}</b>인 회전판은 어느 것인가요?`, explain: `${c}이 전체 4칸 중 ${k}칸이어야 해요.` },
        [0, 2, 4].map(q => ({ svg: S.spinner([...Array(q).fill(c), ...Array(4 - q).fill(d)], 130), ok: q === k })));
    } },
    { min: 1, w: 2, make() {
      const n = pick([4, 6, 8, 10]), [c, d] = shuffle(COL);
      return num('가능성을 이용해 개수 구하기', 'd' + n + c + d, `주머니에 ${c} 공과 ${d} 공이 모두 ${n}개 있어요. 한 개를 꺼낼 때 ${c} 공일 가능성이 ${half}이라면 <b>${c} 공</b>은 몇 개인가요?`, n / 2, '개', `가능성이 ${half}이면 전체의 절반이에요. ${n} ÷ 2 = ${n / 2} (개)`);
    } },
    { min: 2, w: 2, make() {   // 심화는 주관식: 0, ½, 1을 직접 써요
      const n = pick([3, 4, 5]), [c, d] = shuffle(COL), v = R(0, 2), more = R(1, 3);
      const [t, a, e] = [
        [`${c} 공 ${n}개와 ${d} 공 ${n}개가 있어요. <b>${d} 공을 모두 꺼낸 뒤</b>`, [1, 1], `남은 공이 모두 ${c}이니 확실해요. 수로 나타내면 1이에요.`],
        [`${c} 공 ${n}개와 ${d} 공 ${n}개가 있어요. <b>${c} 공을 모두 꺼낸 뒤</b>`, [0, 1], `남은 공에 ${c}이 없으니 불가능해요. 수로 나타내면 0이에요.`],
        [`${c} 공 ${n}개와 ${d} 공 ${n + more}개가 있어요. <b>${d} 공 ${more}개를 꺼낸 뒤</b>`, [1, 2], `두 색 공이 ${n}개씩 남아 반반이에요. 수로 나타내면 ${half}이에요.`]][v];
      return { kind: '상황이 바뀐 가능성', key: 'e' + v + n + c + d, type: 'frac', text: `주머니에 ${t} 남은 공에서 한 개를 꺼낼 때, ${c} 공일 가능성을 수로 써 보세요.`, answer: a, answerHtml: a[0] ? S.nice(...a) : '0', unit: '', explain: e };
    } },
  ]);
})();
