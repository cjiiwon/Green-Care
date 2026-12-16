// 보관함 목록의 식물 한 칸
//
// 사용 예: <PlantCard plant={plant} selected={plant.id === selectedPlantId} onSelect={onSelectPlant} />
// plant: { id, name, lastDiagnosedAt, score, shared, thumbnailUrl? }
// onSelect: 카드를 눌렀을 때 식물 번호(plant.id)와 함께 화면(PlantLibraryPage)에 알려 준다.
// (2학기) "공유 허용" 체크, "이름 변경", "삭제" — 지금은 모양만 있고 눌리지 않는다.
import { formatDate, formatScore } from '../utils/formatters';
import LeafThumb from './LeafThumb';
import './PlantCard.css';

export default function PlantCard({ plant, onSelect, selected = false }) {
  return (
    <article
      className={`plant-card${selected ? ' plant-card--selected' : ''}`}
      onClick={() => onSelect?.(plant.id)}
    >
      <LeafThumb src={plant.thumbnailUrl} size={108} />

      <div className="plant-card__body">
        {/* 키보드로도 고를 수 있게, 이름·날짜·점수는 버튼 하나로 묶는다 */}
        <button type="button" className="plant-card__select" aria-pressed={selected}>
          <span className="plant-card__name">{plant.name}</span>
          <span className="plant-card__meta">최근 진단 {formatDate(plant.lastDiagnosedAt)}</span>
          <span className="plant-card__meta">종합 점수 {formatScore(plant.score)}</span>
        </button>

        <div className="plant-card__footer">
          <button
            type="button"
            className="plant-card__share"
            disabled
            aria-pressed={!!plant.shared}
            title="2학기에 구현됩니다"
          >
            <span className={`plant-card__check${plant.shared ? ' plant-card__check--on' : ''}`} aria-hidden="true">
              {plant.shared ? '✓' : ''}
            </span>
            공유 허용
          </button>
          <span className="plant-card__links">
            <button type="button" className="plant-card__link plant-card__link--rename" disabled title="2학기에 구현됩니다">
              이름 변경
            </button>
            <button type="button" className="plant-card__link plant-card__link--delete" disabled title="2학기에 구현됩니다">
              삭제
            </button>
          </span>
        </div>
      </div>
    </article>
  );
}
