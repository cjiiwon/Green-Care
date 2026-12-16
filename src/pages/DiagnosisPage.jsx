// 진단: 촬영 → 미리보기 → 분석 → 결과 → 보관까지 한 페이지에서 단계(step)만 바꿔 가며 보여 준다.
// mode: 'INITIAL'(초기 진단) / 'REDIAGNOSE'(재진단, 2학기). 1학기에는 INITIAL만 구현.
//
// step: CAMERA | CAMERA_DENIED | PREVIEW | ANALYZING | RESULT | SAVE_FAILED | SAVED
// (2학기: ANALYSIS_ERROR 분석 실패 팝업)
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AnalysisProgress from '../components/AnalysisProgress';
import DiagnosisResultView from '../components/DiagnosisResultView';
import PhotoFrame from '../components/PhotoFrame';
import { CameraIcon } from '../components/icons';
import { CameraController } from '../core/CameraController';
import { DiagnosisService } from '../services/DiagnosisService';
import { PlantService } from '../services/PlantService';
import { validatePlantName } from '../utils/validators';
import './DiagnosisPage.css';

export default function DiagnosisPage() {
  const navigate = useNavigate();
  const videoRef = useRef(null); // 카메라 영상을 보여 줄 <video>
  const [camera] = useState(() => new CameraController());

  // 기억하는 값
  const [mode] = useState('INITIAL');
  const [step, setStep] = useState('CAMERA');
  const [cameraReady, setCameraReady] = useState(false); // 카메라 영상이 나오는 중인지
  const [photo, setPhoto] = useState(null); // 찍은 사진(Blob)
  const [photoUrl, setPhotoUrl] = useState(null); // 미리보기용 임시 주소
  const [diagnosisId, setDiagnosisId] = useState(null); // 분석이 돌려준 진단 번호
  const [result, setResult] = useState(null);
  const [progressStage, setProgressStage] = useState(null); // 지금 분석 단계
  const [errorMessage, setErrorMessage] = useState(''); // 촬영·분석 오류 문구
  const [plantName, setPlantName] = useState('');
  const [nameError, setNameError] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // 화면을 떠날 때 최신 값을 알기 위한 표시들
  const photoUrlRef = useRef(null);
  photoUrlRef.current = photoUrl;
  const analyzingRef = useRef(false); // 빠르게 두 번 눌러도 한 번만 보내기
  const savingRef = useRef(false);

  /** mount(): 화면을 그리고 startCamera()를 호출한다.
   *  unmount(): 화면을 떠날 때 카메라를 끄고, 진행 중인 분석 요청을 취소하고, 미리보기 주소를 해제한다. */
  useEffect(() => {
    startCamera();
    return () => {
      camera.stop();
      DiagnosisService.cancel();
      if (photoUrlRef.current) URL.revokeObjectURL(photoUrlRef.current);
    };
  }, []);

  // ---- ① 시작 · 촬영 ----
  /** 카메라를 켠다. 성공하면 CAMERA, 못 켜면(권한 거부 등) CAMERA_DENIED
   *  ("카메라 권한이 필요합니다. 브라우저 설정에서 카메라 사용을 허용해 주세요." + "카메라 다시 열기") */
  async function startCamera() {
    setErrorMessage('');
    setCameraReady(false);
    setStep('CAMERA');
    try {
      await camera.start(videoRef.current);
      if (camera.isActive()) setCameraReady(true);
    } catch (error) {
      setStep('CAMERA_DENIED');
    }
  }

  /** "촬영" 클릭: 사진만 찍어 photo에 저장 → 카메라를 끄고 → 미리보기 주소를 만들어 PREVIEW로 */
  async function capture() {
    if (!cameraReady) return; // 카메라가 아직 안 켜졌으면 무시
    try {
      const blob = await camera.capture();
      camera.stop();
      setPhoto(blob);
      setPhotoUrl(URL.createObjectURL(blob));
      setCameraReady(false);
      setErrorMessage('');
      setStep('PREVIEW');
    } catch (error) {
      setErrorMessage('사진을 찍지 못했습니다. 다시 시도해 주세요.');
    }
  }

  /** "재촬영" 클릭(분석 중에는 비활성): photo와 미리보기 주소를 비우고 카메라를 다시 켠다 */
  function retake() {
    if (isAnalyzing) return;
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    setPhoto(null);
    setPhotoUrl(null);
    startCamera();
  }

  // ---- ② 분석 ----
  /** "진단 시작" 클릭
   *  ① photo가 없거나 이미 분석 중이면 무시 ② ANALYZING으로 변경
   *  ③ DiagnosisService.analyze(photo, plantId, onProgress) (plantId는 재진단(2학기)에서만)
   *  ④ onProgress로 진행 표시를 갱신 ⑤ 돌려받은 diagnosisId를 저장하고 getResult(diagnosisId)로 결과를 받는다 */
  async function startAnalysis() {
    if (!photo || analyzingRef.current) return;
    analyzingRef.current = true;
    setIsAnalyzing(true);
    setErrorMessage('');
    setProgressStage(null);
    setStep('ANALYZING');
    try {
      const id = await DiagnosisService.analyze(photo, null, onProgress);
      setDiagnosisId(id);
      const analysisResult = await DiagnosisService.getResult(id);
      handleAnalysisSuccess(analysisResult);
    } catch (error) {
      if (error?.name === 'AbortError') return; // 화면을 떠나며 취소한 경우: 아무것도 하지 않음
      handleAnalysisFailure(error);
    } finally {
      analyzingRef.current = false;
      setIsAnalyzing(false);
    }
  }

  /** 입력: 현재 분석 단계 / 처리: 진행 단계 표시를 갱신 */
  function onProgress(stage) {
    setProgressStage(stage);
  }

  /** 입력: 분석 결과 / 처리: result에 저장하고 RESULT로 바꾼다 */
  function handleAnalysisSuccess(analysisResult) {
    setResult(analysisResult);
    setStep('RESULT');
  }

  /** 분석 실패. (2학기: 오류 종류별 문구 + ANALYSIS_ERROR 팝업 "종료 / 재시도"로 교체)
   *  지금은 사진을 유지한 채 미리보기로 돌아가 안내 문구만 보여 준다. */
  function handleAnalysisFailure(error) {
    setErrorMessage('분석을 완료하지 못했습니다. 다시 시도해 주세요.');
    setStep('PREVIEW');
  }

  // ---- ③ 보관 · 종료 ----
  /** 입력: 식물 이름 글자 / 처리: plantName에 저장하고 오류 문구를 지운다 */
  function onNameInput(value) {
    setPlantName(value);
    setNameError('');
    if (step === 'SAVE_FAILED') setStep('RESULT');
  }

  /** "보관" 클릭
   *  ① 이미 보관 중이면 무시 ② validatePlantName()으로 이름 검사
   *  ③ PlantService.save(plantName, diagnosisId) (새 식물 등록 + 첫 기록) */
  async function onSave(event) {
    event.preventDefault();
    if (savingRef.current) return;
    const check = validatePlantName(plantName);
    if (!check.valid) {
      setNameError(check.message);
      return;
    }
    savingRef.current = true;
    setIsSaving(true);
    try {
      await PlantService.save(plantName.trim(), diagnosisId);
      handleSaveSuccess();
    } catch (error) {
      handleSaveFailure(error);
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  }

  /** step을 SAVED로 → "내 식물 보관함에 보관했습니다." */
  function handleSaveSuccess() {
    setStep('SAVED');
  }

  /** step을 SAVE_FAILED로 (결과와 입력한 이름은 그대로 두어 다시 보관할 수 있게 한다) */
  function handleSaveFailure(error) {
    setStep('SAVE_FAILED');
  }

  /** "내 식물 보관함" 클릭: 보관함 화면으로 이동 */
  function goLibrary() {
    navigate('/library');
  }

  /** "다른 식물 진단" 클릭: 진단 유형 선택 화면으로 이동한다 (화면을 떠나므로 카메라 등은 unmount에서 정리됨) */
  function startNewDiagnosis() {
    navigate('/diagnosis');
  }

  /** "← 식물 진단" 클릭: 진단 유형 선택 화면으로 돌아간다 */
  function goBack() {
    navigate('/diagnosis');
  }

  // ---- 화면 ----
  const showCamera = step === 'CAMERA' || step === 'CAMERA_DENIED';
  const showResult = step === 'RESULT' || step === 'SAVE_FAILED' || step === 'SAVED';
  const isPhotoStep = step === 'PREVIEW' || step === 'ANALYZING';

  let subtitle = null;
  if (step === 'PREVIEW') subtitle = '촬영한 사진을 확인하고, 괜찮다면 진단을 시작해주세요.';
  if (step === 'ANALYZING') subtitle = 'AI가 사진을 분석하고 있어요. 잠시만 기다려 주세요.';

  // 왼쪽 버튼(촬영 / 재촬영)의 모양
  let leftButtonClass = 'diag-btn--primary';
  if (isPhotoStep) leftButtonClass = 'diag-btn--outline';
  if (step === 'CAMERA_DENIED') leftButtonClass = 'diag-btn--ghost';

  return (
    <main className="diagnosis-page">
      <div className="diagnosis-page__inner">
        <button type="button" className="diagnosis-page__back" onClick={goBack}>
          <span aria-hidden="true">←</span> 식물 진단
        </button>
        <h1 className="diagnosis-page__title">식물 초기 진단</h1>
        {subtitle && <p className="diagnosis-page__subtitle">{subtitle}</p>}

        {/* 촬영 영역: <video>는 사라지지 않게 계속 두고, 촬영 단계가 아닐 때만 숨긴다.
            카메라 영상이 나오는 동안(cameraReady)은 점선 테두리를 없앤다 */}
        <div
          className={`capture-area${cameraReady ? ' capture-area--live' : ''}`}
          style={{ display: showCamera ? undefined : 'none' }}
        >
          <video ref={videoRef} className="capture-area__video" playsInline muted />
          <span className="capture-area__corner capture-area__corner--tl" />
          <span className="capture-area__corner capture-area__corner--tr" />
          <span className="capture-area__corner capture-area__corner--bl" />
          <span className="capture-area__corner capture-area__corner--br" />
          {!cameraReady && (
            <div className="capture-area__placeholder">
              <span className="capture-area__circle">
                <CameraIcon size={40} />
              </span>
              {step === 'CAMERA_DENIED' ? (
                <>
                  <p className="capture-area__denied">
                    카메라 권한이 필요합니다. 브라우저 설정에서 카메라 사용을 허용해 주세요.
                  </p>
                  <button type="button" className="diag-btn diag-btn--ghost" onClick={startCamera}>
                    카메라 다시 열기
                  </button>
                </>
              ) : (
                <span className="capture-area__label">사진 촬영하여 업로드</span>
              )}
            </div>
          )}
        </div>

        {isPhotoStep && <PhotoFrame src={photoUrl} />}

        {/* 촬영 / 미리보기 / 분석 중 버튼 */}
        {!showResult && (
          <>
            <div className="diag-actions">
              <button
                type="button"
                className={`diag-btn ${leftButtonClass}`}
                disabled={step === 'ANALYZING' || step === 'CAMERA_DENIED'}
                onClick={showCamera ? capture : retake}
              >
                {isPhotoStep ? '재촬영' : '촬영'}
              </button>
              <button
                type="button"
                className="diag-btn diag-btn--primary"
                disabled={step !== 'PREVIEW'}
                onClick={startAnalysis}
              >
                {step === 'ANALYZING' ? '분석 중' : '진단 시작'}
              </button>
            </div>
            {errorMessage && (
              <p className="diag-error" role="alert">
                {errorMessage}
              </p>
            )}
          </>
        )}

        {step === 'ANALYZING' && <AnalysisProgress currentStage={progressStage} />}

        {/* 결과 · 보관 */}
        {showResult && (
          <>
            <PhotoFrame src={photoUrl} />
            <hr className="diag-divider" />
            <DiagnosisResultView result={result} />
            <hr className="diag-divider" />

            {step === 'SAVED' ? (
              <>
                <p className="save-done" role="status">
                  내 식물 보관함에 보관했습니다.
                </p>
                <div className="diag-actions">
                  <button type="button" className="diag-btn diag-btn--primary" onClick={goLibrary}>
                    내 식물 보관함
                  </button>
                  <button type="button" className="diag-btn diag-btn--outline" onClick={startNewDiagnosis}>
                    다른 식물 진단
                  </button>
                </div>
              </>
            ) : (
              <form className="save-form" onSubmit={onSave} noValidate>
                <label className="save-form__label" htmlFor="plant-name">
                  식물 이름
                </label>
                <div className="save-form__row">
                  <input
                    id="plant-name"
                    className="save-form__input"
                    type="text"
                    value={plantName}
                    disabled={isSaving}
                    onChange={(e) => onNameInput(e.target.value)}
                  />
                  <button type="submit" className="diag-btn diag-btn--primary" disabled={isSaving}>
                    {isSaving ? '보관 중...' : '보관'}
                  </button>
                </div>
                {(nameError || step === 'SAVE_FAILED') && (
                  <p className="diag-error" role="alert">
                    {nameError || '보관하지 못했습니다. 진단 결과를 유지했습니다. 다시 보관해 주세요.'}
                  </p>
                )}
              </form>
            )}
          </>
        )}
      </div>
    </main>
  );
}
