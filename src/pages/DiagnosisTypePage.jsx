// 진단 유형 선택: 새로 등록하는 식물(초기 진단)인지, 보관함의 기존 식물(재진단)인지 고른다.
// - "식물 초기 진단" 카드를 누르면 바로 촬영 화면(/diagnosis/initial)으로 이동
// - "기존 식물 재진단" 카드를 누르면 카드에 초록 테두리가 생기고, 아래에 보관함 식물 목록이 나온다.
//   이 카드를 한 번 더 누르면 선택이 풀리고 목록이 닫힌다.
//   (재진단 화면은 2학기에 구현 → 지금은 목록만 보여 주고, 식물을 눌러도 이동하지 않는다)
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LeafThumb from '../components/LeafThumb';
import StateView from '../components/StateView';
import { ChevronRightIcon, ListBoxIcon, PlusIcon } from '../components/icons';
import { PlantService } from '../services/PlantService';
import { formatDate } from '../utils/formatters';
import './DiagnosisTypePage.css';

export default function DiagnosisTypePage() {
  const navigate = useNavigate();

  // 기억하는 값
  const [selectedType, setSelectedType] = useState(null); // null | 'REDIAGNOSE'
  const [listStatus, setListStatus] = useState('IDLE'); // IDLE | LOADING | ERROR | READY
  const [plants, setPlants] = useState([]);
  const requestRef = useRef(0); // 늦게 도착한 옛 응답을 무시하기 위한 번호

  /** "식물 초기 진단" 클릭: 촬영 화면(초기 진단)으로 이동 */
  function onSelectInitial() {
    navigate('/diagnosis/initial');
  }

  /** "기존 식물 재진단" 클릭
   *  - 처음 누르면: 카드를 선택 상태로 만들고 보관함 식물 목록을 보여 준다 (이미 불러온 목록이 있으면 다시 불러오지 않는다)
   *  - 이미 선택된 상태에서 한 번 더 누르면: 선택을 풀고 식물 목록을 닫는다 */
  function onSelectRediagnose() {
    if (selectedType === 'REDIAGNOSE') {
      setSelectedType(null);
      if (listStatus === 'LOADING') {
        requestRef.current += 1; // 불러오는 중에 닫았다면, 나중에 도착하는 응답은 무시한다
        setListStatus('IDLE');
      }
      return;
    }
    setSelectedType('REDIAGNOSE');
    if (listStatus !== 'READY') loadPlants();
  }

  /** PlantService.list()로 보관한 식물 목록을 가져온다 */
  async function loadPlants() {
    const requestId = ++requestRef.current;
    setListStatus('LOADING');
    try {
      const list = await PlantService.list();
      if (requestId !== requestRef.current) return;
      setPlants(list);
      setListStatus('READY');
    } catch (error) {
      if (requestId !== requestRef.current) return;
      setListStatus('ERROR');
    }
  }

  /** (2학기) 재진단할 식물 한 칸 클릭: 해당 식물의 재진단 화면으로 이동 */
  function onSelectPlant(plantId) {}

  const showPanel = selectedType === 'REDIAGNOSE';

  return (
    <main className="type-page">
      <div className="type-page__inner">
        <header className="type-page__header">
          <h1 className="type-page__title">진단 유형 선택</h1>
          <p className="type-page__desc">새로 등록하는 식물인지, 보관함의 기존 식물 재진단인지 선택해 주세요.</p>
        </header>

        {/* 유형 카드 두 개 */}
        <div className="type-cards">
          <button type="button" className="type-card" onClick={onSelectInitial}>
            <span className="type-card__icon type-card__icon--green">
              <PlusIcon size={26} />
            </span>
            <span className="type-card__label">신규 식물</span>
            <span className="type-card__title">식물 초기 진단</span>
            <span className="type-card__text">
              처음 진단하는 식물입니다. 분석 후 식물 이름을 설정하여 보관함에 새롭게 등록합니다.
            </span>
          </button>

          <button
            type="button"
            className={`type-card${showPanel ? ' type-card--selected' : ''}`}
            aria-pressed={showPanel}
            onClick={onSelectRediagnose}
          >
            <span className="type-card__icon type-card__icon--blue">
              <ListBoxIcon size={26} />
            </span>
            <span className="type-card__label type-card__label--blue">기존 보관 식물</span>
            <span className="type-card__title">기존 식물 재진단</span>
            <span className="type-card__text">
              보관함에 등록된 식물의 변화를 진단하고 점수 추이를 업데이트합니다.
            </span>
          </button>
        </div>

        {/* 재진단할 식물 선택 */}
        {showPanel && (
          <section className="type-panel">
            <h2 className="type-panel__title">재진단할 식물 선택</h2>

            {listStatus === 'LOADING' && (
              <StateView type="loading" title="식물을 불러오는 중입니다." skeletons={0} compact />
            )}

            {listStatus === 'ERROR' && (
              <StateView
                type="error"
                title="목록을 불러오지 못했습니다."
                description="연결 상태를 확인하고 다시 시도해 주세요."
                onAction={loadPlants}
                compact
              />
            )}

            {listStatus === 'READY' && plants.length === 0 && (
              <div className="type-panel__empty">
                <h3 className="type-panel__empty-title">보관한 식물이 없습니다.</h3>
                <p className="type-panel__empty-text">먼저 식물을 진단하고 보관함에 등록해 보세요.</p>
                <button type="button" className="type-btn" onClick={onSelectInitial}>
                  식물 초기 진단
                </button>
              </div>
            )}

            {listStatus === 'READY' && plants.length > 0 && (
              <>
                <p className="type-panel__text">
                  보관함에 등록된 식물을 선택하면 해당 식물의 재진단 화면으로 이동합니다.
                </p>
                <ul className="type-plants">
                  {plants.map((plant) => (
                    <li key={plant.id}>
                      <button
                        type="button"
                        className="type-plant"
                        disabled
                        title="2학기에 구현됩니다"
                        onClick={() => onSelectPlant(plant.id)}
                      >
                        <LeafThumb src={plant.thumbnailUrl} size={56} />
                        <span className="type-plant__info">
                          <strong className="type-plant__name">{plant.name}</strong>
                          <span className="type-plant__meta">최근 진단 {formatDate(plant.lastDiagnosedAt)}</span>
                        </span>
                        <ChevronRightIcon size={18} className="type-plant__chevron" />
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
