// ===== 설정 =====
// 기록은 선생님의 Supabase(도라지와 같은 프로젝트)에 저장해요.
// SUPABASE_URL 이나 SUPABASE_KEY 를 비워 두면 "테스트 모드"(이 기기 안에만 저장, 교사 비밀번호 snow1234)로 동작합니다.
// 공개(publishable) 키라 페이지에 넣어도 됩니다. service_role / secret 키는 절대 넣지 마세요.
window.APP_CONFIG = {
  SUPABASE_URL: 'https://xuofyqyhuharnbllpsea.supabase.co',
  SUPABASE_KEY: 'sb_publishable_5c-8m8RgISMZtD4Mmi5DqA_76syC0pJ',
  QUIZ_INTERVAL: 25,   // 몇 초마다 문제가 나올지 (10~60 사이로)
  QUIZ_MIN_GAP: 10,    // 앞 문제를 푼 뒤 적어도 이만큼(초)은 지나야 문제 캡슐이 나와요
  START_LIVES: 3,
  MAX_LIVES: 5,
  QUIZ_TRIES: 3,       // 한 문제를 몇 번 안에 풀어야 하는지
  // 차시 클리어: 문제를 모두 맞힌 뒤, 공격받지 않고 버티기
  CLEAR_QUIZ: 5,       // 차시마다 맞혀야 하는 문제 수
  CLEAR_SECONDS: 120,  // 문제를 다 맞힌 뒤 공격받지 않고 버틸 시간(초)
  CLEAR_HIT_RESETS_QUIZ: false,  // 버티다 공격받으면: false = 시간만 다시, true = 문제까지 처음부터
  IN_ORDER: true,      // 앞 차시를 모두 클리어해야 다음 차시·단원이 열려요 (선생님이 닫은 차시는 계속 닫혀 있어요)
  // 합체 아이템: need 단원을 모두 클리어하면 in 단원에서만 나와요 (tier 2: 양옆 두 대, 3: 삼각형 편대 + 운석 파괴)
  FUSIONS: [
    { tier: 2, icon: '🌟', name: '슈퍼 합체', ship: '황금 편대', power: '공격력 3배!', need: ['area', 'frac', 'dec'], in: 'box' },
    { tier: 3, icon: '💫', name: '쌍쌍둥이', ship: '쌍쌍둥이 비행기', power: '공격력 4배에 운석까지 파괴!', need: ['area', 'frac', 'dec', 'box'], in: 'avg' },
  ],
  // 엔딩: 다른 차시를 모두 클리어한 뒤 이 차시의 문제를 다 맞히고 끝까지 버티면 축하 화면이 나와요
  ENDING_IN: 'avF',
  ENDING_SECONDS: 150,
  // 엔딩 축하 문구 (선생님이 정한 글)
  ENDING_TEXT: {
    title: 'Congratulations!',
    sub: '2027 HAPPY NEW YEAR',
    wish: '항상 행복하시길.............',
    // 보내는 사람: fromUntil(한국 시간)까지만 보여요. 공개 코드에서 그대로 검색되지 않게 변환해 두었어요
    fromUntil: '2027-01-05T00:00:00+09:00',
    from: ["7J247LKc67aA6rOh7LSI65Ox7ZWZ6rWQIDIwMjbrhYQgNe2VmeuFhCDtlonrs7XtlZwgM+uwmA==", "7KCE7Jqp7Zi4IOyEoOyDneuLmOydtC4uLl5eKg=="],
  },
  ENDING_HIT_RESETS: false,  // 공격받으면: false = 하트만 줄고 시간은 이어짐, true = 시간을 처음부터
  TWIN_STREAK: 2,      // 문제를 몇 번 연속 맞히면 합체 비행기가 올지
};

// 단원 목록 (2022 개정 교육과정 5학년, 배우는 순서)
window.UNITS = [
  { id: 'area', title: '다각형의 둘레와 넓이', short: '둘레와 넓이', term: '5-1', icon: '📏' },
  { id: 'frac', title: '분수의 곱셈', short: '분수의 곱셈', term: '5-2', icon: '🍕' },
  { id: 'dec', title: '소수의 곱셈', short: '소수의 곱셈', term: '5-2', icon: '🔢' },
  { id: 'box', title: '직육면체와 정육면체', short: '직육면체', term: '5-2', icon: '🧊' },
  { id: 'avg', title: '평균과 가능성', short: '평균과 가능성', term: '5-2', icon: '🎯' },
];

