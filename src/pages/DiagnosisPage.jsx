// 진단: 촬영 · 미리보기 · 재촬영 · 분석 · 결과 · 보관
// mode: 'INITIAL'(초기 진단) / 'REDIAGNOSE'(재진단, 2학기). 1학기에는 INITIAL만 구현.
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import DiagnosisResultView from '../components/DiagnosisResultView';
import { CameraController, CameraPermissionError } from '../core/CameraController';
import { ERROR_CODES } from '../core/ApiError';
import { ANALYSIS_STAGES, DiagnosisService } from '../services/DiagnosisService';
import { PlantService } from '../services/PlantService';
import { toViewResult } from '../utils/resultMapper';
import { toPlantItem, toDashDate, toScoreText } from '../utils/plantMapper';
import { validatePlantName } from '../utils/validators';
import './DiagnosisPage.css';

// step: SELECT | CAMERA | PREVIEW | CAMERA_DENIED | ANALYZING | RESULT | SAVE_FAILED | SAVED
// SELECT = 진단 유형 선택 화면. 주소 뒤에 ?start=camera 가 붙으면 선택 화면 없이 바로 CAMERA로 시작
// (2학기: ANALYSIS_ERROR 분석 실패 팝업)

const LIBRARY_PATH = '/library'; // 보관함 주소 (App.jsx의 주소와 같아야 함)

/** 입력: 분석 중 발생한 오류 / 출력: 화면에 보여 줄 문구 */
function getAnalysisErrorText(error) {
  if (error.code === ERROR_CODES.TIMEOUT) return '분석 시간이 초과되었습니다. 다시 시도해 주세요.';
  if (error.code === ERROR_CODES.NETWORK) return '연결 상태를 확인하고 다시 시도해 주세요.';
  return '분석을 완료하지 못했습니다. 다시 시도해 주세요.';
}

/** 입력: 카메라 시작 중 발생한 오류 / 출력: 화면에 보여 줄 문구 */
function getCameraErrorText(error) {
  const name = error.cause?.name; // 브라우저가 알려 준 원래 오류 이름
  if (name === 'NotReadableError') {
    return '다른 앱이나 브라우저 탭에서 카메라를 사용 중일 수 있습니다. 닫은 뒤 "카메라 다시 열기"를 눌러 주세요.';
  }
  if (name === 'NotFoundError') return '카메라를 찾지 못했습니다. 카메라가 연결되어 있는지 확인해 주세요.';
  if (error instanceof CameraPermissionError) {
    return '카메라 권한이 필요합니다. 브라우저 설정에서 카메라 사용을 허용해 주세요.';
  }
  return '카메라를 시작하지 못했습니다. 다시 시도해 주세요.';
}

