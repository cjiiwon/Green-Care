// 식물 종합 점수 변화를 선 그래프로 그린다. (보관함에서 식물을 선택했을 때)
//   points: [{ date: 'yyyymmdd', score: 0~100 }]
//   range:  { from: 'yyyymmdd', to: 'yyyymmdd' }  이 기간 안의 기록만 그린다 (최근 1년)
// 세로는 0~100, 가로는 첫 기록부터 마지막 기록까지의 날짜 간격에 비례해서 점을 찍는다.
import { formatDate } from '../utils/formatters';
import './ScoreChart.css';

const W = 620; // 그림 전체 크기 (화면에서는 가로에 맞춰 줄어든다)
const H = 250;
const PLOT = { left: 50, right: 14, top: 34, bottom: 54 }; // 그래프 영역 바깥 여백
const EDGE = 30; // 양끝 점이 선 끝에서 떨어진 거리

function toTime(yyyymmdd) {
  return new Date(Number(yyyymmdd.slice(0, 4)), Number(yyyymmdd.slice(4, 6)) - 1, Number(yyyymmdd.slice(6, 8))).getTime();
}

export default function ScoreChart({ points = [], range }) {
  const visible = points
    .filter((p) => !range || (p.date >= range.from && p.date <= range.to))
    .sort((a, b) => a.date.localeCompare(b.date));

  if (visible.length === 0) {
    return <p className="score-chart__empty">최근 1년 안의 진단 기록이 없습니다.</p>;
  }

  const plotW = W - PLOT.left - PLOT.right;
  const plotH = H - PLOT.top - PLOT.bottom;
  const bottomY = PLOT.top + plotH;

  const t0 = toTime(visible[0].date);
  const t1 = toTime(visible[visible.length - 1].date);
  const xOf = (date) => {
    if (visible.length === 1 || t1 === t0) return PLOT.left + plotW / 2;
    return PLOT.left + EDGE + ((toTime(date) - t0) / (t1 - t0)) * (plotW - EDGE * 2);
  };
  const yOf = (score) => PLOT.top + ((100 - Math.max(0, Math.min(100, score))) / 100) * plotH;

  const dots = visible.map((p) => ({ ...p, x: xOf(p.date), y: yOf(p.score) }));

  return (
    <svg className="score-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="식물 종합 점수 그래프">
      {/* 가로 눈금선: 100, 50, 0 */}
      {[100, 50, 0].map((v) => (
        <g key={v}>
          <line className="score-chart__grid" x1={PLOT.left} x2={W - PLOT.right} y1={yOf(v)} y2={yOf(v)} />
          <text className="score-chart__axis" x={PLOT.left - 12} y={yOf(v) + 4} textAnchor="end">
            {v}
          </text>
        </g>
      ))}

      {/* 점수 선 */}
      <polyline className="score-chart__line" points={dots.map((d) => `${d.x},${d.y}`).join(' ')} />

      {/* 점, 점수, 날짜 */}
      {dots.map((d) => (
        <g key={d.date}>
          <circle className="score-chart__dot" cx={d.x} cy={d.y} r="4.5" />
          <text className="score-chart__value" x={d.x} y={d.y - 12} textAnchor="middle">
            {d.score}
          </text>
          <text className="score-chart__axis" x={d.x} y={bottomY + 24} textAnchor="middle">
            {formatDate(d.date, 'short')}
          </text>
        </g>
      ))}
    </svg>
  );
}
