// 회원가입: 정보 입력, 이메일 인증, 가입 요청을 처리한다.
// (약관 동의 화면은 2학기에 구현 → 지금은 "회원 정보 입력" 화면만 있다)
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PasswordField from '../components/PasswordField';
import { useEmailVerifier } from '../hooks/useEmailVerifier';
import { AuthService } from '../services/AuthService';
import { ERROR_CODES } from '../core/ApiError';
import {
  validateEmail,
  validateLoginId,
  validateName,
  validateNickname,
  validatePassword,
  validatePasswordMatch as checkPasswordMatch,
  validatePhone,
  validateVerificationCode,
} from '../utils/validators';
import './SignupPage.css';

const EMPTY_FORM = {
  id: '',
  password: '',
  passwordConfirm: '',
  nickname: '',
  name: '',
  phone: '',
  email: '',
};
const FIELDS = Object.keys(EMPTY_FORM);

// 항목 하나를 검사한다. (입력칸을 벗어날 때, 가입 버튼을 누를 때 같이 사용)
// 출력: { valid, message }
function checkField(field, form) {
  switch (field) {
    case 'id':
      return validateLoginId(form.id);
    case 'password':
      return validatePassword(form.password);
    case 'passwordConfirm':
      if (form.passwordConfirm === '') return { valid: false, message: '비밀번호를 한 번 더 입력해 주세요.' };
      return checkPasswordMatch(form.password, form.passwordConfirm);
    case 'nickname':
      return validateNickname(form.nickname);
    case 'name':
      return validateName(form.name);
    case 'phone':
      return validatePhone(form.phone);
    case 'email':
      return validateEmail(form.email);
    default:
      return { valid: true, message: '' };
  }
}

// 라벨 + 입력칸 + 안내(hint) / 오류(error) 한 묶음
function Field({ id, label, hint, error, children }) {
  return (
    <div className="signup-field">
      <label className="signup-field__label" htmlFor={id}>
        {label}
      </label>
      {children}
      {error ? (
        <p className="signup-field__error" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="signup-field__hint">{hint}</p>
      ) : null}
    </div>
  );
}

