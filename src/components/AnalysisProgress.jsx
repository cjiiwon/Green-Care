// 분석 진행 단계 표시: 업로드 → 전처리 → AI 분석 → 결과 생성
// 지금 진행 중인 단계는 진한 초록 막대 + 굵은 글씨, 이미 끝난 단계는 옅은 초록 막대, 남은 단계는 회색 막대.
// currentStage는 DiagnosisService의 onProgress로 받은 단계 key ('UPLOAD', 'PREPROCESS', 'ANALYZE', 'RESULT')
import { ANALYSIS_STAGES } from '../services/DiagnosisService';
import './AnalysisProgress.css';

export default function AnalysisProgress({ currentStage }) {
  const currentIndex = ANALYSIS_STAGES.findIndex((stage) => stage.key === currentStage);

  return (
    <ol className="analysis-progress" aria-label="분석 진행 단계">
      {ANALYSIS_STAGES.map((stage, index) => {
        let state = 'todo'; // 남은 단계
        if (currentIndex >= 0 && index < currentIndex) state = 'done'; // 끝난 단계
        if (index === currentIndex) state = 'active'; // 지금 단계
        return (
          <li
            key={stage.key}
            className={`analysis-progress__item analysis-progress__item--${state}`}
            aria-current={state === 'active' ? 'step' : undefined}
          >
            <span className="analysis-progress__bar" />
            <span className="analysis-progress__label">{stage.label}</span>
          </li>
        );
      })}
    </ol>
  );
}
