// EmailVerifier (이메일 인증) — 상태를 가지는 로직이라 훅으로 만든다.
// 인증번호 받기와 확인을 맡는다. 회원가입에서 쓰고, 나중에 아이디 찾기 등에서도 재사용.
// 사용: const emailVerifier = useEmailVerifier('SIGNUP');   (회원가입 용도는 'SIGNUP')
import { useState } from 'react';
import { ERROR_CODES } from '../core/ApiError';
import { EmailVerificationService } from '../services/EmailVerificationService';

export function useEmailVerifier(purpose) {
  // 기억하는 값
  const [email, setEmail] = useState('');
  const [state, setState] = useState('IDLE'); // IDLE | CODE_SENT | VERIFIED | ERROR
  const [errorMessage, setErrorMessage] = useState('');
  const [token, setToken] = useState(null);

  /** 처리: email, state, token, errorMessage를 처음 값으로 되돌린다. */
  function reset() {
    setEmail('');
    setState('IDLE');
    setErrorMessage('');
    setToken(null);
  }

  /** 오류 문구만 지운다. (사용자가 다시 입력하기 시작할 때) */
  function clearError() {
    setErrorMessage('');
  }

  /** 입력: 이메일
   *  처리: 이미 인증이 끝난 상태였다면 먼저 reset()한 뒤, email에 저장하고 서버에 인증번호 발송 요청.
   *        성공하면 state를 CODE_SENT로 바꾼다.
   *  출력: 성공 true / 실패 false */
  async function requestCode(newEmail) {
    if (state === 'VERIFIED') reset();
    setEmail(newEmail);
    setToken(null);
    setErrorMessage('');
    try {
      await EmailVerificationService.sendCode(newEmail, purpose);
      setState('CODE_SENT');
      return true;
    } catch (error) {
      setErrorMessage('인증번호를 보내지 못했습니다. 다시 시도해 주세요.');
      setState('ERROR');
      return false;
    }
  }

  /** 입력: 인증번호
   *  처리: 저장해 둔 email과 입력한 인증번호로 EmailVerificationService.confirmCode(email, code)를 호출.
   *        성공하면 VERIFIED + token 저장.
   *        번호가 틀리면 "인증번호가 일치하지 않습니다.", 시간이 지났으면 "인증번호가 만료되었습니다. 새 번호를 받아 주세요."
   *        를 errorMessage에 저장하고 ERROR로 바꾼다.
   *  출력: 성공 true / 실패 false */
  async function confirm(code) {
    try {
      const newToken = await EmailVerificationService.confirmCode(email, code);
      setToken(newToken);
      setErrorMessage('');
      setState('VERIFIED');
      return true;
    } catch (error) {
      let message;
      if (error?.code === ERROR_CODES.INVALID_CODE) {
        message = '인증번호가 일치하지 않습니다.';
      } else if (error?.code === ERROR_CODES.CODE_EXPIRED) {
        message = '인증번호가 만료되었습니다. 새 번호를 받아 주세요.';
      } else {
        message = '인증을 처리하지 못했습니다. 다시 시도해 주세요.';
      }
      setErrorMessage(message);
      setState('ERROR');
      return false;
    }
  }

  /** 출력: state가 VERIFIED인지 */
  function isVerified() {
    return state === 'VERIFIED';
  }

  /** 출력: 저장된 확인 값(token) 또는 null */
  function getToken() {
    return token;
  }

  return { email, state, errorMessage, requestCode, confirm, reset, clearError, isVerified, getToken };
}
