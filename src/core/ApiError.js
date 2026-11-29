// 오류 종류를 구분하는 클래스
export const ERROR_CODES = {
  NETWORK: 'NETWORK',
  TIMEOUT: 'TIMEOUT',
  UNAUTHORIZED: 'UNAUTHORIZED',
  WRONG_CREDENTIALS: 'WRONG_CREDENTIALS',
  DUPLICATE: 'DUPLICATE',
  INVALID_CODE: 'INVALID_CODE',
  CODE_EXPIRED: 'CODE_EXPIRED',
  NOT_FOUND: 'NOT_FOUND',
  RESULT_INVALID: 'RESULT_INVALID', // 분석 결과 검증 실패
  SERVER: 'SERVER',
};

export class ApiError extends Error {
  constructor(code, message = '') {
    super(message);
    this.name = 'ApiError';
    this.code = code; // ERROR_CODES 중 하나
  }
}
