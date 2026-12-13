// resultMapper — 서버의 진단 결과(DiagnosisResult)를 DiagnosisResultView가 기대하는 모양으로 바꿈
//
// 왜 필요한가: DiagnosisResultView는 plantType, disease, score, causes, guide, sources 같은 이름을 쓰는데,
// 서버는 species, diseaseName, healthScore, possibleCauses, careGuide, sourceUrl 이라는 이름으로 줍니다.
// DiagnosisResultView(.jsx/.css)는 그대로 두고, 화면에 그릴 때만 이 함수로 바꿔서 넘기세요.
//
// ⚠️ 보관(PlantService.save)에 보내는 result는 이 함수로 바꾸기 "전" 원본을 그대로 보내야 합니다.
//    (서버가 원본과 같은지 검사합니다.)

// 문자열이면 한 줄짜리 목록으로, 배열이면 그대로
function asList(value) {
  if (Array.isArray(value)) return value.filter(Boolean);
  if (typeof value === 'string' && value.trim() !== '') return [value.trim()];
  return [];
}

// 출처 주소는 서버(AI)가 준 값이라 http/https만 허용 (javascript: 같은 주소 차단)
function safeUrl(value) {
  try {
    const u = new URL(value);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : null;
  } catch {
    return null;
  }
}

// 날짜를 "yyyymmdd"(팀의 formatDate가 받는 형식)로 바꿈
// 서버 시각 "2026-11-25T14:00:00+09:00" → "20261125", 이미 "20261125"이면 그대로
export function normalizeDate(value) {
  if (!value) return undefined;
  const text = String(value);
  if (/^\d{8}$/.test(text)) return text;
  return text.slice(0, 10).replace(/-/g, '');
}

export function toViewResult(raw) {
  if (!raw) return null;

  // 관리 가이드: 문장 목록이면 { title }로, 이미 {step, title, description}이면 그대로
  const guide = asList(raw.careGuide ?? raw.guide).map((item, i) =>
    typeof item === 'string' ? { step: i + 1, title: item } : item,
  );

  // 출처: 서버가 sourceUrl 하나를 주면 링크 한 개로, sources 목록을 주면 그대로
  let sources = [];
  if (Array.isArray(raw.sources)) {
    sources = raw.sources.map((s) => ({ ...s, url: safeUrl(s.url) })).filter((s) => s.url);
  } else if (raw.sourceUrl) {
    const url = safeUrl(raw.sourceUrl);
    if (url) sources = [{ title: '참고 자료 보기', url }];
  }

  return {
    plantType: raw.species ?? raw.plantType,
    disease: raw.diseaseName ?? raw.disease ?? '질병이 발견되지 않았어요', // 건강하면 서버가 null을 줍니다
    confidence: raw.confidence,
    symptoms: asList(raw.symptoms),
    causes: asList(raw.possibleCauses ?? raw.causes),
    score: raw.healthScore ?? raw.score,
    guide,
    sources,
    createdAt: normalizeDate(raw.createdAt ?? raw.diagnosedAt ?? raw.date),
  };
}