// 차시 목록 (id는 기록 서버에 저장되는 이름이라 바꾸면 안 돼요. final: 단원 평가)
window.LESSONS = [
  // 다각형의 둘레와 넓이 [6수03-11] [6수03-12] [6수03-13] [6수03-14]
  { unit: 'area', id: 'ar1', no: '1차시', title: '다각형의 둘레', sub: '정다각형 · 직사각형 · 평행사변형 · 마름모', icon: '📏', ready: true },
  { unit: 'area', id: 'ar2', no: '2차시', title: '직사각형의 넓이', sub: '1 cm² · 1 m² · 1 km²', icon: '🟦', ready: true },
  { unit: 'area', id: 'ar3', no: '3차시', title: '평행사변형과 삼각형', sub: '밑변과 높이로 넓이 구하기', icon: '🔺', ready: true },
  { unit: 'area', id: 'ar4', no: '4차시', title: '마름모와 사다리꼴', sub: '대각선 · 윗변과 아랫변', icon: '🔶', ready: true },
  { unit: 'area', id: 'arF', no: '단원 평가', title: '도형 요새 대장전', sub: '열린 차시 문제 모두 · 대왕 자주 등장', icon: '👑', ready: true, final: true },
  // 분수의 곱셈 [6수01-09]
  { unit: 'frac', id: 'fr1', no: '1차시', title: '(분수) × (자연수)', sub: '여러 번 더하기 · 대분수', icon: '🍕', ready: true },
  { unit: 'frac', id: 'fr2', no: '2차시', title: '(자연수) × (분수)', sub: '전체의 몇 분의 몇', icon: '🍰', ready: true },
  { unit: 'frac', id: 'fr3', no: '3차시', title: '(분수) × (분수)', sub: '진분수 · 대분수의 곱셈', icon: '🧩', ready: true },
  { unit: 'frac', id: 'frF', no: '단원 평가', title: '조각 행성 대장전', sub: '열린 차시 문제 모두 · 대왕 자주 등장', icon: '👑', ready: true, final: true },
  // 소수의 곱셈 [6수01-13]
  { unit: 'dec', id: 'dc1', no: '1차시', title: '(소수) × (자연수)', sub: '0.1이 몇 개 · 어림하기', icon: '🥤', ready: true },
  { unit: 'dec', id: 'dc2', no: '2차시', title: '(자연수) × (소수)', sub: '몇 배 · 크기 비교', icon: '⚖️', ready: true },
  { unit: 'dec', id: 'dc3', no: '3차시', title: '(소수) × (소수)', sub: '자연수 곱셈으로 계산하기', icon: '🔬', ready: true },
  { unit: 'dec', id: 'dc4', no: '4차시', title: '곱의 소수점 위치', sub: '10배 · 0.1배 규칙 찾기', icon: '📍', ready: true },
  { unit: 'dec', id: 'dcF', no: '단원 평가', title: '소수점 성운 대장전', sub: '열린 차시 문제 모두 · 대왕 자주 등장', icon: '👑', ready: true, final: true },
  // 직육면체와 정육면체
  { unit: 'box', id: '1', no: '1차시', title: '직육면체와 정육면체', sub: '면 · 모서리 · 꼭짓점', icon: '🧊', ready: true },
  { unit: 'box', id: '2', no: '2차시', title: '직육면체의 겨냥도', sub: '보이는 선 · 보이지 않는 선', icon: '✏️', ready: true },
  { unit: 'box', id: '3', no: '3차시', title: '직육면체의 성질', sub: '평행한 면 · 수직인 면', icon: '📐', ready: true },
  { unit: 'box', id: '4', no: '4차시', title: '정육면체의 전개도', sub: '펼치고 접기', icon: '🎁', ready: true },
  { unit: 'box', id: '5', no: '5차시', title: '직육면체의 전개도', sub: '맞닿는 모서리', icon: '📦', ready: true },
  { unit: 'box', id: 'final', no: '단원 평가', title: '외계인 대장전', sub: '열린 차시 문제 모두 · 대왕 외계인 자주 등장', icon: '👑', ready: true, final: true },
  // 평균과 가능성 [6수04-01] [6수04-04] [6수04-05] [6수04-06]
  { unit: 'avg', id: 'av1', no: '1차시', title: '평균 구하기', sub: '평균의 뜻 · 표 보고 구하기', icon: '⚖️', ready: true },
  { unit: 'avg', id: 'av2', no: '2차시', title: '평균 이용하기', sub: '비교하기 · 모르는 자료 값', icon: '📋', ready: true },
  { unit: 'avg', id: 'av3', no: '3차시', title: '가능성을 말로', sub: '불가능하다 ~ 확실하다', icon: '💬', ready: true },
  { unit: 'avg', id: 'av4', no: '4차시', title: '가능성을 수로', sub: '0 · ½ · 1', icon: '🎲', ready: true },
  { unit: 'avg', id: 'avF', no: '단원 평가', title: '행운의 별 대장전', sub: '열린 차시 문제 모두 · 대왕 자주 등장', icon: '👑', ready: true, final: true },
];
