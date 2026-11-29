// 보관함 목록의 식물 한 칸
//
// 사용 예: <PlantCard plant={plant} selected={plant.id === selectedPlantId} onSelect={onSelectPlant} />
// plant: { id, name, lastDiagnosedAt, score, shared }
// onSelect: 카드를 눌렀을 때 식물 번호(plant.id)와 함께 화면(PlantLibraryPage)에 알려 준다.
// (2학기) onToggleShare, onRename, onDelete + "공유 허용" 체크, "이름 변경", "삭제" 버튼
import { formatDate, formatScore } from '../utils/formatters';
import './PlantCard.css';

export default function PlantCard({ plant, onSelect, selected = false }) {
  return (
    <button
      type="button"
      className={`plant-card${selected ? ' plant-card--selected' : ''}`}
      aria-pressed={selected}
      onClick={() => onSelect?.(plant.id)}
    >
      <span className="plant-card__name">{plant.name}</span>
      <span className="plant-card__date">최근 진단 {formatDate(plant.lastDiagnosedAt)}</span>
      <span className="plant-card__score">{formatScore(plant.score)}</span>
    </button>
  );
}
