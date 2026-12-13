// 진단 화면에서 쓰는 고정 값 모음 (단계 이름, 오류 문구)

// 화면에 보여 줄 분석 단계 (업로드 → 전처리 → AI 분석 → 결과 생성)
export const STAGES = [
  { key: 'UPLOAD', label: '업로드' },
  { key: 'PREPROCESS', label: '전처리' },
  { key: 'ANALYZE', label: 'AI 분석' },
  { key: 'RESULT', label: '결과 생성' },
];

// 서버 stage 값은 명세에 정해져 있지 않습니다(null일 수도 있음).
// 백엔드와 값을 정하면 여기만 고치세요. 모르는 값이면 null을 돌려줍니다.
const STAGE_ALIASES = {
  UPLOAD: 'UPLOAD',
  UPLOADING: 'UPLOAD',
  PREPROCESS: 'PREPROCESS',
  PREPROCESSING: 'PREPROCESS',
  ANALYZE: 'ANALYZE',
  ANALYZING: 'ANALYZE',
  INFERENCE: 'ANALYZE',
  RESULT: 'RESULT',
  GENERATING: 'RESULT',
  GENERATE_RESULT: 'RESULT',
};

export function normalizeStage(raw) {
  if (typeof raw !== 'string') return null;
  return STAGE_ALIASES[raw.trim().toUpperCase()] ?? null;
}

// 분석 실패 문구 (handleAnalysisFailure)
export function analysisErrorMessage(code) {
  switch (code) {
    case 'TIMEOUT':
      return '분석 시간이 초과되었습니다.';
    case 'NETWORK':
      return '연결 상태를 확인해 주세요.';
    case 'UNSUPPORTED_MEDIA_TYPE':
      return '이 형식의 사진은 올릴 수 없습니다. 다른 사진으로 시도해 주세요.';
    case 'INVALID_INPUT':
      return '진단할 사진을 확인해 주세요.';
    case 'ANALYSIS_FAILED':
      return '사진을 분석하지 못했습니다. 식물이 잘 보이는 다른 사진으로 다시 시도해 주세요.';
    default:
      return '분석 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.';
  }
}

// 보관 실패 문구 (handleSaveFailure)
export function saveErrorMessage(code) {
  const base = '보관하지 못했습니다. 진단 결과를 유지했습니다. 다시 보관해 주세요.';
  switch (code) {
    case 'TASK_ALREADY_SAVED':
      return '이미 보관한 진단입니다. 내 식물 보관함을 확인해 주세요.';
    case 'UNSUPPORTED_MEDIA_TYPE':
      return `${base} (지원하지 않는 사진 형식입니다.)`;
    case 'NETWORK':
    case 'TIMEOUT':
      return `${base} (연결 상태를 확인해 주세요.)`;
    default:
      return base;
  }
}

// 카메라를 못 켠 이유별 안내
export function cameraErrorMessage(reason) {
  switch (reason) {
    case 'NOT_FOUND':
      return '사용할 수 있는 카메라를 찾지 못했습니다. 아래에서 사진 파일을 선택할 수 있어요.';
    case 'UNAVAILABLE':
      return '카메라를 사용할 수 없습니다. 다른 앱이 카메라를 쓰고 있는지 확인해 주세요.';
    default:
      return '카메라 권한이 필요합니다. 브라우저 설정에서 카메라 사용을 허용해 주세요.';
  }
}
