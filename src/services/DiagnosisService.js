// 사진 분석 요청
import { ApiClient } from '../core/ApiClient';
import { ApiError, ERROR_CODES } from '../core/ApiError';
import { USE_MOCK } from './config';
import { db, newId, SAMPLE_RESULTS, sleep, today } from './mock/mockDb';

/** 분석 진행 단계 (onProgress로 key가 넘어오고, label은 화면에 보여 줄 글자) */
export const ANALYSIS_STAGES = [
  { key: 'UPLOAD', label: '업로드' },
  { key: 'PREPROCESS', label: '전처리' },
  { key: 'ANALYZE', label: 'AI 분석' },
  { key: 'RESULT', label: '결과 생성' },
];

let controller = null; // 진행 중인 분석을 취소하기 위한 장치
let sampleIndex = 0;

export const DiagnosisService = {
  /**
   * 입력: 사진(Blob), plantId((2학기) 재진단 모드만), onProgress(단계가 바뀔 때 실행할 함수)
   * 처리: 사진을 서버에 보내 분석 요청. 단계가 바뀔 때마다 onProgress(단계 key) 호출
   * 출력: diagnosisId (String)
   * 취소되면 AbortError가 발생한다. (화면에서는 오류로 보여 주지 말고 무시)
   *
   * [mock] 단계마다 0.7초씩, 총 약 3초. 샘플 결과 2개를 번갈아 돌려줌.
   */
  async analyze(photo, plantId, onProgress) {
    controller = new AbortController();
    const { signal } = controller;

    if (USE_MOCK) {
      for (const stage of ANALYSIS_STAGES) {
        onProgress?.(stage.key);
        await sleep(700, signal);
      }
      const diagnosisId = newId('diag');
      const sample = SAMPLE_RESULTS[sampleIndex % SAMPLE_RESULTS.length];
      sampleIndex += 1;
      db.diagnoses[diagnosisId] = { ...sample, id: diagnosisId, createdAt: today() };
      return diagnosisId;
    }

    // TODO: 주소, 보내는 항목 이름, 진행 단계를 받는 방식(응답/폴링 등)은 API 명세에 맞게 수정
    onProgress?.('UPLOAD');
    const form = new FormData();
    form.append('photo', photo);
    if (plantId) form.append('plantId', plantId);
    const res = await ApiClient.post('/diagnoses', form, { timeout: 60000, signal });
    return res.diagnosisId;
  },

  /**
   * 입력: diagnosisId
   * 출력: 진단 결과(DiagnosisResult). (previousScore는 2학기)
   */
  async getResult(diagnosisId) {
    if (USE_MOCK) {
      await sleep(300);
      const result = db.diagnoses[diagnosisId];
      if (!result) throw new ApiError(ERROR_CODES.NOT_FOUND);
      return result;
    }
    // TODO: 주소는 API 명세에 맞게 수정
    return ApiClient.get(`/diagnoses/${diagnosisId}`);
  },

  /** 처리: 진행 중인 분석 요청 취소 */
  cancel() {
    controller?.abort();
    controller = null;
  },
};
