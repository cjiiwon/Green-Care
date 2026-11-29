// 진단: 촬영 · 미리보기 · 재촬영 · 분석 · 결과 · 보관
// mode: 'INITIAL'(초기 진단) / 'REDIAGNOSE'(재진단, 2학기). 1학기에는 INITIAL만 구현.
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DiagnosisResultView from '../components/DiagnosisResultView';
import { CameraController, CameraPermissionError } from '../core/CameraController';
import { DiagnosisService } from '../services/DiagnosisService';
import { PlantService } from '../services/PlantService';
import { validatePlantName } from '../utils/validators';

// step: CAMERA | PREVIEW | CAMERA_DENIED | ANALYZING | RESULT | SAVE_FAILED | SAVED
// (2학기: ANALYSIS_ERROR 분석 실패 팝업)

export default function DiagnosisPage() {
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const cameraRef = useRef(new CameraController());

  // 기억하는 값
  const [mode] = useState('INITIAL');
  const [step, setStep] = useState('CAMERA');
  const [photo, setPhoto] = useState(null);
  const [photoUrl, setPhotoUrl] = useState(null); // 미리보기용 임시 주소
  const [diagnosisId, setDiagnosisId] = useState(null);
  const [result, setResult] = useState(null);
  const [plantName, setPlantName] = useState('');
  const [nameError, setNameError] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [progressStage, setProgressStage] = useState(null); // 업로드 → 전처리 → AI 분석 → 결과 생성

  // mount(): 화면을 그리고 startCamera() 호출
  // unmount(): 카메라 끄기, 진행 중 분석 취소(DiagnosisService.cancel()), 미리보기 주소 해제
  useEffect(() => {
    // TODO: startCamera()
    return () => {
      // TODO: unmount 정리
    };
  }, []);

  // ---- ① 시작 · 촬영 ----
  /** 처리: CameraController.start() → 성공 CAMERA / CameraPermissionError면 CAMERA_DENIED
   *  ("카메라 권한이 필요합니다. 브라우저 설정에서 카메라 사용을 허용해 주세요." + "카메라 다시 열기") */
  async function startCamera() {
    // TODO
  }
  /** "촬영": capture()로 사진만 찍어 photo 저장 → stop()으로 카메라 끔 → 미리보기 주소 생성 → PREVIEW */
  async function capture() {
    // TODO
  }
  /** "재촬영"(분석 중 비활성): photo와 미리보기 주소 비우고 startCamera() 다시 호출 */
  function retake() {
    // TODO
  }

  // ---- ② 분석 ----
  /** "진단 시작": ① photo 없거나 isAnalyzing이면 무시 ② ANALYZING ③ DiagnosisService.analyze(photo, null, onProgress)
   *  ④ onProgress로 진행 표시 갱신 ⑤ diagnosisId 저장 → DiagnosisService.getResult(diagnosisId) → 성공/실패 함수 */
  async function startAnalysis() {
    // TODO
  }
  /** 입력: 현재 분석 단계 / 처리: 진행 단계 강조 갱신 */
  function onProgress(stage) {
    // TODO
  }
  /** 입력: 분석 결과 / 처리: result 저장 + RESULT로 변경 */
  function handleAnalysisSuccess(res) {
    // TODO
  }
  /** (2학기) 오류 종류별 문구 + ANALYSIS_ERROR 팝업 */
  function handleAnalysisFailure(error) {}
  /** (2학기) "재시도" */
  function retryAnalysis() {}
  /** (2학기) "종료" */
  function exitAnalysis() {}

  // ---- ③ 보관 · 종료 ----
  /** 입력: 식물 이름 글자 / 처리: plantName 저장 + 오류 문구 지움 */
  function onNameInput(value) {
    // TODO
  }
  /** "보관": ① isSaving이면 무시 ② validatePlantName() 검사 ③ PlantService.save(plantName, diagnosisId) */
  async function onSave() {
    // TODO
  }
  /** step을 SAVED로 → "내 식물 보관함에 보관했습니다." */
  function handleSaveSuccess() {
    // TODO
  }
  /** step을 SAVE_FAILED로 (결과와 입력한 이름은 그대로 두어 다시 보관 가능) */
  function handleSaveFailure(error) {
    // TODO
  }
  /** "내 식물 보관함": /library 로 이동 */
  function goLibrary() {
    // TODO
  }
  /** "다른 식물 진단": 처음 카메라 화면으로 돌아가 새 초기 진단 시작 */
  function startNewDiagnosis() {
    // TODO
  }

  return (
    <main>
      DiagnosisPage
      {/* TODO: step에 따라 화면 전환 (CAMERA / PREVIEW / CAMERA_DENIED / ANALYZING / RESULT / SAVE_FAILED / SAVED) */}
    </main>
  );
}
