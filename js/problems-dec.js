// ===== 소수의 곱셈 (5-2) · [6수01-13] =====
// 소수는 오차가 없도록 (정수, 소수 자릿수)로 계산해요. 예: 0.35 = (35, 2)
(() => {
  const { R, pick } = Problems.util, S = Shape;
  function dec(n, k) {
    let s = String(n).padStart(k + 1, '0');
    if (k > 0) s = (s.slice(0, -k) + '.' + s.slice(-k)).replace(/0+$/, '').replace(/\.$/, '');
    return s;
  }
  const no0 = (a, b) => { let n; do n = R(a, b); while (n % 10 === 0); return n; };
  const ans = (kind, key, text, n, k, explain, unit, extra) => ({ kind, key, type: 'num', dec: true, text, answer: Number(dec(n, k)), unit: unit || '', explain, ...(extra || {}) });
  const nat = (kind, key, text, answer, unit, explain) => ({ kind, key, type: 'num', text, answer, unit, explain });
  // 자연수의 곱으로 바꾸어 계산하는 설명
  const how = (a, ka, b, kb) => {
    const raw = a * b, k = ka + kb;
    return `${a} × ${b} = ${raw}이고 소수점 아래 자리가 모두 ${k}개이니 ${dec(a, ka)} × ${dec(b, kb)} = ${dec(raw, k)}`;
  };
  const calc = (a, b) => `${a} × ${b} ${S.eul(b)} 계산해 보세요.`;

  // ---------- 1차시: (소수)×(자연수) ----------
  Problems.add('dc1', [
    { min: 0, w: 4, make() {
      const a = R(2, 9), b = R(2, 9);
      return ans('(1보다 작은 소수)×(자연수)', 'a' + [a, b], calc(dec(a, 1), b), a * b, 1, `0.1이 ${a} × ${b} = ${a * b}(개)이니 ${dec(a * b, 1)}${S.hasFinal(dec(a * b, 1)) ? '이에요' : '예요'}.`);
    } },
    { min: 0, w: 3, make() {
      const a = no0(11, 39), b = R(2, 7);
      return ans('(1보다 큰 소수)×(자연수)', 'b' + [a, b], calc(dec(a, 1), b), a * b, 1, how(a, 1, b, 0));
    } },
    { min: 0, w: 2, make() {
      const a = R(2, 9), b = R(2, 9);
      return nat('0.1의 개수로 생각하기', 'c' + [a, b], `${dec(a, 1)} × ${b} ${S.eun(b)} 0.1이 모두 몇 개인 수인가요?`, a * b, '개', `${dec(a, 1)}${S.eun(a)} 0.1이 ${a}개예요. ${a} × ${b} = ${a * b} (개)`);
    } },
    { min: 0, w: 1, make() {
      const a = R(2, 9), b = R(3, 4), x = dec(a, 1);
      return Problems.choice({ kind: '(소수)×(자연수)의 뜻', key: 'd' + [a, b], text: `${x} × ${b} ${S.gwa(b)} 크기가 같은 것은 어느 것인가요?`, explain: `${x} × ${b} ${S.eun(b)} ${x}${S.eul(a)} ${b}번 더한 것과 같아요.` }, Array(b).fill(x).join(' + '), [`${x} + ${b}`, Array(b + 1).fill(x).join(' + '), `${a} × ${b}`]);
    } },
    { min: 1, w: 3, make() {
      const a = no0(12, 89), b = R(2, 6);
      return ans('(소수 두 자리 수)×(자연수)', 'e' + [a, b], calc(dec(a, 2), b), a * b, 2, how(a, 2, b, 0));
    } },
    { min: 1, w: 2, make() {
      const base = R(3, 8), lo = R(0, 1), a = base * 10 + (lo ? -R(1, 2) : R(1, 2)), b = R(3, 7), x = dec(a, 2);
      return Problems.choice({ kind: '곱을 어림하기', key: 'f' + [a, b], text: `${x} × ${b} ${S.eul(b)} 어림했어요. 알맞은 것은 어느 것인가요?`, explain: `${x}${S.eun(a)} 0.${base}보다 조금 ${lo ? '작으니' : '크니'} 곱도 0.${base} × ${b} = ${dec(base * b, 1)}보다 조금 ${lo ? '작아요' : '커요'}.` },
        `${dec(base * b, 1)}보다 조금 ${lo ? '작아요' : '커요'}`, [`${dec(base * b, 1)}보다 조금 ${lo ? '커요' : '작아요'}`, `${base * b}보다 조금 ${lo ? '작아요' : '커요'}`]);
    } },
    { min: 1, w: 2, make() {
      const a = no0(11, 28), b = R(3, 8), x = dec(a, 1), [t, u] = pick([[`한 병에 ${x} L씩 들어 있는 물이 ${b}병 있어요. 물은 모두 몇 L인가요?`, 'L'], [`매일 ${x} km씩 달리기를 해요. ${b}일 동안 달린 거리는 모두 몇 km인가요?`, 'km'], [`무게가 ${x} kg인 운석이 ${b}개 있어요. 모두 몇 kg인가요?`, 'kg']]);
      return ans('(소수)×(자연수) 문장제', 'g' + u + [a, b], t, a * b, 1, how(a, 1, b, 0) + ` (${u})`, u);
    } },
    { min: 2, w: 2, make() {
      const a = no0(105, 289), b = R(3, 6), [nm] = [{ 3: '정삼각형', 4: '정사각형', 5: '정오각형', 6: '정육각형' }[b]];
      return ans('(소수)×(자연수) 문장제', 'h' + [a, b], `한 변의 길이가 ${dec(a, 2)} m인 <b>${nm}</b>의 둘레는 몇 m인가요?`, a * b, 2, how(a, 2, b, 0) + ' (m)', 'm');
    } },
  ]);

  // ---------- 2차시: (자연수)×(소수) ----------
  Problems.add('dc2', [
    { min: 0, w: 4, make() {
      const a = R(2, 12), b = R(2, 9);
      return ans('(자연수)×(1보다 작은 소수)', 'a' + [a, b], calc(a, dec(b, 1)), a * b, 1, how(a, 0, b, 1));
    } },
    { min: 0, w: 2, make() {
      const a = R(2, 9), b = no0(11, 29);
      return ans('(자연수)×(1보다 큰 소수)', 'b' + [a, b], calc(a, dec(b, 1)), a * b, 1, how(a, 0, b, 1));
    } },
    { min: 0, w: 2, make() {
      const a = R(4, 25), big = R(0, 1), b = big ? no0(11, 19) : R(2, 9);
      return Problems.util.mc({ kind: '곱의 크기 비교', key: 'c' + [a, b], text: `계산하지 않고 비교해 보세요. ${a} × ${dec(b, 1)} 의 값은 ${a}보다 큰가요, 작은가요?`, explain: `${dec(b, 1)}${S.eun(b)} 1보다 ${big ? '크니까 곱하면 커져요' : '작으니까 곱하면 작아져요'}.` },
        [{ label: `${a}보다 커요`, ok: !!big }, { label: `${a}보다 작아요`, ok: !big }, { label: `${a}${S.gwa(a)} 같아요`, ok: false }]);
    } },
    { min: 0, w: 1, make: () => Problems.ox('oxdc2', [
      ['8 × 0.9는 8보다 작아요.', true, '1보다 작은 수를 곱하면 처음 수보다 작아져요.'],
      ['5 × 1.2는 5보다 작아요.', false, '1보다 큰 수를 곱하면 처음 수보다 커져요. 5 × 1.2 = 6'],
      ['7 × 0.3과 0.3 × 7은 값이 같아요.', true, '곱하는 두 수의 순서를 바꾸어도 곱은 같아요.'],
      ['4 × 0.5는 2예요.', true, '4의 0.5배는 4의 반이라서 2예요.'],
    ]) },
    { min: 1, w: 3, make() {
      const a = R(3, 9), b = no0(12, 89);
      return ans('(자연수)×(소수 두 자리 수)', 'e' + [a, b], calc(a, dec(b, 2)), a * b, 2, how(a, 0, b, 2));
    } },
    { min: 1, w: 2, make() {
      const a = R(30, 48);
      return ans('(자연수)×(소수) 문장제', 'moon' + a, `달에서 잰 몸무게는 지구에서 잰 몸무게의 약 0.17배예요. 지구에서 ${a} kg인 우주 비행사가 달에서 몸무게를 재면 약 몇 kg인가요?`, a * 17, 2, how(a, 0, 17, 2) + ' (kg)', 'kg');
    } },
    { min: 1, w: 2, make() {
      const a = R(12, 40), b = pick([4, 6, 7, 8, 12, 14, 15]), x = dec(b, 1), v = R(0, 1);
      return ans('(자연수)×(소수) 문장제', 'g' + [v, a, b], v ? `파란 리본은 ${a} cm이고, 빨간 리본은 파란 리본의 ${x}배예요. 빨간 리본은 몇 cm인가요?` : `1분에 물이 ${a} L씩 나오는 수도가 있어요. ${x}분 동안 나온 물은 몇 L인가요?`, a * b, 1, how(a, 0, b, 1) + (v ? ' (cm)' : ' (L)'), v ? 'cm' : 'L');
    } },
    { min: 2, w: 2, make() {
      const a = R(10, 30) * 2, b = R(2, 8);
      return ans('남은 양 구하기', 'h' + [a, b], `연료가 ${a} L 있었어요. 그중 전체의 ${dec(b, 1)}만큼 썼다면 <b>남은</b> 연료는 몇 L인가요?`, a * (10 - b), 1, `쓴 연료는 ${a} × ${dec(b, 1)} = ${dec(a * b, 1)} (L), 남은 연료는 ${a} − ${dec(a * b, 1)} = ${dec(a * (10 - b), 1)} (L)`, 'L');
    } },
  ]);

  // ---------- 3차시: (소수)×(소수) ----------
  Problems.add('dc3', [
    { min: 0, w: 4, make() {
      const a = R(2, 9), b = R(2, 9);
      return ans('(1보다 작은 소수)끼리의 곱', 'a' + [a, b], calc(dec(a, 1), dec(b, 1)), a * b, 2, how(a, 1, b, 1));
    } },
    { min: 0, w: 2, make() {
      const a = no0(11, 25), b = R(2, 9);
      return ans('(소수 한 자리 수)끼리의 곱', 'b' + [a, b], calc(dec(a, 1), dec(b, 1)), a * b, 2, how(a, 1, b, 1));
    } },
    { min: 0, w: 2, make() {
      const a = no0(12, 48), b = R(2, 9), raw = a * b;
      return Problems.choice({ kind: '알맞은 소수점 위치', key: 'c' + [a, b], text: `${a} × ${b} = ${raw}${raw % 10 === 0 || S.hasFinal(raw) ? '이에요' : '예요'}. 그러면 ${dec(a, 1)} × ${dec(b, 1)} ${S.eun(b)} 얼마인가요?`, explain: how(a, 1, b, 1) }, dec(raw, 2), [dec(raw, 1), String(raw), dec(raw, 3)]);
    } },
    { min: 1, w: 3, make() {
      const a = no0(11, 32), b = no0(11, 24);
      return ans('(1보다 큰 소수)끼리의 곱', 'd' + [a, b], calc(dec(a, 1), dec(b, 1)), a * b, 2, how(a, 1, b, 1));
    } },
    { min: 1, w: 2, make() {
      const a = no0(11, 45), b = R(2, 9);
      return ans('(소수 두 자리 수)×(소수 한 자리 수)', 'e' + [a, b], calc(dec(a, 2), dec(b, 1)), a * b, 3, how(a, 2, b, 1));
    } },
    { min: 1, w: 2, make() {
      const a = no0(41, 99), b = no0(11, 19), big = R(0, 1), c = big ? b : R(3, 9), x = dec(a, 1);
      return Problems.util.mc({ kind: '곱의 크기 비교', key: 'f' + [a, c], text: `계산하지 않고 비교해 보세요. ${x} × ${dec(c, 1)} 의 값은 ${x}보다 큰가요, 작은가요?`, explain: `${dec(c, 1)}${S.eun(c)} 1보다 ${big ? '크니까 곱하면 커져요' : '작으니까 곱하면 작아져요'}.` },
        [{ label: `${x}보다 커요`, ok: !!big }, { label: `${x}보다 작아요`, ok: !big }, { label: `${x}${S.gwa(x)} 같아요`, ok: false }]);
    } },
    { min: 1, w: 2, make() {
      const a = no0(12, 32), b = no0(6, 18);
      return ans('(소수)×(소수) 문장제', 'g' + [a, b], `가로가 ${dec(a, 1)} m, 세로가 ${dec(b, 1)} m인 직사각형 모양 태양 전지판의 <b>넓이</b>는 몇 m²인가요?`, a * b, 2, how(a, 1, b, 1) + ' (m²)', 'm²');
    } },
    { min: 2, w: 2, make() {
      const a = no0(12, 48), b = no0(12, 28);
      return ans('(소수)×(소수) 문장제', 'h' + [a, b], `식물의 키가 지난달에 ${dec(a, 1)} cm였어요. 이번 달에는 지난달의 ${dec(b, 1)}배가 되었어요. 이번 달 식물의 키는 몇 cm인가요?`, a * b, 2, how(a, 1, b, 1) + ' (cm)', 'cm');
    } },
  ]);

  // ---------- 4차시: 곱의 소수점 위치 ----------
  const rel = () => { for (;;) { const a = no0(12, 49), b = no0(12, 39); if (a * b % 10) return [a, b, a * b]; } };
  Problems.add('dc4', [
    { min: 0, w: 3, make() {
      const a = no0(102, 986), k = R(2, 3), p = R(1, 3), t = 10 ** p;
      return ans('10, 100, 1000 곱하기', 'a' + [a, k, p], `${dec(a, k)} × ${t} ${S.eun(t)} 얼마인가요?`, a * t, k, `곱하는 수의 0이 ${p}개이니 소수점을 오른쪽으로 ${p}칸 옮겨요. ${dec(a * t, k)}`);
    } },
    { min: 0, w: 3, make() {
      const a = no0(12, 986), p = R(1, 3), y = dec(1, p);
      return ans('0.1, 0.01, 0.001 곱하기', 'b' + [a, p], `${a} × ${y} ${S.eun(1)} 얼마인가요?`, a, p, `곱하는 소수의 소수점 아래 자리가 ${p}개이니 소수점을 왼쪽으로 ${p}칸 옮겨요. ${dec(a, p)}`);
    } },
    { min: 0, w: 3, make() {
      const [a, b, v] = rel(), [i, j] = pick([[1, 0], [0, 1], [1, 1]]);
      return ans('자연수의 곱으로 소수의 곱 구하기', 'c' + [a, b, i, j], `${a} × ${b} = ${v} 일 때, ${dec(a, i)} × ${dec(b, j)} ${S.eun(b)} 얼마인가요?`, v, i + j, `소수점 아래 자리가 모두 ${i + j}개이니 ${v}에서 소수점을 왼쪽으로 ${i + j}칸 옮겨 ${dec(v, i + j)}`);
    } },
    { min: 0, w: 1, make: () => Problems.ox('oxdc4', [
      ['어떤 소수에 10을 곱하면 소수점이 오른쪽으로 한 칸 옮겨져요.', true, '10배가 되면 각 자리의 값이 10배가 돼요.'],
      ['어떤 수에 0.1을 곱하면 처음 수보다 커져요.', false, '0.1을 곱하면 소수점이 왼쪽으로 한 칸 옮겨져 작아져요.'],
      ['(소수 한 자리 수) × (소수 한 자리 수)는 소수점 아래 자릿수를 더해 소수점을 찍어요.', true, '1 + 1 = 2라서 소수 두 자리 수로 생각하고, 끝자리 0은 줄여 쓸 수 있어요.'],
      ['3.4 × 100 = 34예요.', false, '소수점이 오른쪽으로 두 칸 옮겨져서 340이에요.'],
      ['0.2 × 0.4 = 0.8이에요.', false, '소수점 아래 자리가 모두 2개라서 0.08이에요.'],
    ]) },
    { min: 1, w: 3, make() {
      const [a, b, v] = rel(), [i, j] = pick([[2, 1], [1, 2], [2, 0], [0, 2]]);
      return ans('자연수의 곱으로 소수의 곱 구하기', 'c' + [a, b, i, j], `${a} × ${b} = ${v} 일 때, ${dec(a, i)} × ${dec(b, j)} ${S.eun(b)} 얼마인가요?`, v, i + j, `소수점 아래 자리가 모두 ${i + j}개이니 ${v}에서 소수점을 왼쪽으로 ${i + j}칸 옮겨 ${dec(v, i + j)}`);
    } },
    { min: 1, w: 2, make() {
      const [a, b, v] = rel(), e = (i, j) => `${dec(a, i)} × ${dec(b, j)}`;
      return Problems.choice({ kind: '계산 결과가 다른 것 찾기', key: 'd' + [a, b], text: '계산 결과가 <b>다른</b> 하나는 어느 것인가요?', explain: `소수점 아래 자리가 모두 2개인 곱은 ${dec(v, 2)}로 같아요. ${e(1, 0)} = ${dec(v, 1)}만 달라요.`.replace(`${dec(v, 2)}로`, dec(v, 2) + ('036'.includes(String(v).slice(-1)) ? '으로' : '로')) }, e(1, 0), [e(1, 1), e(2, 0), e(0, 2)]);
    } },
    { min: 2, w: 3, make() {
      const [a, b, v] = rel(), i = R(1, 2), j = R(0, 1);
      return ans('□ 안의 수 구하기', 'e' + [a, b, i, j], `${a} × ${b} = ${v} 일 때, □ 안에 알맞은 수는 얼마인가요?<br>${dec(a, i)} × □ = ${dec(v, i + j)}`, b, j, `${dec(v, i + j)}${S.eun(v)} 소수점 아래 자리가 ${i + j}개, ${dec(a, i)}${S.eun(a)} ${i}개이니 □는 소수점 아래 자리가 ${j}개인 ${dec(b, j)}예요.`.replace(`${dec(b, j)}예요`, dec(b, j) + (S.hasFinal(b) ? '이에요' : '예요')));
    } },
  ]);
  Problems._dec = dec;
})();
