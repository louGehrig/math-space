// ===== 설정 =====
// 기록은 선생님의 Supabase(도라지와 같은 프로젝트)에 저장해요.
// SUPABASE_URL 이나 SUPABASE_KEY 를 비워 두면 "테스트 모드"(이 기기 안에만 저장, 교사 비밀번호 snow1234)로 동작합니다.
// 공개(publishable) 키라 페이지에 넣어도 됩니다. service_role / secret 키는 절대 넣지 마세요.
window.APP_CONFIG = {
  SUPABASE_URL: 'https://xuofyqyhuharnbllpsea.supabase.co',
  SUPABASE_KEY: 'sb_publishable_5c-8m8RgISMZtD4Mmi5DqA_76syC0pJ',
  QUIZ_INTERVAL: 25,   // 몇 초마다 문제가 나올지
  START_LIVES: 3,
  MAX_LIVES: 5,
  TWIN_STREAK: 2,      // 문제를 몇 번 연속 맞히면 쌍둥이 비행기가 올지
};

// 차시 목록 (id는 supabase-setup.sql 의 차시 목록과 같아야 합니다)
window.LESSONS = [
  { id: '1', no: '1차시', title: '직육면체와 정육면체', sub: '면 · 모서리 · 꼭짓점', icon: '🧊', ready: true },
  { id: '2', no: '2차시', title: '직육면체의 겨냥도', sub: '보이는 선 · 보이지 않는 선', icon: '✏️', ready: true },
  { id: '3', no: '3차시', title: '직육면체의 성질', sub: '평행한 면 · 수직인 면', icon: '📐', ready: true },
  { id: '4', no: '4차시', title: '정육면체의 전개도', sub: '펼치고 접기', icon: '🎁', ready: true },
  { id: '5', no: '5차시', title: '직육면체의 전개도', sub: '맞닿는 모서리', icon: '📦', ready: true },
  { id: 'final', no: '단원 평가', title: '외계인 대장전', sub: '열린 차시 문제 모두 · 대왕 외계인 자주 등장', icon: '👑', ready: true },
];
