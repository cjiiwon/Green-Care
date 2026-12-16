// 로딩·오류·빈 목록 안내를 같은 모양으로 보여 주는 조각
//
// 사용 예:
//   <StateView type="loading" title="식물을 불러오는 중입니다." />
//   <StateView type="error" title="목록을 불러오지 못했습니다." description="연결 상태를 확인하고 다시 시도해 주세요." onAction={load} />
//   <StateView type="empty" title="보관한 식물이 없습니다." description="..." buttonLabel="식물 진단" onAction={goDiagnosis} />
// 옵션: skeletons(로딩 때 회색 자리 표시 개수, 기본 2), compact(카드 안에 작게 넣을 때)
import './StateView.css';

export default function StateView({
  type,
  title,
  message, // title의 예전 이름 (둘 중 아무거나 써도 된다)
  description,
  buttonLabel,
  onAction,
  skeletons = 2,
  compact = false,
}) {
  const heading = title ?? message;
  const className = `state-view${compact ? ' state-view--compact' : ''}`;

  if (type === 'loading') {
    // showLoading(msg): 초록 점 + 문구 + 회색 자리 표시
    return (
      <div className={`${className} state-view--loading`} role="status" aria-live="polite">
        <p className="state-view__loading-text">
          <span className="state-view__dot" aria-hidden="true" />
          {heading}
        </p>
        {Array.from({ length: skeletons }).map((_, i) => (
          <div key={i} className="state-view__skeleton" />
        ))}
      </div>
    );
  }

  if (type === 'error') {
    // showError(msg, onRetry): 느낌표 + 문구 + "다시 불러오기" 버튼
    return (
      <div className={`${className} state-view--card`} role="alert">
        <span className="state-view__icon" aria-hidden="true">
          !
        </span>
        <h2 className="state-view__title">{heading}</h2>
        {description && <p className="state-view__desc">{description}</p>}
        {onAction && (
          <button type="button" className="state-view__button state-view__button--outline" onClick={onAction}>
            {buttonLabel ?? '다시 불러오기'}
          </button>
        )}
      </div>
    );
  }

  if (type === 'empty') {
    // showEmpty(msg, label, onAction): 문구 + 버튼
    return (
      <div className={`${className} state-view--card`}>
        <h2 className="state-view__title">{heading}</h2>
        {description && <p className="state-view__desc">{description}</p>}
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
