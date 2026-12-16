// 서버 대신 쓰는 가짜 데이터와 도우미 (USE_MOCK이 true일 때만 사용)
// 메모리에만 저장되므로 새로고침하면 처음 상태로 돌아간다.
// ※ 결과 데이터의 항목 이름(plantType, disease ...)은 임시입니다. API 명세에 맞춰 바꿔 주세요.

/** false로 바꾸면 보관함이 비어 있는 상태(EMPTY 화면)로 시작한다. */
export const SEED_PLANTS = true;

/** 화면 확인용 스위치: 주소 뒤에 ?mock=... 을 붙이면 mock이 다르게 동작한다. (실제 서버에서는 쓰지 않음)
 *   ?mock=slow          보관함 목록이 4초 뒤에 나온다 (조회 중 화면 확인)
 *   ?mock=fail-list     보관함 목록 조회가 실패한다 (조회 실패 화면 확인)
 *   ?mock=fail-history  식물을 선택했을 때 지난 기록 조회가 실패한다
 *   ?mock=empty         보관한 식물이 없는 것처럼 보인다 (빈 보관함 화면 확인) */
export function mockMode() {
  if (typeof window === 'undefined') return '';
  return new URLSearchParams(window.location.search).get('mock') ?? '';
}

/** 지정한 시간(ms) 기다린다. signal이 취소되면 AbortError로 중단한다. */
export function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(new DOMException('Aborted', 'AbortError'));
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(new DOMException('Aborted', 'AbortError'));
      },
      { once: true }
    );
  });
}

let idCounter = 100;
export function newId(prefix) {
  idCounter += 1;
  return `${prefix}-${idCounter}`;
}

/** 오늘 날짜를 "yyyymmdd" 문자열로 */
export function today() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}`;
}

/** 비밀번호 같은 값은 빼고 화면에 줘도 되는 회원 정보만 */
export function toMember(user) {
  return { id: user.id, nickname: user.nickname, name: user.name, email: user.email };
}

// ---- 샘플 진단 결과 (분석할 때마다 번갈아 사용) ----
export const SAMPLE_RESULTS = [
  {
    plantType: '감자',
    disease: '역병 추정',
    confidence: 0.82,
    symptoms: '잎에 불규칙한 갈색 반점이 보이고 일부 가장자리가 갈색으로 변해 있습니다.',
    causes: '역병균 감염 가능성이 있습니다. 서늘하고 습한 환경에서 확산하기 쉽습니다.',
    score: 64,
    guide: [
      '주변 식물의 잎과 줄기에도 비슷한 반점이 있는지 확인하세요.',
      '잎이 오래 젖어 있지 않도록 물주기와 통풍을 조절하세요.',
      '반점이 빠르게 번지면 사진과 재배 정보를 준비해 농업기술센터에 확인을 요청하세요.',
    ],
    sources: [{ title: 'University of Minnesota Extension', url: 'https://extension.umn.edu' }],
  },
  {
    plantType: '감자',
    disease: '특이 질병 없음',
    confidence: 0.9,
    symptoms: '눈에 띄는 병 증상이 관찰되지 않습니다.',
    causes: '해당 없음',
    score: 88,
    guide: ['지금처럼 햇빛과 물 주기를 유지하세요.', '일주일에 한 번 잎 앞뒤를 확인하세요.'],
    sources: [{ title: 'University of Minnesota Extension', url: 'https://extension.umn.edu' }],
  },
];

// ---- 가짜 데이터베이스 ----
function makePlant(id, name, recs, shared = false) {
  const records = recs
    .map((r, i) => {
      const result = {
        ...SAMPLE_RESULTS[r.sample],
        id: `${id}-rec-${i + 1}`,
        createdAt: r.date,
        score: r.score,
      };
      return { id: result.id, date: r.date, disease: result.disease, score: r.score, result };
    })
    .sort((a, b) => b.date.localeCompare(a.date)); // 최근 기록이 맨 위
  const latest = records[0];
  return { id, name, lastDiagnosedAt: latest.date, score: latest.score, shared, records };
}

function seedPlants() {
  if (!SEED_PLANTS) return [];
  return [
    makePlant(
      'plant-1',
      '창가 감자',
      [
        { date: '20261006', sample: 0, score: 64 },
        { date: '20260720', sample: 0, score: 59 },
        { date: '20260411', sample: 0, score: 48 },
        { date: '20250903', sample: 0, score: 42 }, // 1년이 지난 기록: 목록에는 나오지만 그래프에는 안 나온다
      ],
      true
    ),
    makePlant('plant-2', '베란다 감자', [{ date: '20261003', sample: 1, score: 82 }]),
  ];
}

export const db = {
  // 로그인 테스트용 기본 계정: 아이디 plant01 / 비밀번호 password1234567
  users: [
    {
      id: 'plant01',
      password: 'password1234567',
      nickname: '초록손',
      name: '홍길동',
      phone: '01012345678',
      email: 'plant01@test.com',
    },
  ],
  plants: seedPlants(),
  diagnoses: {}, // 분석이 끝난 진단 결과 (diagnosisId → 결과)
};
