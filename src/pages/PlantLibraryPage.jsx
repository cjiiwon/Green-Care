// 보관함: 보관한 식물 목록 + 식물 선택 시 지난 진단 결과 보기
// (2학기: 공유 허용, 이름 변경, 삭제, 점수 그래프, 재진단 시작)
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DiagnosisResultView from '../components/DiagnosisResultView';
import { PlantService } from '../services/PlantService';
import { toPlantItem, getRecordList, toRecordItem, toDashDate, toScoreText } from '../utils/plantMapper';
import './PlantLibraryPage.css';

// step: LOADING | ERROR | EMPTY | LIST | DETAIL

const HOME_PATH = '/home';
const DIAGNOSIS_CAMERA_PATH = '/diagnosis?start=camera'; // 바로 카메라 화면

export default function PlantLibraryPage() {
  const navigate = useNavigate();

  // 기억하는 값
  const [step, setStep] = useState('LOADING');
  const [plants, setPlants] = useState([]);
  const [selectedPlantId, setSelectedPlantId] = useState(null);
  const [history, setHistory] = useState([]);
  const [selectedRecordId, setSelectedRecordId] = useState(null);
  const [historyStatus, setHistoryStatus] = useState('LOADING'); // LOADING | ERROR | READY
  const lastRequestRef = useRef(0); // 빠르게 여러 식물을 눌렀을 때 마지막 요청만 반영
  // (2학기) modal(NONE/RENAME/DELETE), targetPlantId

  // ---- ① 목록 조회 ----
  /** mount()/load(): step을 LOADING으로 + PlantService.list() 호출 */
  useEffect(() => {
    load();
  }, []);

  async function load() {
    setStep('LOADING');
    try {
      const list = await PlantService.list();
      handleLoadSuccess(list);
    } catch (error) {
      handleLoadFailure(error);
    }
  }

  /** 입력: 식물 목록 / 비어 있으면 EMPTY("보관한 식물이 없습니다...") + "식물 진단" 버튼, 아니면 LIST
   *  (시안처럼 첫 번째 식물을 자동으로 선택해서 오른쪽에 지난 결과를 보여 줌) */
  function handleLoadSuccess(list) {
    const items = (list || []).map(toPlantItem);
    setPlants(items);
    if (items.length === 0) {
      setStep('EMPTY');
    } else {
      setStep('LIST');
      onSelectPlant(items[0].id);
    }
  }

  /** ERROR: "목록을 불러오지 못했습니다. 연결 상태를 확인하고 다시 시도해 주세요." + "다시 불러오기" */
  function handleLoadFailure(error) {
    console.error('보관함 목록 불러오기 실패:', error);
    setStep('ERROR');
  }

  /** "+ 식물 추가 진단" / "식물 진단": 바로 카메라 화면(/diagnosis?start=camera) */
  function goDiagnosis() {
    navigate(DIAGNOSIS_CAMERA_PATH);
  }

  /** "← 기본 화면": /home (시안에는 이 버튼이 없고 상단 메뉴로 이동하므로 지금은 화면에 안 보임) */
  function goBack() {
    navigate(HOME_PATH);
  }

  // ---- ② 식물 선택 · 지난 진단 결과 보기 ----
  /** 카드 클릭: selectedPlantId 저장 + PlantService.getHistory(plantId) */
  async function onSelectPlant(plantId) {
    lastRequestRef.current += 1;
    const requestNo = lastRequestRef.current;

    setSelectedPlantId(plantId);
    setHistory([]);
    setSelectedRecordId(null);
    setHistoryStatus('LOADING');
    setStep('DETAIL');

    try {
      const hist = await PlantService.getHistory(plantId);
      if (requestNo !== lastRequestRef.current) return; // 이전 요청이면 무시
      handleHistorySuccess(hist);
    } catch (error) {
      if (requestNo !== lastRequestRef.current) return;
      handleHistoryFailure(error);
    }
  }

  /** DETAIL로 변경 + 지난 진단 결과 목록(날짜 · 질병 추정 · 점수) + 가장 최근 기록 상세 */
  function handleHistorySuccess(hist) {
    const records = getRecordList(hist).map(toRecordItem);
    // 최신 날짜가 위로 오게 정렬
    records.sort((a, b) => String(b.date).localeCompare(String(a.date)));
    setHistory(records);
    setSelectedRecordId(records.length > 0 ? records[0].id : null);
    setHistoryStatus('READY');
    setStep('DETAIL');
  }

  /** 상세 영역에 오류 안내 + 다시 불러오기 */
  function handleHistoryFailure(error) {
    console.error('지난 진단 결과 불러오기 실패:', error);
    setHistoryStatus('ERROR');
    setStep('DETAIL');
  }

  /** 기록 한 줄 클릭: selectedRecordId 변경 → DiagnosisResultView로 그 기록 표시 */
  function onSelectRecord(recordId) {
    setSelectedRecordId(recordId);
  }

  // ---- (2학기) 재진단 / 공유 / 이름 변경 / 삭제 ----
  // onClickRediagnose, onToggleShare, openRename, submitRename, openDelete, confirmDelete ...

  // ---- 화면 ----
  if (step === 'LOADING') {
    return (
      <main className="pl">
        <div className="pl-state">
          <div className="pl-spinner" aria-hidden="true" />
          <p>불러오는 중입니다...</p>
        </div>
      </main>
    );
  }

  if (step === 'ERROR') {
    return (
      <main className="pl">
        <div className="pl-state">
          <p className="pl-error">목록을 불러오지 못했습니다. 연결 상태를 확인하고 다시 시도해 주세요.</p>
          <button type="button" className="pl-btn pl-btn-primary" onClick={load}>
            다시 불러오기
          </button>
        </div>
      </main>
    );
  }

  if (step === 'EMPTY') {
    return (
      <main className="pl">
        <div className="pl-state">
          <p>보관한 식물이 없습니다. 식물을 진단하고 보관함에 저장해 보세요.</p>
          <button type="button" className="pl-btn pl-btn-primary" onClick={goDiagnosis}>
            식물 진단
          </button>
        </div>
      </main>
    );
  }

  // step === 'LIST' 또는 'DETAIL': 왼쪽 목록 + 오른쪽 상세
  const plant = plants.find((p) => p.id === selectedPlantId);
  const record = history.find((r) => r.id === selectedRecordId);
  const currentScore = plant && plant.latestScore != null ? plant.latestScore : history[0]?.score;

  return (
    <main className="pl">
      <header className="pl-header">
        <div>
          <h1 className="pl-title">내 식물 보관함</h1>
          <p className="pl-subtitle">등록된 {plants.length}개의 식물 관리 이력 및 점수 추이</p>
        </div>
        <button type="button" className="pl-btn pl-btn-primary" onClick={goDiagnosis}>
          + 식물 추가 진단
        </button>
      </header>

      <div className="pl-layout">
        {/* 왼쪽: 식물 목록 */}
        <section aria-label="식물 목록">
          <h2 className="pl-side-title">식물 목록</h2>
          <ul className="pl-cards">
            {plants.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={item.id === selectedPlantId ? 'pl-card pl-card-selected' : 'pl-card'}
                  onClick={() => onSelectPlant(item.id)}
                >
                  <span className="pl-card-top">
                    <span className="pl-card-name">{item.name}</span>
                    {item.species && <span className="pl-chip">{item.species}</span>}
                  </span>
                  <span className="pl-card-bottom">
                    <span className="pl-card-meta">최근 진단: {toDashDate(item.latestDate)}</span>
                    <span className="pl-card-score">{toScoreText(item.latestScore)}</span>
                  </span>
                  {/* (2학기) 공유 허용 · 이름 변경 · 삭제 */}
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* 오른쪽: 선택한 식물의 지난 진단 결과 */}
        <section className="pl-panel" aria-label="지난 진단 결과">
          {plant && (
            <div className="pl-panel-head">
              <div>
                {plant.species && <p className="pl-panel-species">{plant.species}</p>}
                <h2 className="pl-panel-name">{plant.name}</h2>
              </div>
              {currentScore != null && <span className="pl-badge">현재 종합 {toScoreText(currentScore)}</span>}
            </div>
          )}

          {/* (2학기) 1년 식물 건강 점수 추이 차트 */}

          {historyStatus === 'LOADING' && (
            <div className="pl-state pl-state-inner">
              <div className="pl-spinner" aria-hidden="true" />
              <p>불러오는 중입니다...</p>
            </div>
          )}

          {historyStatus === 'ERROR' && (
            <div className="pl-state pl-state-inner">
              <p className="pl-error">지난 진단 결과를 불러오지 못했습니다.</p>
              <button type="button" className="pl-btn pl-btn-primary" onClick={() => onSelectPlant(selectedPlantId)}>
                다시 불러오기
              </button>
            </div>
          )}

          {historyStatus === 'READY' && history.length === 0 && (
            <p className="pl-hint">아직 저장된 진단 기록이 없습니다.</p>
          )}

          {historyStatus === 'READY' && history.length > 0 && (
            <>
              <h3 className="pl-section-title">진단 기록 히스토리 (행 클릭 시 상세 조회)</h3>
              <div className="pl-table-wrap">
                <table className="pl-table">
                  <thead>
                    <tr>
                      <th>진단일자</th>
                      <th>건강 점수</th>
                      <th>병해 추정 상태</th>
                      <th>관찰 비고</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((item) => (
                      <tr
                        key={item.id}
                        className={item.id === selectedRecordId ? 'pl-row pl-row-selected' : 'pl-row'}
                        tabIndex={0}
                        onClick={() => onSelectRecord(item.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') onSelectRecord(item.id);
                        }}
                      >
                        <td>{toDashDate(item.date)}</td>
                        <td className="pl-cell-score">{toScoreText(item.score)}</td>
                        <td>{item.disease}</td>
                        <td className="pl-cell-note">{item.note || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {record && (
                <div className="pl-result">
                  <DiagnosisResultView result={record.view} />
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  );
}