// 보관함: 보관한 식물 목록 → 식물 선택 → 점수 그래프 + 지난 진단 결과 목록 → 날짜 선택 → 그 진단의 상세
// (2학기: 공유 허용, 식물 이름 변경, 식물 삭제, 재진단 시작)
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DiagnosisResultView from '../components/DiagnosisResultView';
import PlantCard from '../components/PlantCard';
import ScoreChart from '../components/ScoreChart';
import StateView from '../components/StateView';
import { PlantService } from '../services/PlantService';
import { formatDate, formatScore } from '../utils/formatters';
import './PlantLibraryPage.css';

// step: LOADING | ERROR | EMPTY | LIST | DETAIL

// 점수 그래프에 보여 줄 기간: 오늘부터 1년 전까지 ("yyyymmdd")
function getLastYearRange() {
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
  const to = new Date();
  const from = new Date(to);
  from.setFullYear(from.getFullYear() - 1);
  return { from: ymd(from), to: ymd(to) };
}

export default function PlantLibraryPage() {
  const navigate = useNavigate();

  // 기억하는 값
  const [step, setStep] = useState('LOADING');
  const [plants, setPlants] = useState([]);
  const [selectedPlantId, setSelectedPlantId] = useState(null);
  const [history, setHistory] = useState(null); // { plantId, name, records }
  const [historyStatus, setHistoryStatus] = useState('IDLE'); // IDLE | LOADING | ERROR | READY
  const [selectedRecordId, setSelectedRecordId] = useState(null);
  // (2학기) modal(NONE/RENAME/DELETE), targetPlantId

  // 식물을 빠르게 연달아 눌렀을 때, 늦게 도착한 옛 응답은 무시하기 위한 번호
  const historyRequestRef = useRef(0);

  // ---- ① 목록 조회 ----
  /** mount() / load(): step을 LOADING으로 바꾸고 PlantService.list()를 호출한다 */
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

  /** 입력: 식물 목록 / 비어 있으면 EMPTY("보관한 식물이 없습니다.") + "식물 진단" 버튼, 아니면 LIST */
  function handleLoadSuccess(list) {
    setPlants(list);
    setStep(list.length === 0 ? 'EMPTY' : 'LIST');
  }

  /** ERROR: "목록을 불러오지 못했습니다. 연결 상태를 확인하고 다시 시도해 주세요." + "다시 불러오기" */
  function handleLoadFailure(error) {
    setStep('ERROR');
  }

  /** "식물 진단" 클릭: 진단 화면으로 이동 */
  function goDiagnosis() {
    navigate('/diagnosis');
  }

  /** "← 기본 화면" 클릭: 기본 화면으로 이동 */
  function goBack() {
    navigate('/home');
  }

  // ---- ② 식물 선택 · 지난 진단 결과 보기 ----
  /** 카드 클릭: selectedPlantId를 저장하고 그 식물의 지난 기록을 불러온다 */
  function onSelectPlant(plantId) {
    if (plantId === selectedPlantId && historyStatus !== 'ERROR') return; // 이미 선택한 식물이면 무시
    loadHistory(plantId);
  }

  async function loadHistory(plantId) {
    const requestId = ++historyRequestRef.current;
    setSelectedPlantId(plantId);
    setSelectedRecordId(null);
    setHistory(null);
    setHistoryStatus('LOADING');
    setStep('DETAIL');
    try {
      const result = await PlantService.getHistory(plantId);
      if (requestId !== historyRequestRef.current) return; // 그 사이 다른 식물을 눌렀다면 무시
      handleHistorySuccess(result);
    } catch (error) {
      if (requestId !== historyRequestRef.current) return;
      handleHistoryFailure(error);
    }
  }

  /** 입력: 지난 기록(과 그래프용 점수) / 처리: 점수 그래프와 지난 진단 결과 목록(날짜 · 질병 추정 · 점수)을 보여 준다 */
  function handleHistorySuccess(result) {
    setHistory(result);
    setHistoryStatus('READY');
  }

  /** 상세 영역에 오류 안내와 "다시 불러오기"를 보여 준다 */
  function handleHistoryFailure(error) {
    setHistoryStatus('ERROR');
  }

  /** 지난 진단 결과 한 줄 클릭: selectedRecordId를 바꾸고, 그 기록의 상세(질병 추정, 날짜 / 신뢰도, 증상, 원인, 가이드, 출처)를 보여 준다.
   *  이미 열려 있는 줄을 한 번 더 누르면 선택을 풀어서 상세를 닫는다. */
  function onSelectRecord(recordId) {
    setSelectedRecordId((current) => (current === recordId ? null : recordId));
  }

  /** (2학기) "재진단" 클릭: 진단 화면(재진단 모드)으로 식물 번호를 넘기며 이동 */
  function onClickRediagnose(plantId) {}

  // ---- 화면 ----
  const selectedPlant = plants.find((p) => p.id === selectedPlantId);
  const records = history?.records ?? [];
  const selectedRecord = records.find((r) => r.id === selectedRecordId);
  const showCount = step === 'EMPTY' || step === 'LIST' || step === 'DETAIL';

  return (
    <main className="library-page">
      <div className="library-page__inner">
        <button type="button" className="library-page__back" onClick={goBack}>
          <span aria-hidden="true">←</span> 기본 화면
        </button>

        <header className="library-header">
          <div>
            <h1 className="library-header__title">내 식물 보관함</h1>
            {showCount && <p className="library-header__count">{plants.length}개의 식물</p>}
          </div>
          {showCount && (
            <button type="button" className="library-btn" onClick={goDiagnosis}>
              식물 진단
            </button>
          )}
        </header>

        {step === 'LOADING' && <StateView type="loading" title="식물을 불러오는 중입니다." />}

        {step === 'ERROR' && (
          <StateView
            type="error"
            title="목록을 불러오지 못했습니다."
            description="연결 상태를 확인하고 다시 시도해 주세요."
            onAction={load}
          />
        )}

        {step === 'EMPTY' && (
          <StateView
            type="empty"
            title="보관한 식물이 없습니다."
            description="식물을 진단하고 이름을 입력해 보관해 주세요."
            buttonLabel="식물 진단"
            onAction={goDiagnosis}
          />
        )}

        {(step === 'LIST' || step === 'DETAIL') && (
          <div className="library-layout">
            {/* 왼쪽: 식물 목록 */}
            <div className="library-list">
              {plants.map((plant) => (
                <PlantCard
                  key={plant.id}
                  plant={plant}
                  selected={plant.id === selectedPlantId}
                  onSelect={onSelectPlant}
                />
              ))}
            </div>

            {/* 오른쪽: 안내 / 선택한 식물의 그래프와 기록 */}
            <section className="library-card">
              {step === 'LIST' && (
                <p className="library-card__hint">식물을 선택하면 진단 기록과 점수 그래프를 확인할 수 있습니다.</p>
              )}

              {step === 'DETAIL' && historyStatus === 'LOADING' && (
                <StateView type="loading" title="진단 기록을 불러오는 중입니다." skeletons={0} compact />
              )}

              {step === 'DETAIL' && historyStatus === 'ERROR' && (
                <StateView
                  type="error"
                  title="진단 기록을 불러오지 못했습니다."
                  description="연결 상태를 확인하고 다시 시도해 주세요."
                  onAction={() => loadHistory(selectedPlantId)}
                  compact
                />
              )}

              {step === 'DETAIL' && historyStatus === 'READY' && (
                <>
                  <div className="library-card__head">
                    <h2 className="library-card__name">{selectedPlant?.name ?? history.name}</h2>
                    <button
                      type="button"
                      className="library-btn library-btn--outline"
                      disabled
                      title="2학기에 구현됩니다"
                      onClick={() => onClickRediagnose(selectedPlantId)}
                    >
                      재진단
                    </button>
                  </div>

                  <hr className="library-card__divider" />

                  <h3 className="library-card__title">식물 종합 점수</h3>
                  <p className="library-card__range">
                    {formatDate(getLastYearRange().from)} ~ {formatDate(getLastYearRange().to)}
                  </p>
                  <ScoreChart
                    points={records.map((r) => ({ date: r.date, score: r.score }))}
                    range={getLastYearRange()}
                  />

                  <hr className="library-card__divider" />

                  <h3 className="library-card__title">지난 진단 결과</h3>
                  <ul className="history-list">
                    {records.map((record) => (
                      <li key={record.id}>
                        <button
                          type="button"
                          className={`history-row${record.id === selectedRecordId ? ' history-row--selected' : ''}`}
                          aria-pressed={record.id === selectedRecordId}
                          onClick={() => onSelectRecord(record.id)}
                        >
                          <span>{formatDate(record.date)}</span>
                          <span>{record.disease}</span>
                          <strong>{formatScore(record.score)}</strong>
                        </button>
                      </li>
                    ))}
                  </ul>

                  {selectedRecord && (
                    <>
                      <hr className="library-card__divider" />
                      <DiagnosisResultView result={selectedRecord.result} variant="compact" date={selectedRecord.date} />
                    </>
                  )}
                </>
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
