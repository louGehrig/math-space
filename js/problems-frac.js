// ===== 분수의 곱셈 (5-2) · [6수01-09] =====
(() => {
  const { R, pick } = Problems.util, S = Shape, { f, m, nice, gcd } = S;
  const proper = (d0, d1) => { for (;;) { const d = R(d0, d1), n = R(1, d - 1); if (gcd(n, d) === 1) return [n, d]; } };
  // 분수 답 문제. n/d 는 약분하지 않아도 됨
  const fr = (kind, key, text, n, d, explain, unit, figure) => ({ kind, key, type: 'frac', text, answer: [n, d], answerHtml: nice(n, d), unit: unit || '', explain, figure });
  // 계산 끝에 약분/대분수로 고친 값까지 보여 주기
  const tail = (n, d) => (gcd(n, d) === 1 && n < d ? f(n, d) : `${f(n, d)} = ${nice(n, d)}`);

  // ---------- 1차시: (분수)×(자연수) ----------
  Problems.add('fr1', [
    { min: 0, w: 4, make() {
      const [n, d] = proper(3, 9), k = R(2, 6);
      return fr('(진분수)×(자연수)', 'a' + [n, d, k], `${f(n, d)} × ${k} ${S.eul(k)} 계산해 보세요.`, n * k, d, `분모는 그대로 두고 분자와 자연수를 곱해요. ${f(`${n} × ${k}`, d)} = ${tail(n * k, d)}`, '', d <= 6 && k <= 4 ? S.bars(n, d, k) : null);
    } },
    { min: 0, w: 2, make() {
      const [n, d] = proper(3, 8), k = R(3, 4), a = f(n, d);
      return Problems.choice({ kind: '(분수)×(자연수)의 뜻', key: 'b' + [n, d, k], text: `${a} × ${k} ${S.gwa(k)} 크기가 같은 것은 어느 것인가요?`, explain: `${a} × ${k} ${S.eun(k)} ${a}${S.eul(n)} ${k}번 더한 것과 같아요.` },
        Array(k).fill(a).join(' + '), [`${a} + ${k}`, f(n, `${d} × ${k}`), Array(k + 1).fill(a).join(' + '), `${f(`${n} × ${k}`, `${d} × ${k}`)}`]);
    } },
    { min: 0, w: 1, make: () => Problems.ox('oxfr1', [
      [`${f(2, 7)} × 3 을 계산할 때는 분모와 분자에 모두 3을 곱해요.`, false, `분자에만 곱해요. ${f('2 × 3', 7)} = ${f(6, 7)}`],
      [`${f(3, 5)} × 4 는 ${f(3, 5)}${S.eul(3)} 4번 더한 것과 같아요.`, true, '곱셈은 같은 수를 여러 번 더한 것이에요.'],
      [`(진분수) × (자연수)를 계산할 때 분모는 그대로 두어요.`, true, '분자와 자연수만 곱해요.'],
      [`${f(1, 6)} × 6 은 1이에요.`, true, `${f(6, 6)} = 1이에요.`],
    ]) },
    { min: 1, w: 3, make() {
      const w = R(1, 3), [n, d] = proper(3, 7), k = R(2, 5), N = w * d + n;
      return fr('(대분수)×(자연수)', 'c' + [w, n, d, k], `${m(w, n, d)} × ${k} ${S.eul(k)} 계산해 보세요.`, N * k, d, `대분수를 가분수로 바꾸어 곱해요. ${f(N, d)} × ${k} = ${tail(N * k, d)}`);
    } },
    { min: 1, w: 2, make() {
      const [n, d] = proper(3, 8), k = R(3, 8), [a, q, u] = pick([
        [`한 병에 ${f(n, d)} L씩 들어 있는 주스가 ${k}병 있어요.`, '주스는 모두 몇 L인가요?', 'L'],
        [`리본 한 개를 만드는 데 끈 ${f(n, d)} m가 필요해요.`, `리본 ${k}개를 만들려면 끈은 몇 m 필요한가요?`, 'm'],
        [`우주선이 1초에 ${f(n, d)} km씩 날아가요.`, `${k}초 동안 날아간 거리는 몇 km인가요?`, 'km'],
        [`매일 우유를 ${f(n, d)} L씩 마셔요.`, `${k}일 동안 마신 우유는 모두 몇 L인가요?`, 'L']]);
      return fr('(분수)×(자연수) 문장제', 'w' + u + [n, d, k], `${a} ${q}`, n * k, d, `${f(n, d)} × ${k} = ${tail(n * k, d)} (${u})`, u);
    } },
    { min: 2, w: 2, make() {
      const w = R(1, 3), [n, d] = proper(2, 6), [nm, k] = pick([['정삼각형', 3], ['정사각형', 4], ['정오각형', 5], ['정육각형', 6]]), N = w * d + n;
      return fr('(대분수)×(자연수) 문장제', 'p' + [w, n, d, k], `한 변의 길이가 ${m(w, n, d)} cm인 <b>${nm}</b>의 둘레는 몇 cm인가요?`, N * k, d, `변이 ${k}개이니 ${m(w, n, d)} × ${k} = ${f(N, d)} × ${k} = ${tail(N * k, d)} (cm)`, 'cm');
    } },
  ]);

  // ---------- 2차시: (자연수)×(분수) ----------
  Problems.add('fr2', [
    { min: 0, w: 3, make() {
      const [n, d] = proper(2, 6), q = R(2, 5), k = d * q;
      return { kind: '전체의 분수만큼', key: 'a' + [n, d, k], type: 'num', text: `별 ${k}개의 ${f(n, d)}${S.eun(n)} 몇 개인가요?`, figure: S.starsIn(k, d), answer: q * n, unit: '개', explain: `${k}개를 똑같이 ${d}묶음으로 나누면 한 묶음에 ${q}개예요. ${n}묶음이니 ${k} × ${f(n, d)} = ${q * n} (개)` };
    } },
    { min: 0, w: 3, make() {
      const [n, d] = proper(3, 9), k = R(2, 8);
      return fr('(자연수)×(진분수)', 'b' + [n, d, k], `${k} × ${f(n, d)} ${S.eul(n)} 계산해 보세요.`, n * k, d, `자연수와 분자를 곱해요. ${f(`${k} × ${n}`, d)} = ${tail(n * k, d)}`);
    } },
    { min: 0, w: 2, make() {
      const k = R(4, 12), v = R(0, 2), [n, d] = proper(3, 8);
      const x = v === 0 ? f(n, d) : v === 1 ? m(1, n, d) : f(d, d), ans = ['작아요', '커요', '같아요'][v];
      return Problems.util.mc({ kind: '곱의 크기 비교', key: 'c' + [n, d, k, v], text: `계산하지 않고 비교해 보세요. ${k} × ${x} 의 값은 ${k}보다 큰가요, 작은가요?`,
        explain: `어떤 수에 1보다 작은 수를 곱하면 작아지고, 1보다 큰 수를 곱하면 커지고, 1을 곱하면 그대로예요. ${x}${v === 2 ? S.eun(d) : S.eun(n)} ${['1보다 작아요', '1보다 커요', '1과 같아요'][v]}.` },
        ['작아요', '커요', '같아요'].map(t => ({ label: t === '같아요' ? `${k}${S.gwa(k)} 같아요` : `${k}보다 ${t}`, ok: t === ans })));
    } },
    { min: 1, w: 2, make() {
      const w = R(1, 2), [n, d] = proper(2, 6), k = R(2, 7), N = w * d + n;
      return fr('(자연수)×(대분수)', 'd' + [w, n, d, k], `${k} × ${m(w, n, d)} ${S.eul(n)} 계산해 보세요.`, N * k, d, `대분수를 가분수로 바꾸어 곱해요. ${k} × ${f(N, d)} = ${tail(N * k, d)}`);
    } },
    { min: 1, w: 2, make() {
      const [n, d] = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [5, 6], [1, 6], [7, 10], [5, 12]]);
      return { kind: '시간의 분수만큼', key: 'e' + [n, d], type: 'num', text: `1시간의 ${f(n, d)}${S.eun(n)} 몇 분인가요?`, answer: 60 * n / d, unit: '분', explain: `1시간은 60분이에요. 60 × ${f(n, d)} = ${60 * n / d} (분)` };
    } },
    { min: 1, w: 2, make() {
      const [n, d] = proper(3, 8), q = R(2, 6), k = d * q, [t, u] = pick([[`색 테이프 ${k} m의 ${f(n, d)}${S.eul(n)} 썼어요. <b>쓴</b> 색 테이프는 몇 m인가요?`, 'm'], [`우리 반 학생 ${k}명의 ${f(n, d)}${S.iga(n)} 안경을 썼어요. 안경을 쓴 학생은 몇 명인가요?`, '명'], [`우주 식량 ${k}개의 ${f(n, d)}${S.eul(n)} 먹었어요. <b>먹은</b> 우주 식량은 몇 개인가요?`, '개']]);
      return { kind: '(자연수)×(분수) 문장제', key: 'f' + u + [n, d, k], type: 'num', text: t, answer: q * n, unit: u, explain: `${k} × ${f(n, d)} = ${q * n} (${u})` };
    } },
    { min: 2, w: 2, make() {
      const [n, d] = proper(3, 8), q = R(2, 6), k = d * q;
      return { kind: '남은 양 구하기', key: 'g' + [n, d, k], type: 'num', text: `연료가 ${k} L 있었어요. 그중 ${f(n, d)}${S.eul(n)} 썼다면 <b>남은</b> 연료는 몇 L인가요?`, answer: k - q * n, unit: 'L', explain: `쓴 연료는 ${k} × ${f(n, d)} = ${q * n} (L), 남은 연료는 ${k} − ${q * n} = ${k - q * n} (L)` };
    } },
  ]);

  // ---------- 3차시: (분수)×(분수) ----------
  Problems.add('fr3', [
    { min: 0, w: 2, make() {
      const a = R(2, 6), b = R(2, 6);
      return fr('(단위분수)×(단위분수)', 'a' + [a, b], `${f(1, a)} × ${f(1, b)} 을 계산해 보세요.`, 1, a * b, `분자는 1 그대로, 분모끼리 곱해요. ${f(1, `${a} × ${b}`)} = ${f(1, a * b)}`, '', S.area(1, a, 1, b));
    } },
    { min: 0, w: 4, make() {
      const [a, b] = proper(2, 7), [c, d] = proper(3, 7);
      return fr('(진분수)×(진분수)', 'b' + [a, b, c, d], `${f(a, b)} × ${f(c, d)} ${S.eul(c)} 계산해 보세요.`, a * c, b * d, `분자는 분자끼리, 분모는 분모끼리 곱해요. ${f(`${a} × ${c}`, `${b} × ${d}`)} = ${tail(a * c, b * d)}`, '', b <= 5 && d <= 5 ? S.area(a, b, c, d) : null);
    } },
    { min: 0, w: 2, make() {
      const [a, b] = proper(3, 9), big = R(0, 1), [c, d] = proper(3, 7), x = big ? m(1, c, d) : f(c, d);
      return Problems.util.mc({ kind: '곱의 크기 비교', key: 'c' + [a, b, c, d, big], text: `계산하지 않고 비교해 보세요. ${f(a, b)} × ${x} 의 값은 ${f(a, b)}보다 큰가요, 작은가요?`, explain: `${x}${S.eun(c)} 1보다 ${big ? '크니까 곱하면 커져요' : '작으니까 곱하면 작아져요'}.` },
        [{ label: `${f(a, b)}보다 커요`, ok: !!big }, { label: `${f(a, b)}보다 작아요`, ok: !big }, { label: `${f(a, b)}${S.gwa(a)} 같아요`, ok: false }]);
    } },
    { min: 0, w: 1, make: () => Problems.ox('oxfr3', [
      ['(진분수) × (진분수)는 분자끼리, 분모끼리 곱해요.', true, '분자는 분자끼리, 분모는 분모끼리 곱한 뒤 약분할 수 있으면 약분해요.'],
      ['진분수끼리 곱하면 처음 수보다 항상 커져요.', false, '1보다 작은 수를 곱하면 처음 수보다 작아져요.'],
      ['(대분수) × (대분수)는 자연수끼리, 분수끼리만 곱하면 돼요.', false, '대분수를 가분수로 바꾼 뒤 곱해요.'],
      [`${f(1, 2)}의 ${f(1, 3)}은 ${f(1, 6)}이에요.`, true, `${f(1, 2)} × ${f(1, 3)} = ${f(1, 6)}`],
    ]) },
    { min: 1, w: 3, make() {
      const w = R(1, 2), [a, b] = proper(2, 5), [c, d] = proper(3, 7), v = R(0, 1) && d <= 5 ? 1 : 0, N = w * b + a, M = v * d + c;
      return fr(v ? '(대분수)×(대분수)' : '(대분수)×(진분수)', 'd' + [w, a, b, v, c, d], `${m(w, a, b)} × ${v ? m(v, c, d) : f(c, d)} ${S.eul(c)} 계산해 보세요.`, N * M, b * d, `대분수를 가분수로 바꾸어 곱해요. ${f(N, b)} × ${f(M, d)} = ${tail(N * M, b * d)}`);
    } },
    { min: 1, w: 2, make() {
      const [a, b] = proper(2, 6), [c, d] = proper(3, 7), x = R(0, 2);
      const s = [`학교 텃밭 전체의 ${f(a, b)}에 채소를 심었고, 채소를 심은 곳의 ${f(c, d)}에 상추를 심었어요. 상추를 심은 곳은 텃밭 전체의 얼마인가요?`,
        `우주 정거장 전체의 ${f(a, b)}${S.iga(a)} 연구 구역이고, 연구 구역의 ${f(c, d)}${S.iga(c)} 실험실이에요. 실험실은 정거장 전체의 얼마인가요?`,
        `색종이 한 장의 ${f(a, b)}${S.eul(a)} 잘라 내고, 잘라 낸 조각의 ${f(c, d)}에 색칠했어요. 색칠한 부분은 처음 색종이의 얼마인가요?`][x];
      return fr('(분수)×(분수) 문장제', 'e' + x + [a, b, c, d], s, a * c, b * d, `부분의 부분을 구할 때는 곱해요. ${f(a, b)} × ${f(c, d)} = ${tail(a * c, b * d)}`);
    } },
    { min: 2, w: 1, make() {
      const [a, b] = proper(2, 4), [c, d] = proper(2, 5), [e, g] = proper(2, 5);
      return fr('세 분수의 곱셈', 'f' + [a, b, c, d, e, g], `${f(a, b)} × ${f(c, d)} × ${f(e, g)} ${S.eul(e)} 계산해 보세요.`, a * c * e, b * d * g, `분자끼리, 분모끼리 한꺼번에 곱해요. ${f(`${a} × ${c} × ${e}`, `${b} × ${d} × ${g}`)} = ${tail(a * c * e, b * d * g)}`);
    } },
    { min: 2, w: 2, make() {
      const w = R(1, 3), [a, b] = proper(2, 5), v = R(1, 2), [c, d] = proper(2, 5), N = w * b + a, M = v * d + c;
      return fr('(대분수)×(대분수) 문장제', 'g' + [w, a, b, v, c, d], `가로가 ${m(w, a, b)} m, 세로가 ${m(v, c, d)} m인 직사각형 모양 돗자리의 <b>넓이</b>는 몇 m²인가요?`, N * M, b * d, `${f(N, b)} × ${f(M, d)} = ${tail(N * M, b * d)} (m²)`, 'm²');
    } },
  ]);
})();
