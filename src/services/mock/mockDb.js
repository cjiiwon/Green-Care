// 서버 대신 쓰는 가짜 데이터와 도우미 (USE_MOCK이 true일 때만 사용)
// 메모리에만 저장되므로 새로고침하면 처음 상태로 돌아간다.
// ※ 결과 데이터의 항목 이름(plantType, disease ...)은 임시입니다. API 명세에 맞춰 바꿔 주세요.

/** false로 바꾸면 보관함이 비어 있는 상태(EMPTY 화면)로 시작한다. */
export const SEED_PLANTS = true;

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
    disease: '잎마름병(역병) 의심',
    confidence: 0.82,
    symptoms: ['잎 가장자리의 갈색 반점', '잎 뒷면의 흰 곰팡이 흔적'],
    causes: ['높은 습도', '통풍 부족'],
    score: 64,
    guide: [
      { step: 1, title: '감염된 잎 제거', description: '증상이 있는 잎은 잘라 내어 멀리 버려 주세요.' },
      { step: 2, title: '통풍 확보', description: '화분 간격을 넓히고 하루 한 번 환기해 주세요.' },
      { step: 3, title: '물 주기 조절', description: '흙 겉면이 마른 뒤에 물을 주고 잎에는 물이 닿지 않게 해 주세요.' },
    ],
    sources: [{ title: '농촌진흥청', url: 'https://www.rda.go.kr' }],
  },
  {
    plantType: '감자',
    disease: '특이 질병 없음',
    confidence: 0.9,
    symptoms: ['눈에 띄는 병 증상이 관찰되지 않음'],
    causes: ['해당 없음'],
    score: 88,
    guide: [
      { step: 1, title: '현재 관리 유지', description: '지금처럼 햇빛과 물 주기를 유지해 주세요.' },
      { step: 2, title: '주기적 관찰', description: '일주일에 한 번 잎 앞뒤를 확인해 주세요.' },
    ],
    sources: [{ title: '농촌진흥청', url: 'https://www.rda.go.kr' }],
  },
];

// ---- 가짜 데이터베이스 ----
function makePlant(id, name, recs) {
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
  return { id, name, lastDiagnosedAt: latest.date, score: latest.score, shared: false, records };
}

function seedPlants() {
  if (!SEED_PLANTS) return [];
  return [
    makePlant('plant-1', '창가 감자', [
      { date: '20260915', sample: 0, score: 70 },
      { date: '20261006', sample: 1, score: 82 },
    ]),
    makePlant('plant-2', '베란다 감자', [{ date: '20261001', sample: 1, score: 81 }]),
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

