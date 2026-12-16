// 로그인: 아이디와 비밀번호를 받아 로그인을 처리한다.
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PasswordField from '../components/PasswordField';
import { AuthService } from '../services/AuthService';
import { SessionStore } from '../core/SessionStore';
import './LoginPage.css';

export default function LoginPage() {
  const navigate = useNavigate();

  // 기억하는 값
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  

  // 빠르게 두 번 눌러도 요청이 한 번만 가도록 하는 표시 (state는 다음 화면 갱신 뒤에야 바뀌어서 따로 둔다)
  const submittingRef = useRef(false);

  /** 입력: 아이디 글자 / 처리: id에 저장 + 표시 중이던 오류 문구 지움 */
  function onIdInput(value) {
    setId(value);
    clearError();
  }

  /** 입력: 비밀번호 글자 / 처리: password에 저장 + 오류 문구 지움 */
  function onPasswordInput(value) {
    setPassword(value);
    clearError();
  }

  /** 처리: 아이디/비밀번호가 비었는지 확인
   *  출력: 통과 true / 비어 있으면 false + "아이디와 비밀번호를 입력해 주세요" 안내 */
  function validateForm() {
    if (id.trim() === '' || password === '') {
      showError('아이디와 비밀번호를 입력해 주세요');
      return false;
    }
    return true;
  }

  /** "로그인" 클릭(또는 Enter)
   *  ① 이미 보내는 중이면 무시 ② validateForm() 실패 시 중단 ③ isSubmitting=true
   *  ④ AuthService.login(id, password) ⑤ 응답에 따라 성공/실패 함수 호출 후 isSubmitting=false */
  async function onSubmit(event) {
    event.preventDefault(); // 폼 기본 동작(페이지 새로고침) 막기
    if (submittingRef.current) return;
    if (!validateForm()) return;

    submittingRef.current = true;
    setIsSubmitting(true);
    try {
      
      const member = await AuthService.login(id.trim(), password);
      handleLoginSuccess(member);
    } catch (error) {
      handleLoginFailure(error);
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  /** "← 메인 화면으로 돌아가기" 클릭: 첫 화면으로 이동 */
  function goMain() {
    navigate('/');
  }

  /** "회원가입" 링크: 회원가입 화면으로 이동 */
  function goSignup() {
    navigate('/signup');
  }

  /** (2학기) 아이디 찾기 화면으로 이동 */
  function goFindId() {}

  /** (2학기) 비밀번호 찾기 화면으로 이동 */
  function goFindPassword() {}

  /** 입력: 서버가 준 회원 정보 / 처리: SessionStore.setMember(member) → 기본 화면으로 이동 */
  function handleLoginSuccess(member) {
    SessionStore.setMember(member);
    navigate('/home', { replace: true });
  }

  /** 입력: 오류(error.code)
   *  WRONG_CREDENTIALS → "아이디 또는 비밀번호가 올바르지 않습니다."
   *  NETWORK·TIMEOUT·SERVER → "연결 상태를 확인하고 다시 시도해 주세요" 같은 별도 문구
   *  비밀번호 칸은 비우고 아이디는 남겨 둔다. */
  function handleLoginFailure(error) {
    const code = error?.code;
    let message;
    if (code === ERROR_CODES.WRONG_CREDENTIALS || code === ERROR_CODES.UNAUTHORIZED) {
      message = '아이디 또는 비밀번호가 올바르지 않습니다.';
    } else if ([ERROR_CODES.NETWORK, ERROR_CODES.TIMEOUT, ERROR_CODES.SERVER].includes(code)) {
      message = '연결 상태를 확인하고 다시 시도해 주세요.';
    } else {
      message = '로그인을 처리하지 못했습니다. 다시 시도해 주세요.';
    }
    setPassword('');
    showError(message);
  }

  /** 입력: 오류 문구 / 처리: errorMessage에 저장하고 화면의 오류 자리에 표시 */
  function showError(message) {
    setErrorMessage(message);
  }

  /** errorMessage를 비운다 */
  function clearError() {
    setErrorMessage('');
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <button type="button" className="login-card__back" onClick={goMain}>
          <span aria-hidden="true">←</span> 메인 화면으로 돌아가기
        </button>

        <h1 className="login-card__title">로그인</h1>
        <p className="login-card__desc">Green Care 서비스를 이용하기 위해 계정 정보를 입력하세요.</p>

        <form className="login-form" onSubmit={onSubmit} noValidate>
          <div className="login-form__field">
            <label className="login-form__label" htmlFor="login-id">
              아이디
            </label>
            <input
              id="login-id"
              className="login-form__input"
              type="text"
              value={id}
              placeholder="아이디 입력"
              autoComplete="username"
              disabled={isSubmitting}
              onChange={(e) => onIdInput(e.target.value)}
            />
          </div>

          <div className="login-form__field">
            <label className="login-form__label" htmlFor="login-password">
              비밀번호
            </label>
            <PasswordField
              id="login-password"
              value={password}
              onChange={onPasswordInput}
              disabled={isSubmitting}
            />
          </div>

          {errorMessage && (
            <p className="login-form__error" role="alert">
              {errorMessage}
            </p>
          )}

          
          <button type="submit" className="login-form__submit" disabled={isSubmitting}>
            {isSubmitting ? '로그인 중...' : '로그인'}
          </button>
        </form>

        <div className="login-card__links">
          <button type="button" className="login-card__signup" onClick={goSignup}>
            회원가입
          </button>
          <div className="login-card__find">
            <button type="button" disabled title="2학기에 구현됩니다" onClick={goFindId}>
              아이디 찾기
            </button>
            <span aria-hidden="true">·</span>
            <button type="button" disabled title="2학기에 구현됩니다" onClick={goFindPassword}>
              비밀번호 찾기
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
