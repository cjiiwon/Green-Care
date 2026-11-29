// 로그인/회원가입 요청을 서버에 보내는 코드 (판단은 백엔드가 한다)
// API 명세: https://plant-diagnosis-docs.vercel.app/
import { ApiClient } from '../core/ApiClient';
import { ApiError, ERROR_CODES } from '../core/ApiError';
import { USE_MOCK } from './config';
import { db, sleep, toMember } from './mock/mockDb';

export const AuthService = {
  /**
   * 입력: 아이디, 비밀번호
   * 출력: 성공 → 회원 정보 / 실패 → ApiError(WRONG_CREDENTIALS, NETWORK 등)
   *
   * [mock] 기본 계정 plant01 / password1234567 (회원가입으로 만든 계정도 가능)
   *        오류 화면 테스트: 아이디에 neterr → NETWORK, servererr → SERVER
   */
  async login(id, pw) {
    if (USE_MOCK) {
      await sleep(500);
      if (id === 'neterr') throw new ApiError(ERROR_CODES.NETWORK);
      if (id === 'servererr') throw new ApiError(ERROR_CODES.SERVER);
      const user = db.users.find((u) => u.id === id && u.password === pw);
      if (!user) throw new ApiError(ERROR_CODES.WRONG_CREDENTIALS);
      return toMember(user);
    }
    // TODO: 주소와 보내는 항목 이름은 API 명세에 맞게 수정
    return ApiClient.post('/auth/login', { id, password: pw });
  },

  /** (2학기) 서버에 로그아웃 요청 */
  async logout() {
    // TODO
  },

  /**
   * 입력: 가입 입력값(form), 이메일 인증 확인 값(verificationToken)
   * 출력: 성공 → 완료 / 실패 → ApiError(DUPLICATE 등)
   *
   * [mock] 아이디가 plant01이거나 이메일이 plant01@test.com 이면 DUPLICATE
   */
  async signup(form, verificationToken) {
    if (USE_MOCK) {
      await sleep(600);
      if (!verificationToken) throw new ApiError(ERROR_CODES.INVALID_CODE);
      if (db.users.some((u) => u.id === form.id || u.email === form.email)) {
        throw new ApiError(ERROR_CODES.DUPLICATE);
      }
      db.users.push({
        id: form.id,
        password: form.password,
        nickname: form.nickname,
        name: form.name,
        phone: form.phone,
        email: form.email,
      });
      return;
    }
    // TODO: 주소와 보내는 항목 이름은 API 명세에 맞게 수정
    return ApiClient.post('/auth/signup', { ...form, verificationToken });
  },
};
