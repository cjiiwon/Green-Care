// 순수 함수 모음 (화면 표시용 변환)

/** "20261006" → full: "2026-10-06" / short: "10/06" */
export function formatDate(yyyymmdd, mode = 'full') {
  const s = String(yyyymmdd ?? '');
  if (!/^\d{8}$/.test(s)) return '';
  const y = s.slice(0, 4);
  const m = s.slice(4, 6);
  const d = s.slice(6, 8);
  return mode === 'short' ? `${m}/${d}` : `${y}-${m}-${d}`;
}

/** 0~1 숫자 → "0.82" */
export function formatConfidence(n) {
  if (typeof n !== 'number' || !Number.isFinite(n)) return '';
  return n.toFixed(2);
}

/** 64 → short: "64점" / full: "64 / 100" */
export function formatScore(n, mode = 'short') {
  if (typeof n !== 'number' || !Number.isFinite(n)) return '';
  const score = Math.round(n);
  return mode === 'full' ? `${score} / 100` : `${score}점`;
}

/** (2학기) 이전 점수, 현재 점수 → "이전 59점 → 현재 64점 ▲5" */
export function formatScoreDiff(prev, curr) {
  // TODO
}