export default function DiagnosisPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const startWithCamera = searchParams.get('start') === 'camera';
  const videoRef = useRef(null);
  const cameraRef = useRef(new CameraController());

  // 기억하는 값
  const [mode] = useState('INITIAL');
  const [step, setStep] = useState(startWithCamera ? 'CAMERA' : 'SELECT');
  const [photo, setPhoto] = useState(null);
  const [photoUrl, setPhotoUrl] = useState(null); // 미리보기용 임시 주소
  const [diagnosisId, setDiagnosisId] = useState(null);
  const [result, setResult] = useState(null);
  const [plantName, setPlantName] = useState('');
  const [nameError, setNameError] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [progressStage, setProgressStage] = useState(null); // 업로드 → 전처리 → AI 분석 → 결과 생성
  // 아래 3개는 뼈대에 없던 값 (안내 문구와 "촬영" 버튼 상태용)
  const [cameraReady, setCameraReady] = useState(false); // 카메라 영상이 나오면 true
  const [message, setMessage] = useState(''); // 촬영 실패, 분석 실패 안내
  const [saveError, setSaveError] = useState(''); // 보관 실패 안내
  const [cameraMessage, setCameraMessage] = useState(''); // 카메라를 못 켠 이유
  // 진단 유형 선택 화면(오른쪽 카드)에 보여 줄 보관함 식물 목록
  const [plants, setPlants] = useState([]);
  const [plantsStatus, setPlantsStatus] = useState('LOADING'); // LOADING | ERROR | READY

  // mount(): 화면을 그리고 startCamera() 호출
  // unmount(): 카메라 끄기, 진행 중 분석 취소(DiagnosisService.cancel())
  useEffect(() => {
    const camera = cameraRef.current;
    if (startWithCamera) {
      startCamera();
    } else {
      loadPlants();
    }
    return () => {
      camera.stop();
      DiagnosisService.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 미리보기 주소가 바뀌거나 화면을 떠날 때, 쓰던 주소를 해제
  useEffect(() => {
    return () => {
      if (photoUrl) URL.revokeObjectURL(photoUrl);
    };
  }, [photoUrl]);

  // ---- ⓪ 진단 유형 선택 ----
  /** 선택 화면 오른쪽 카드에 보여 줄 보관함 식물 목록 불러오기 (실패해도 초기 진단은 가능) */
  async function loadPlants() {
    setPlantsStatus('LOADING');
    try {
      const list = await PlantService.list();
      setPlants((list || []).map(toPlantItem));
      setPlantsStatus('READY');
    } catch (error) {
      console.error('보관함 식물 목록 불러오기 실패:', error);
      setPlantsStatus('ERROR');
    }
  }

  /** "초기 진단 시작": 카메라 화면으로 */
  function startInitial() {
    setMessage('');
    setStep('CAMERA');
    startCamera();
  }

  /** "← 진단 유형 선택": 카메라를 끄고 선택 화면으로 (분석 중에는 사용 불가) */
  function backToSelect() {
    if (isAnalyzing) return;
    cameraRef.current.stop();
    setCameraReady(false);
    setPhoto(null);
    setPhotoUrl(null);
    setMessage('');
    setStep('SELECT');
    loadPlants();
  }

  // ---- ① 시작 · 촬영 ----
  /** 처리: CameraController.start() → 성공 CAMERA / CameraPermissionError면 CAMERA_DENIED
   *  ("카메라 권한이 필요합니다. 브라우저 설정에서 카메라 사용을 허용해 주세요." + "카메라 다시 열기") */
  async function startCamera() {
    if (!videoRef.current) return;
    setCameraReady(false);
    try {
      await cameraRef.current.start(videoRef.current);
      // 기다리는 사이 새 요청이 있었거나 화면을 떠났다면 카메라가 꺼져 있음
      if (cameraRef.current.isActive()) {
        setCameraReady(true);
        setStep('CAMERA');
      }
    } catch (error) {
      console.error('카메라 시작 실패:', error); // 원인 확인용 (F12 → Console)
      setCameraMessage(getCameraErrorText(error));
      setStep('CAMERA_DENIED');
    }
  }

  /** "촬영": capture()로 사진만 찍어 photo 저장 → stop()으로 카메라 끔 → 미리보기 주소 생성 → PREVIEW */
  async function capture() {
    if (!cameraReady) return;
    try {
      const blob = await cameraRef.current.capture();
      cameraRef.current.stop();
      setCameraReady(false);
      setPhoto(blob);
      setPhotoUrl(URL.createObjectURL(blob));
      setMessage('');
      setStep('PREVIEW');
    } catch (error) {
      console.error('촬영 실패:', error); // 원인 확인용 (F12 → Console)
      setMessage('사진을 찍지 못했습니다. 다시 시도해 주세요.');
    }
  }

  /** "재촬영"(분석 중 비활성): photo와 미리보기 주소 비우고 startCamera() 다시 호출 */
  function retake() {
    if (isAnalyzing) return;
    setPhoto(null);
    setPhotoUrl(null);
    setMessage('');
    setStep('CAMERA');
    startCamera();
  }

  // ---- ② 분석 ----
  /** "진단 시작": ① photo 없거나 isAnalyzing이면 무시 ② ANALYZING ③ DiagnosisService.analyze(photo, null, onProgress)
   *  ④ onProgress로 진행 표시 갱신 ⑤ diagnosisId 저장 → DiagnosisService.getResult(diagnosisId) → 성공/실패 함수 */
  async function startAnalysis() {
    if (!photo || isAnalyzing) return;
    setIsAnalyzing(true);
    setMessage('');
    setProgressStage('UPLOAD');
    setStep('ANALYZING');
    try {
      const id = await DiagnosisService.analyze(photo, null, onProgress);
      setDiagnosisId(id);
      const res = await DiagnosisService.getResult(id);
      handleAnalysisSuccess(res);
    } catch (error) {
      handleAnalysisFailure(error);
    } finally {
      setIsAnalyzing(false);
    }
  }

  /** 입력: 현재 분석 단계 / 처리: 진행 단계 강조 갱신 */
  function onProgress(stage) {
    if (stage) setProgressStage(stage);
  }

  /** 입력: 분석 결과 / 처리: result 저장 + RESULT로 변경 */
  function handleAnalysisSuccess(res) {
    setResult(res);
    setStep('RESULT');
  }

  /** (2학기) 오류 종류별 문구 + ANALYSIS_ERROR 팝업
   *  1학기에는 팝업 대신, 사진을 유지한 채 미리보기로 돌아가 안내 문구만 보여 줍니다.
   *  ("진단 시작"을 다시 누르면 재시도) */
  function handleAnalysisFailure(error) {
    if (error.name === 'AbortError') return; // 직접 취소한 경우는 오류로 보여 주지 않음
    setMessage(getAnalysisErrorText(error));
    setStep('PREVIEW');
  }
  /** (2학기) "재시도" */
  function retryAnalysis() {}
  /** (2학기) "종료" */
  function exitAnalysis() {}

  // ---- ③ 보관 · 종료 ----
  /** 입력: 식물 이름 글자 / 처리: plantName 저장 + 오류 문구 지움 */
  function onNameInput(value) {
    setPlantName(value);
    setNameError('');
  }

  /** "보관": ① isSaving이면 무시 ② validatePlantName() 검사 ③ PlantService.save(plantName, diagnosisId, photo, result)
   *  (서버가 사진과 결과도 함께 받으므로 photo, result가 추가되었습니다. 목업은 앞의 두 개만 사용)
   *  result는 서버에서 받은 원본 그대로 보냅니다. */
  async function onSave() {
    if (isSaving) return;
    const check = validatePlantName(plantName);
    if (!check.valid) {
      setNameError(check.message);
      return;
    }
    setIsSaving(true);
    setSaveError('');
    try {
      await PlantService.save(plantName.trim(), diagnosisId, photo, result);
      handleSaveSuccess();
    } catch (error) {
      handleSaveFailure(error);
    } finally {
      setIsSaving(false);
    }
  }

  /** step을 SAVED로 → "내 식물 보관함에 보관했습니다." */
  function handleSaveSuccess() {
    setStep('SAVED');
  }

  /** step을 SAVE_FAILED로 (결과와 입력한 이름은 그대로 두어 다시 보관 가능) */
  function handleSaveFailure(error) {
    if (error.code === ERROR_CODES.NETWORK || error.code === ERROR_CODES.TIMEOUT) {
      setSaveError('보관하지 못했습니다. 연결 상태를 확인하고 다시 보관해 주세요.');
    } else {
      setSaveError('보관하지 못했습니다. 진단 결과를 유지했습니다. 다시 보관해 주세요.');
    }
    setStep('SAVE_FAILED');
  }

  /** "내 식물 보관함": /library 로 이동 */
  function goLibrary() {
    navigate(LIBRARY_PATH);
  }

  /** "다른 식물 진단": 처음 카메라 화면으로 돌아가 새 초기 진단 시작 */
  function startNewDiagnosis() {
    setPhoto(null);
    setPhotoUrl(null);
    setDiagnosisId(null);
    setResult(null);
    setPlantName('');
    setNameError('');
    setSaveError('');
    setMessage('');
    setProgressStage(null);
    setStep('CAMERA');
    startCamera();
  }

  // 분석 단계 표시용: 지금 몇 번째 단계인지
  const stageIndex = ANALYSIS_STAGES.findIndex((s) => s.key === progressStage);

  return (
    <main className={step === 'SELECT' ? 'dx dx-wide' : 'dx'} data-mode={mode}>
      {/* SELECT: 진단 유형 선택 */}
      {step === 'SELECT' && (
        <section className="dx-select">
          <h1 className="dx-select-title">진단 유형 선택</h1>
          <p className="dx-select-sub">새로 등록하는 식물인지, 보관함의 기존 식물 재진단인지 선택해 주세요.</p>

          <div className="dx-select-grid">
            <article className="dx-type-card">
              <div className="dx-type-icon" aria-hidden="true">＋</div>
              <p className="dx-type-label">신규 식물</p>
              <h2 className="dx-type-title">식물 초기 진단</h2>
              <p className="dx-type-desc">처음 진단하는 식물입니다. 분석 후 식물 이름을 설정하여 보관함에 새롭게 등록합니다.</p>
              <button type="button" className="dx-btn dx-btn-primary dx-type-btn" onClick={startInitial}>
                초기 진단 시작
              </button>
            </article>

            <article className="dx-type-card">
              <div className="dx-type-icon dx-type-icon-blue" aria-hidden="true">▤</div>
              <p className="dx-type-label dx-type-label-blue">기존 보관 식물</p>
              <h2 className="dx-type-title">기존 식물 재진단</h2>
              <p className="dx-type-desc">보관함에 등록된 식물의 변화를 진단하고 점수 추이를 업데이트합니다.</p>

              {plantsStatus === 'LOADING' && <p className="dx-hint">보관함을 불러오는 중입니다…</p>}
              {plantsStatus === 'ERROR' && <p className="dx-error">보관함 목록을 불러오지 못했습니다.</p>}
              {plantsStatus === 'READY' && plants.length === 0 && <p className="dx-hint">보관한 식물이 없습니다.</p>}
              {plantsStatus === 'READY' && plants.length > 0 && (
                <ul className="dx-plant-list">
                  {plants.map((item) => (
                    <li key={item.id} className="dx-plant-row">
                      <div>
                        <strong className="dx-plant-name">{item.name}</strong>
                        <span className="dx-plant-meta">최근 진단 {toDashDate(item.latestDate)}</span>
                      </div>
                      <span className="dx-plant-score">종합 {toScoreText(item.latestScore)}</span>
                    </li>
                  ))}
                </ul>
              )}
              {/* (2학기) 목록에서 식물을 골라 재진단 시작 (mode = 'REDIAGNOSE') */}
            </article>
          </div>
        </section>
      )}

      {step !== 'SELECT' && (
        <header className="dx-header">
          {(step === 'CAMERA' || step === 'CAMERA_DENIED' || step === 'PREVIEW') && (
            <button type="button" className="dx-back" onClick={backToSelect} disabled={isAnalyzing}>
              ← 진단 유형 선택
            </button>
          )}
          <h1 className="dx-title">식물 진단</h1>
          <p className="dx-subtitle">사진 한 장으로 식물의 상태를 확인해 보세요.</p>
        </header>
      )}

      {/* CAMERA: video는 항상 화면에 두고 숨기기만 합니다. (재촬영 때 바로 카메라를 다시 연결하려고) */}
      <section className="dx-card" hidden={step !== 'CAMERA'}>
        <h2 className="dx-card-title">식물을 촬영해 주세요</h2>
        <p className="dx-hint">잎이 화면에 크게 보이도록 가까이서 찍으면 더 정확해요.</p>

        <div className="dx-viewport">
          <video ref={videoRef} className="dx-video" autoPlay playsInline muted onPlaying={() => setCameraReady(true)} />
          {!cameraReady && <div className="dx-viewport-overlay">카메라를 켜는 중입니다…</div>}
        </div>

        {message && step === 'CAMERA' && <p className="dx-error">{message}</p>}

        <div className="dx-actions">
          <button type="button" className="dx-btn dx-btn-primary" onClick={capture} disabled={!cameraReady}>
            촬영
          </button>
          <button type="button" className="dx-btn dx-btn-primary" disabled>
            진단 시작
          </button>
        </div>
      </section>

      {/* CAMERA_DENIED */}
      {step === 'CAMERA_DENIED' && (
        <section className="dx-card">
          <h2 className="dx-card-title">카메라를 사용할 수 없어요</h2>
          <p className="dx-error">{cameraMessage}</p>
          <div className="dx-actions">
            <button type="button" className="dx-btn dx-btn-primary" onClick={startCamera}>
              카메라 다시 열기
            </button>
          </div>
        </section>
      )}

      {/* PREVIEW */}
      {step === 'PREVIEW' && (
        <section className="dx-card">
          <h2 className="dx-card-title">사진을 확인해 주세요</h2>
          <p className="dx-hint">식물이 선명하게 보이면 진단을 시작하세요.</p>
          <div className="dx-viewport">
            {photoUrl && <img className="dx-photo" src={photoUrl} alt="진단할 식물 사진 미리보기" />}
          </div>
          {message && <p className="dx-error">{message}</p>}
          <div className="dx-actions">
            <button type="button" className="dx-btn dx-btn-secondary" onClick={retake} disabled={isAnalyzing}>
              재촬영
            </button>
            <button type="button" className="dx-btn dx-btn-primary" onClick={startAnalysis} disabled={isAnalyzing}>
              진단 시작
            </button>
          </div>
        </section>
      )}

      {/* ANALYZING: 다른 버튼 없음 */}
      {step === 'ANALYZING' && (
        <section className="dx-card">
          <h2 className="dx-card-title">분석 중입니다</h2>
          <p className="dx-hint">잠시만 기다려 주세요.</p>
          <div className="dx-spinner" />
          <ol className="dx-stages">
            {ANALYSIS_STAGES.map((stage, i) => {
              let state = 'todo';
              if (i < stageIndex) state = 'done';
              if (i === stageIndex) state = 'active';
              return (
                <li key={stage.key} className={`dx-stage dx-stage-${state}`}>
                  <span className="dx-stage-mark">{state === 'done' ? '✓' : i + 1}</span>
                  <span>{stage.label}</span>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {/* RESULT / SAVE_FAILED: 결과는 그대로 두고 보관 영역에 실패 문구만 추가 */}
      {(step === 'RESULT' || step === 'SAVE_FAILED') && (
        <>
          {/* 화면에는 변환한 값을, 보관 요청에는 원본 result를 사용 */}
          <DiagnosisResultView result={toViewResult(result)} />
          <section className="dx-card">
            <h2 className="dx-card-title">내 식물 보관함에 보관하기</h2>
            {step === 'SAVE_FAILED' && <p className="dx-error">{saveError}</p>}
            <label className="dx-label" htmlFor="dx-plant-name">식물 이름</label>
            <input
              id="dx-plant-name"
              className="dx-input"
              type="text"
              value={plantName}
              placeholder="예: 창가 바질"
              onChange={(e) => onNameInput(e.target.value)}
              disabled={isSaving}
            />
            {nameError && <p className="dx-error">{nameError}</p>}
            <div className="dx-actions">
              <button type="button" className="dx-btn dx-btn-primary" onClick={onSave} disabled={isSaving}>
                {isSaving ? '보관 중…' : '보관'}
              </button>
            </div>
          </section>
        </>
      )}

      {/* SAVED */}
      {step === 'SAVED' && (
        <section className="dx-card dx-center">
          <div className="dx-check">✓</div>
          <h2 className="dx-card-title">내 식물 보관함에 보관했습니다.</h2>
          <div className="dx-actions">
            <button type="button" className="dx-btn dx-btn-secondary" onClick={startNewDiagnosis}>
              다른 식물 진단
            </button>
            <button type="button" className="dx-btn dx-btn-primary" onClick={goLibrary}>
              내 식물 보관함
            </button>
          </div>
        </section>
      )}
    </main>
  );
}