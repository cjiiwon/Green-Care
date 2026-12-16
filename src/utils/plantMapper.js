// plantMapper — 보관함 화면에서 쓰는 값을 한 가지 이름으로 맞춰 줌
//
// 왜 필요한가: 목업과 서버가 같은 값을 다른 이름으로 줄 수 있습니다. (예: id / plantId, score / healthScore)
// 이 파일에서 이름을 맞춰 두면 PlantLibraryPage는 서버로 바꿔도 고칠 필요가 없습니다.
// 이름이 안 맞아 화면에 "-"가 나오면, 아래 ?? 뒤에 실제 이름을 추가하세요.
import { normalizeDate, toViewResult } from './resultMapper';

/** 입력: 식물 한 개(PlantSummary) / 출력: { id, name, species, latestDate, latestScore } */
export function toPlantItem(raw) {
  return {
    id: raw.id ?? raw.plantId,
    name: raw.name ?? raw.plantName,
    species: raw.species ?? raw.plantType ?? raw.plantSpecies ?? raw.type ?? '',
    latestDate: normalizeDate(
      raw.latestDate ?? raw.latestDiagnosedAt ?? raw.lastDiagnosedAt ?? raw.lastDate ?? raw.recentDate ?? raw.updatedAt,
    ),
    latestScore:
      raw.latestScore ?? raw.latestHealthScore ?? raw.lastScore ?? raw.recentScore ?? raw.score ?? raw.healthScore,
  };
}

/** 입력: 지난 기록 묶음(PlantHistory) / 출력: 기록 배열 (배열 자체를 주거나 records, items 안에 담아 줘도 읽음) */
export function getRecordList(history) {
  if (Array.isArray(history)) return history;
  if (!history) return [];
  return history.records ?? history.items ?? history.history ?? history.diagnoses ?? [];
}

/** 입력: 기록 한 개, 순번 / 출력: { id, date, disease, score, note, view }
 *  view는 DiagnosisResultView에 그대로 넘길 수 있는 모양입니다. */
export function toRecordItem(raw, index) {
  const result = raw.result ?? raw; // 서버가 result 안에 담아 줄 수도 있음
  const view = toViewResult({ ...result, createdAt: raw.createdAt ?? raw.diagnosedAt ?? raw.date ?? result.createdAt });
  return {
    id: raw.id ?? raw.recordId ?? raw.taskId ?? raw.diagnosisId ?? `record-${index}`,
    date: view.createdAt,
    disease: view.disease,
    score: view.score,
    note: raw.note ?? raw.memo ?? raw.remark ?? raw.observation ?? raw.comment ?? '', // 관찰 비고
    view,
  };
}

/** 입력: "20261006" / 출력: "2026-10-06" (값이 없으면 "-") */
export function toDashDate(yyyymmdd) {
  const text = String(yyyymmdd ?? '');
  if (text.length !== 8) return '-';
  return `${text.slice(0, 4)}-${text.slice(4, 6)}-${text.slice(6, 8)}`;
}

/** 입력: 점수 숫자 / 출력: "64점" (값이 없으면 "-") */
export function toScoreText(score) {
  if (score === null || score === undefined || score === '') return '-';
  return `${score}점`;
}