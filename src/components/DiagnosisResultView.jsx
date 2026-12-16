// 진단 결과를 그리는 조각 (진단 결과 화면 + 보관함의 지난 결과 보기에서 같이 사용)
//
// 사용 예:
//   <DiagnosisResultView result={result} />                                    ← 진단 직후 결과 화면 (두 칸)
//   <DiagnosisResultView result={record.result} variant="compact" date={record.date} />   ← 보관함의 지난 진단 상세
//
// ※ result의 항목 이름(plantType, disease, confidence, symptoms, causes, score, guide, sources)은
//    임시입니다. API 명세와 다르면 아래 result.xxx 부분만 맞춰 주세요.
//    symptoms, causes는 글 하나(문자열)나 여러 문장(배열) 모두 가능하고,
//    guide는 문장 목록 또는 { title, description } 목록 모두 가능합니다.
import { formatConfidence, formatDate, formatScore } from '../utils/formatters';
import LeafThumb from './LeafThumb';
import './DiagnosisResultView.css';

const toList = (value) => (Array.isArray(value) ? value : value ? [value] : []);

function GuideItem({ item }) {
  if (typeof item === 'string') return item;
  return (
    <>
      <strong>{item.title}</strong>
      {item.description && ` ${item.description}`}
    </>
  );
}

export default function DiagnosisResultView({ result, variant = 'full', date, showScoreDiff = false }) {
  // (2학기) showScoreDiff: 재진단의 점수 비교 "이전 59점 → 현재 64점 ▲5"
  if (!result) return null;

  const guide = toList(result.guide);
  const sources = toList(result.sources);

  // ---- 보관함의 지난 진단 상세 (작은 모양) ----
  if (variant === 'compact') {
    return (
      <section className="record-detail">
        <div className="record-detail__head">
          <LeafThumb src={result.photoUrl} size={97} />
          <div>
            <h3 className="record-detail__disease">{result.disease}</h3>
            <p className="record-detail__meta">
              {formatDate(date ?? result.createdAt)} / 신뢰도 {formatConfidence(result.confidence)}
            </p>
          </div>
        </div>

        <h4 className="record-detail__title">관찰된 증상</h4>
        {toList(result.symptoms).map((text, i) => (
          <p key={i} className="record-detail__text">
            {text}
          </p>
        ))}

        <h4 className="record-detail__title">가능한 원인</h4>
        {toList(result.causes).map((text, i) => (
          <p key={i} className="record-detail__text">
            {text}
          </p>
        ))}

        <h4 className="record-detail__title">단계별 관리 가이드</h4>
        <ol className="record-detail__guide">
          {guide.map((item, i) => (
            <li key={i}>
              <GuideItem item={item} />
            </li>
          ))}
        </ol>
        {sources.map((source, i) => (
          <a key={i} className="record-detail__source" href={source.url} target="_blank" rel="noopener noreferrer">
            관리 정보 출처: {source.title} ↗
          </a>
        ))}
      </section>
    );
  }

  // ---- 진단 직후 결과 화면 (두 칸) ----
  const [scoreNumber] = formatScore(result.score, 'full').split(' / '); // "64 / 100" → "64"

  return (
    <section className="result-view">
      <header>
        <h2 className="result-view__heading">진단 결과</h2>
        {result.plantType && <p className="result-view__plant">식물 종류: {result.plantType}</p>}
      </header>

      <div className="result-view__grid">
        {/* 왼쪽: 질병 추정, 신뢰도, 증상, 원인 */}
        <div>
          <h3 className="result-view__disease">{result.disease}</h3>

          <div className="result-view__confidence">
            <span className="result-view__label">신뢰도</span>
            <strong className="result-view__confidence-value">{formatConfidence(result.confidence)}</strong>
          </div>
          <p className="result-view__notice">모델의 추정 점수이며 실제 정답률과 다릅니다.</p>

          <h4 className="result-view__section-title">관찰된 증상</h4>
          {toList(result.symptoms).map((text, i) => (
            <p key={i} className="result-view__text">
              {text}
            </p>
          ))}

          <h4 className="result-view__section-title">가능한 원인</h4>
          {toList(result.causes).map((text, i) => (
            <p key={i} className="result-view__text">
              {text}
            </p>
          ))}
        </div>

        {/* 오른쪽: 종합 점수, 관리 가이드 */}
        <div className="result-view__side">
          <div className="result-view__score">
            <span className="result-view__label">식물 종합 점수</span>
            <span>
              <strong className="result-view__score-value">{scoreNumber}</strong>
              <span className="result-view__score-max"> / 100</span>
            </span>
          </div>

          <div className="result-view__guide">
            <h4 className="result-view__guide-title">단계별 관리 가이드</h4>
            <ol>
              {guide.map((item, i) => (
                <li key={i}>
                  <GuideItem item={item} />
                </li>
              ))}
            </ol>
            {sources.map((source, i) => (
              <a key={i} className="result-view__source" href={source.url} target="_blank" rel="noopener noreferrer">
                관리 정보 출처: {source.title} ↗
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
