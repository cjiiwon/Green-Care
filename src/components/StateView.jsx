// 로딩·오류·빈 목록 안내를 같은 모양으로 보여 주는 조각
//
// 사용 예:
//   <StateView type="loading" message="식물을 불러오는 중입니다." />
//   <StateView type="error" message="목록을 불러오지 못했습니다..." onAction={load} />
//   <StateView type="empty" message="보관한 식물이 없습니다..." buttonLabel="식물 진단" onAction={goDiagnosis} />
import './StateView.css';

export default function StateView({ type, message, buttonLabel, onAction }) {
  // type: 'loading' | 'error' | 'empty'
  if (type === 'loading') {
    // showLoading(msg): 로딩 문구
    return (
      <div className="state-view" role="status" aria-live="polite">
        <span className="state-view__spinner" aria-hidden="true" />
        <p className="state-view__message">{message}</p>
      </div>
    );
  }

  if (type === 'error') {
    // showError(msg, onRetry): 오류 문구 + "다시 불러오기" 버튼
    return (
      <div className="state-view state-view--error" role="alert">
        <p className="state-view__message">{message}</p>
        {onAction && (
          <button type="button" className="state-view__button" onClick={onAction}>
            {buttonLabel ?? '다시 불러오기'}
          </button>
        )}
      </div>
    );
  }

  if (type === 'empty') {
    // showEmpty(msg, label, onAction): 비어 있음 안내 + 버튼
    return (
      <div className="state-view">
        <p className="state-view__message">{message}</p>
        {onAction && buttonLabel && (
          <button type="button" className="state-view__button" onClick={onAction}>
            {buttonLabel}
          </button>
        )}
      </div>
    );
  }

  return null;
}
