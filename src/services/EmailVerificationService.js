// 이메일 인증번호 발송/확인 요청
import { ApiClient } from '../core/ApiClient';
import { ApiError, ERROR_CODES } from '../core/ApiError';
import { USE_MOCK } from './config';
import { sleep } from './mock/mockDb';

export const EmailVerificationService = {
  /**
   * 입력: 이메일, 용도(회원가입은 'SIGNUP'), 추가 정보
   * 출력: 완료
   *
   * [mock] 항상 성공 (인증번호는 아래 confirmCode 참고)
   */
  async sendCode(email, purpose, extra) {
    if (USE_MOCK) {
      await sleep(400);
      return;
    }
    // TODO: 주소와 보내는 항목 이름은 API 명세에 맞게 수정
    return ApiClient.post('/email-verification/send', { email, purpose, ...extra });
  },

  /**
   * 입력: 이메일, 인증번호
   * 출력: 성공 → 인증 확인 값(token) / 실패 → INVALID_CODE(불일치), CODE_EXPIRED(만료)
   *
   * [mock] 123456 → 성공, 000000 → 만료, 그 밖의 번호 → 불일치
   */
  async confirmCode(email, code) {
    if (USE_MOCK) {
      await sleep(400);
      if (code === '123456') return `mock-token-${email}`;
      if (code === '000000') throw new ApiError(ERROR_CODES.CODE_EXPIRED);
      throw new ApiError(ERROR_CODES.INVALID_CODE);
    }
    // TODO: 주소, 보내는 항목, 돌려받는 token 항목 이름은 API 명세에 맞게 수정
    const res = await ApiClient.post('/email-verification/confirm', { email, code });
    return res.token;
  },
};
