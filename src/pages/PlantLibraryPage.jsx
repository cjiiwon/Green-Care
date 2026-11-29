// 보관함: 보관한 식물 목록 + 식물 선택 시 지난 진단 결과 보기
// (2학기: 공유 허용, 이름 변경, 삭제, 점수 그래프, 재진단 시작)
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PlantCard from '../components/PlantCard';
import StateView from '../components/StateView';
import DiagnosisResultView from '../components/DiagnosisResultView';
import { PlantService } from '../services/PlantService';

// step: LOADING | ERROR | EMPTY | LIST | DETAIL

export default function PlantLibraryPage() {
  const navigate = useNavigate();

  // 기억하는 값
  const [step, setStep] = useState('LOADING');
  const [plants, setPlants] = useState([]);
  const [selectedPlantId, setSelectedPlantId] = useState(null);
  const [history, setHistory] = useState([]);
  const [selectedRecordId, setSelectedRecordId] = useState(null);
  // (2학기) modal(NONE/RENAME/DELETE), targetPlantId

  // ---- ① 목록 조회 ----
  /** mount()/load(): step을 LOADING으로 + PlantService.list() 호출 */
  useEffect(() => {
    // TODO: load()
  }, []);
  async function load() {
    // TODO
  }
  /** 입력: 식물 목록 / 비어 있으면 EMPTY("보관한 식물이 없습니다...") + "식물 진단" 버튼, 아니면 LIST */
  function handleLoadSuccess(list) {
    // TODO
  }
  /** ERROR: "목록을 불러오지 못했습니다. 연결 상태를 확인하고 다시 시도해 주세요." + "다시 불러오기" */
  function handleLoadFailure(error) {
    // TODO
  }
  /** "식물 진단": /diagnosis */
  function goDiagnosis() {
    // TODO
  }
  /** "← 기본 화면": /home */
  function goBack() {
    // TODO
  }

  // ---- ② 식물 선택 · 지난 진단 결과 보기 ----
  /** 카드 클릭: selectedPlantId 저장 + PlantService.getHistory(plantId) */
  async function onSelectPlant(plantId) {
    // TODO
  }
  /** DETAIL로 변경 + 지난 진단 결과 목록(날짜 · 질병 추정 · 점수) + 가장 최근 기록 상세 */
  function handleHistorySuccess(hist) {
    // TODO
  }
  /** 상세 영역에 오류 안내 + 다시 불러오기 */
  function handleHistoryFailure(error) {
    // TODO
  }
  /** 기록 한 줄 클릭: selectedRecordId 변경 → DiagnosisResultView로 그 기록 표시 */
  function onSelectRecord(recordId) {
    // TODO
  }

  // ---- (2학기) 재진단 / 공유 / 이름 변경 / 삭제 ----
  // onClickRediagnose, onToggleShare, openRename, submitRename, openDelete, confirmDelete ...

  return <main>PlantLibraryPage{/* TODO: step에 따라 StateView / 목록(PlantCard) / 상세 */}</main>;
}
