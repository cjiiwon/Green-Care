// 식물 보관 / 보관함 조회 요청
import { ApiClient } from '../core/ApiClient';
import { ApiError, ERROR_CODES } from '../core/ApiError';
import { USE_MOCK } from './config';
import { db, mockMode, newId, sleep } from './mock/mockDb';

// 목록에 보여 줄 요약 정보만 뽑는다. (기록 목록은 getHistory에서)
function toSummary(plant) {
  const { id, name, lastDiagnosedAt, score, shared } = plant;
  return { id, name, lastDiagnosedAt, score, shared };
}

export const PlantService = {
  /**
   * 입력: 식물 이름, diagnosisId
   * 처리: 식물 새로 등록 + 첫 기록 저장
   * 출력: PlantSummary { id, name, lastDiagnosedAt, score, shared }
   *
   * [mock] 식물 이름을 "실패"로 적으면 SERVER 오류 (보관 실패 화면 테스트용)
   */
  async save(name, diagnosisId) {
    if (USE_MOCK) {
      await sleep(500);
      if (name === '실패') throw new ApiError(ERROR_CODES.SERVER);
      const diagnosis = db.diagnoses[diagnosisId];
      if (!diagnosis) throw new ApiError(ERROR_CODES.NOT_FOUND);
      const plant = {
        id: newId('plant'),
        name,
        lastDiagnosedAt: diagnosis.createdAt,
        score: diagnosis.score,
        shared: false,
        records: [
          {
            id: diagnosis.id,
            date: diagnosis.createdAt,
            disease: diagnosis.disease,
            score: diagnosis.score,
            result: diagnosis,
          },
        ],
      };
      db.plants.push(plant);
      return toSummary(plant);
    }
    // TODO: 주소와 보내는 항목 이름은 API 명세에 맞게 수정
    return ApiClient.post('/plants', { name, diagnosisId });
  },

  /**
   * 입력: 없음
   * 출력: PlantSummary 배열 (이름, 최근 진단일, 종합 점수, 공유 여부)
   *
   * [mock] 처음에는 "창가 감자", "베란다 감자" 2개.
   *        화면 확인용: 주소 뒤에 ?mock=slow / ?mock=fail-list / ?mock=empty (mock/mockDb.js 설명 참고)
   */
  async list() {
    if (USE_MOCK) {
      const mode = mockMode();
      await sleep(mode === 'slow' ? 4000 : 400);
      if (mode === 'fail-list') throw new ApiError(ERROR_CODES.NETWORK);
      if (mode === 'empty') return [];
      return db.plants.map(toSummary);
    }
    // TODO: 주소는 API 명세에 맞게 수정
    return ApiClient.get('/plants');
  },

  /**
   * 입력: 식물 번호
   * 출력: PlantHistory { plantId, name, records: [{ id, date, disease, score, result }] } (최근 기록이 맨 앞)
   *
   * [mock] 화면 확인용: ?mock=fail-history 를 붙이면 실패한다.
   */
  async getHistory(plantId) {
    if (USE_MOCK) {
      await sleep(400);
      if (mockMode() === 'fail-history') throw new ApiError(ERROR_CODES.NETWORK);
      const plant = db.plants.find((p) => p.id === plantId);
      if (!plant) throw new ApiError(ERROR_CODES.NOT_FOUND);
      return { plantId: plant.id, name: plant.name, records: plant.records };
    }
    // TODO: 주소는 API 명세에 맞게 수정
    return ApiClient.get(`/plants/${plantId}/history`);
  },

  // ---- 2학기 구현 ----
  /** (2학기) 재진단 결과를 기존 식물 기록에 추가 */
  async addRecord(plantId, diagnosisId) {},
  /** (2학기) 선택한 식물 한 개 조회 */
  async getPlant(plantId) {},
  /** (2학기) 공유 허용 여부 변경 */
  async setShared(plantId, shared) {},
  /** (2학기) 식물 이름 변경 */
  async rename(plantId, name) {},
  /** (2학기) 식물 + 모든 기록 삭제 */
  async remove(plantId) {},
};