export default function SignupPage() {
  const navigate = useNavigate();
  const emailVerifier = useEmailVerifier('SIGNUP');

  // 기억하는 값
  const [form, setForm] = useState(EMPTY_FORM); // 아이디, 비밀번호, 비밀번호 확인, 닉네임, 이름, 전화번호, 이메일
  const [code, setCode] = useState(''); // 이메일로 받은 인증번호 입력값
  const [fieldErrors, setFieldErrors] = useState({}); // 항목별 오류 문구
  const [step, setStep] = useState('INPUT'); // INPUT | ERROR | DONE
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [isConfirmingCode, setIsConfirmingCode] = useState(false);

  // 빠르게 두 번 눌러도 가입 요청이 한 번만 가도록 하는 표시
  const submittingRef = useRef(false);

  const verified = emailVerifier.isVerified();

  // mount(): 화면을 그리고 입력칸을 비운다 → useState의 처음 값(빈 값)으로 이미 비어 있다.

  // ---- 오류 문구 도우미 ----
  function setFieldError(field, message) {
    setFieldErrors((prev) => ({ ...prev, [field]: message }));
  }
  function clearFieldError(field) {
    setFieldErrors((prev) => {
      if (!(field in prev)) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  // ---- 입력 ----
  /** 입력: 항목 이름, 입력 글자
   *  처리: form에 저장하고 그 항목의 오류 문구를 지운다.
   *        (PDF의 updateSubmitButton: 가입 버튼은 항상 눌러 볼 수 있고, 누르면 빠진 칸을 알려 주므로 따로 바꾸지 않는다) */
  function onFieldInput(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    clearFieldError(field);

    // 가입 오류 문구가 떠 있었다면 다시 입력하는 순간 지운다
    if (step === 'ERROR') {
      setStep('INPUT');
      setServerError('');
    }
    // 비밀번호를 고치면, 이미 입력한 확인 칸과 같은지 다시 본다
    if (field === 'password' && form.passwordConfirm !== '') {
      const result = checkPasswordMatch(value, form.passwordConfirm);
      if (result.valid) clearFieldError('passwordConfirm');
      else setFieldError('passwordConfirm', result.message);
    }
    if (field === 'email') onEmailInput(value);
  }

  /** 입력칸을 벗어날 때(blur) 그 항목 하나를 검사 → 실패 시 그 항목 아래 오류 문구 */
  function validateField(field) {
    const result = checkField(field, form);
    if (result.valid) clearFieldError(field);
    else setFieldError(field, result.message);
  }

  /** 비밀번호와 비밀번호 확인이 같은지 검사 → 다르면 확인 칸 아래 오류 문구 */
  function validatePasswordMatch() {
    validateField('passwordConfirm');
  }

  // ---- 이메일 인증 ----
  /** 이메일 글자가 바뀌면 이미 끝난(또는 진행 중인) 인증을 무효로 돌린다.
   *  (인증 후 다른 이메일로 바꿔서 가입하는 허점을 막는다) */
  function onEmailInput(value) {
    if (emailVerifier.state !== 'IDLE') {
      emailVerifier.reset();
      setCode('');
      clearFieldError('code');
    }
  }

  /** "인증번호 받기" 클릭: 이메일 형식을 검사하고, 맞으면 인증번호 발송을 요청한다. */
  async function onClickSendCode() {
    if (isSendingCode) return;
    const result = validateEmail(form.email);
    if (!result.valid) {
      setFieldError('email', result.message);
      return;
    }
    setIsSendingCode(true);
    const ok = await emailVerifier.requestCode(form.email);
    setIsSendingCode(false);
    if (ok) {
      setCode('');
      clearFieldError('code');
    }
  }

  /** 인증번호 입력 */
  function onCodeInput(value) {
    setCode(value.replace(/\D/g, '')); // 숫자만
    clearFieldError('code');
    emailVerifier.clearError();
  }

  /** "인증 확인" 클릭: 인증번호가 숫자 6자리인지 검사하고, 맞으면 확인을 요청한다. */
  async function onClickConfirmCode() {
    if (isConfirmingCode) return;
    if (emailVerifier.state === 'IDLE') {
      setFieldError('code', '먼저 인증번호를 받아 주세요.');
      return;
    }
    const result = validateVerificationCode(code);
    if (!result.valid) {
      setFieldError('code', result.message);
      return;
    }
    clearFieldError('code');
    setIsConfirmingCode(true);
    await emailVerifier.confirm(code);
    setIsConfirmingCode(false);
  }

  // ---- 가입 ----
  // 모든 항목을 검사해서 { 항목: 오류 문구 } 를 돌려준다. (이메일 인증을 안 했으면 code 오류도 넣는다)
  function collectErrors() {
    const errors = {};
    FIELDS.forEach((field) => {
      const result = checkField(field, form);
      if (!result.valid) errors[field] = result.message;
    });
    if (!emailVerifier.isVerified()) errors.code = '이메일 인증을 완료해 주세요.';
    return errors;
  }

  /** 모든 항목이 채워졌고, 오류가 없고, 이메일 인증이 끝났는지 → true / false */
  function canSubmit() {
    return Object.keys(collectErrors()).length === 0;
  }

  /** 가입 버튼을 눌렀을 때 모든 항목을 한 번에 검사하고, 틀린 항목에 오류 문구를 표시한다. → 통과 true / 아니면 false */
  function validateAll() {
    const errors = collectErrors();
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  /** "회원가입" 클릭
   *  ① 이미 보내는 중이면 무시 ② validateAll()과 canSubmit()이 모두 통과해야 진행 ③ isSubmitting=true
   *  ④ AuthService.signup(form, verificationToken) ⑤ 응답에 따라 성공/실패 함수 */
  async function onSubmit(event) {
    event.preventDefault();
    if (submittingRef.current) return;
    if (!validateAll() || !canSubmit()) return;

    submittingRef.current = true;
    setIsSubmitting(true);
    try {
      const { passwordConfirm, ...rest } = form; // 비밀번호 확인은 서버에 보내지 않는다
      const payload = { ...rest, phone: form.phone.replace(/-/g, '') }; // 전화번호는 숫자만
      await AuthService.signup(payload, emailVerifier.getToken());
      handleSignupSuccess();
    } catch (error) {
      handleSignupFailure(error);
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  /** "← 약관 동의" 클릭 (2학기: 약관 동의 화면이 생기면 그리로 이동) */
  function goBack() {}

  /** 가입 성공: step을 DONE으로 → "회원가입이 완료되었습니다." 화면 */
  function handleSignupSuccess() {
    setStep('DONE');
  }

  /** 입력: 오류(error.code)
   *  DUPLICATE → "이미 사용 중인 아이디 또는 이메일입니다."
   *  그 밖 → "가입을 처리하지 못했습니다. 다시 시도해 주세요" (입력한 값은 그대로 둔다) */
  function handleSignupFailure(error) {
    if (error?.code === ERROR_CODES.DUPLICATE) {
      showServerError('이미 사용 중인 아이디 또는 이메일입니다.');
    } else {
      showServerError('가입을 처리하지 못했습니다. 다시 시도해 주세요.');
    }
  }

  /** 입력: 오류 문구 / 처리: step을 ERROR로 바꾸고 serverError에 저장 → 가입 버튼 위에 표시 */
  function showServerError(message) {
    setStep('ERROR');
    setServerError(message);
  }

  /** "로그인으로" 클릭: 로그인 화면으로 이동 */
  function goLogin() {
    navigate('/login');
  }

  // ---- 화면 ----
  // 가입 완료 화면
  if (step === 'DONE') {
    return (
      <main className="signup-page">
        <section className="signup-card signup-card--done">
          <h1 className="signup-card__title">회원가입이 완료되었습니다.</h1>
          <p className="signup-card__desc">로그인하고 Green Care를 이용해 보세요.</p>
          <button type="button" className="signup-submit" onClick={goLogin}>
            로그인으로
          </button>
        </section>
      </main>
    );
  }

  const codeError = fieldErrors.code || emailVerifier.errorMessage;

  return (
    <main className="signup-page">
      <section className="signup-card">
        <button
          type="button"
          className="signup-card__back"
          disabled
          title="2학기에 구현됩니다"
          onClick={goBack}
        >
          <span aria-hidden="true">←</span> 약관 동의
        </button>

        <p className="signup-card__step">STEP 02/02</p>
        <h1 className="signup-card__title">회원 정보 입력</h1>
        <p className="signup-card__desc">계정 생성을 위한 세부 정보를 작성해 주세요.</p>

        <form onSubmit={onSubmit} noValidate>
          <Field id="signup-id" label="아이디" hint="영문과 숫자 4~20자" error={fieldErrors.id}>
            <input
              id="signup-id"
              className={`signup-field__input${fieldErrors.id ? ' signup-field__input--error' : ''}`}
              type="text"
              value={form.id}
              autoComplete="username"
              disabled={isSubmitting}
              onChange={(e) => onFieldInput('id', e.target.value)}
              onBlur={() => validateField('id')}
            />
          </Field>

          <Field id="signup-password" label="비밀번호" hint={fieldErrors.password ? null : '15자 이상'}>
            <PasswordField
              id="signup-password"
              value={form.password}
              placeholder=""
              autoComplete="new-password"
              toggleStyle="text"
              disabled={isSubmitting}
              error={fieldErrors.password}
              onChange={(value) => onFieldInput('password', value)}
              onBlur={() => validateField('password')}
            />
          </Field>

          <Field id="signup-password-confirm" label="비밀번호 확인">
            <PasswordField
              id="signup-password-confirm"
              value={form.passwordConfirm}
              placeholder=""
              autoComplete="new-password"
              toggleStyle="text"
              disabled={isSubmitting}
              error={fieldErrors.passwordConfirm}
              onChange={(value) => onFieldInput('passwordConfirm', value)}
              onBlur={validatePasswordMatch}
            />
          </Field>

          <Field id="signup-nickname" label="닉네임" error={fieldErrors.nickname}>
            <input
              id="signup-nickname"
              className={`signup-field__input${fieldErrors.nickname ? ' signup-field__input--error' : ''}`}
              type="text"
              value={form.nickname}
              autoComplete="nickname"
              disabled={isSubmitting}
              onChange={(e) => onFieldInput('nickname', e.target.value)}
              onBlur={() => validateField('nickname')}
            />
          </Field>

          <Field id="signup-name" label="이름" error={fieldErrors.name}>
            <input
              id="signup-name"
              className={`signup-field__input${fieldErrors.name ? ' signup-field__input--error' : ''}`}
              type="text"
              value={form.name}
              autoComplete="name"
              disabled={isSubmitting}
              onChange={(e) => onFieldInput('name', e.target.value)}
              onBlur={() => validateField('name')}
            />
          </Field>

          <Field id="signup-phone" label="전화번호" error={fieldErrors.phone}>
            <input
              id="signup-phone"
              className={`signup-field__input${fieldErrors.phone ? ' signup-field__input--error' : ''}`}
              type="tel"
              value={form.phone}
              autoComplete="tel"
              disabled={isSubmitting}
              onChange={(e) => onFieldInput('phone', e.target.value)}
              onBlur={() => validateField('phone')}
            />
          </Field>

          <Field id="signup-email" label="이메일" error={fieldErrors.email}>
            <div className="signup-field__row">
              <input
                id="signup-email"
                className={`signup-field__input${fieldErrors.email ? ' signup-field__input--error' : ''}`}
                type="email"
                value={form.email}
                autoComplete="email"
                disabled={isSubmitting || verified}
                onChange={(e) => onFieldInput('email', e.target.value)}
                onBlur={() => validateField('email')}
              />
              <button
                type="button"
                className="signup-field__action"
                disabled={isSubmitting || verified || isSendingCode}
                onClick={onClickSendCode}
              >
                인증번호 받기
              </button>
            </div>
          </Field>

          <Field id="signup-code" label="인증번호">
            <div className="signup-field__row">
              <input
                id="signup-code"
                className={`signup-field__input${codeError ? ' signup-field__input--error' : ''}`}
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={code}
                autoComplete="one-time-code"
                disabled={isSubmitting || verified}
                onChange={(e) => onCodeInput(e.target.value)}
              />
              <button
                type="button"
                className="signup-field__action"
                disabled={isSubmitting || verified || isConfirmingCode}
                onClick={onClickConfirmCode}
              >
                인증 확인
              </button>
            </div>
            <p className="signup-field__hint">이메일로 받은 6자리 번호를 입력해 주세요.</p>
            {codeError && (
              <p className="signup-field__error" role="alert">
                {codeError}
              </p>
            )}
          </Field>

          {emailVerifier.state === 'CODE_SENT' && (
            <p className="signup-message signup-message--success">인증번호를 보냈습니다. 이메일을 확인해 주세요.</p>
          )}
          {verified && <p className="signup-message signup-message--success">인증을 완료했습니다.</p>}
          {step === 'ERROR' && serverError && (
            <p className="signup-message signup-message--error" role="alert">
              {serverError}
            </p>
          )}

          <button type="submit" className="signup-submit" disabled={isSubmitting}>
            {isSubmitting ? '가입 중...' : '회원가입'}
          </button>
        </form>
      </section>
    </main>
  );
}
