// 진단 결과를 그리는 조각 (진단 결과 화면 + 보관함의 지난 결과 보기에서 같이 사용)
//
// 사용 예: <DiagnosisResultView result={result} />
//
// ※ result의 항목 이름(plantType, disease, confidence, symptoms, causes, score, guide, sources, createdAt)은
//    임시입니다. API 명세와 다르면 아래 result.xxx 부분만 맞춰 주세요.
import { formatConfidence, formatDate, formatScore } from '../utils/formatters';
import './DiagnosisResultView.css';

export default function DiagnosisResultView({ result, showScoreDiff = false }) {
  // (2학기) showScoreDiff: 재진단의 점수 비교 "이전 59점 → 현재 64점 ▲5"
  if (!result) return null;

  const symptoms = result.symptoms ?? [];
  const causes = result.causes ?? [];
  const guide = result.guide ?? [];
  const sources = result.sources ?? [];

  return (
    <section className="result-view">
      <header className="result-view__header">
        {result.plantType && <p className="result-view__plant">{result.plantType}</p>}
        <h2 className="result-view__disease">{result.disease}</h2>
        <p className="result-view__meta">
          신뢰도 {formatConfidence(result.confidence)}
          {result.createdAt && ` · ${formatDate(result.createdAt)}`}
        </p>
        <p className="result-view__notice">모델의 추정 점수이며 실제 정답률과 다릅니다.</p>
      </header>

      <div className="result-view__score">
        <span className="result-view__score-label">종합 점수</span>
        <strong className="result-view__score-value">{formatScore(result.score, 'full')}</strong>
      </div>

      <div className="result-view__section">
        <h3>관찰된 증상</h3>
        <ul>
          {symptoms.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      </div>

      <div className="result-view__section">
        <h3>가능한 원인</h3>
        <ul>
          {causes.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      </div>

      <div className="result-view__section">
        <h3>단계별 관리 가이드</h3>
        <ol>
          {guide.map((item, i) => (
            <li key={item.step ?? i}>
              <strong>{item.title}</strong>
              {item.description && <p>{item.description}</p>}
            </li>
          ))}
        </ol>
      </div>

      {sources.length > 0 && (
        <div className="result-view__section">
          <h3>출처</h3>
          <ul>
            {sources.map((source, i) => (
              <li key={i}>
                {/* 출처 링크는 새 탭으로 연다 */}
                <a href={source.url} target="_blank" rel="noopener noreferrer">
                  {source.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
