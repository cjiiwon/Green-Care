// 비밀번호 입력칸 + "보기" 버튼 (로그인, 회원가입에서 같이 사용)
//
// 사용 예:
//   <PasswordField id="password" value={password} onChange={onPasswordInput} error={fieldErrors.password} />
//   <PasswordField ... toggleStyle="text" />   ← 눈 모양 대신 "보기" 글자 버튼 (회원가입)
//
// 검사(validate)는 이 칸 안에서 하지 않고, 화면 쪽에서 utils의 validatePassword로 한다.
// (로그인은 빈칸만, 회원가입은 15자 이상까지) 이 칸은 넘겨받은 error 문구를 보여 주기만 한다.
import { useState } from 'react';
import './PasswordField.css';

function EyeIcon({ off }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
      {off && <path d="M4 4l16 16" />}
    </svg>
  );
}

export default function PasswordField({
  id,
  name,
  value,
  onChange,
  onBlur,
  placeholder = '비밀번호 입력',
  autoComplete = 'current-password',
  disabled = false,
  error = '',
  toggleStyle = 'icon', // 'icon'(눈 모양) | 'text'("보기" 글자)
}) {
  const [visible, setVisible] = useState(false); // 기억하는 값
  const isText = toggleStyle === 'text';

  /** 보기 버튼 클릭: visible을 반대로 → 점(●) ↔ 글자 전환 */
  function toggleVisible() {
    setVisible((prev) => !prev);
  }

  return (
    <div className="password-field">
      <div className="password-field__control">
        <input
          id={id}
          name={name}
          className={
            'password-field__input' +
            (error ? ' password-field__input--error' : '') +
            (isText ? ' password-field__input--text-toggle' : '')
          }
          type={visible ? 'text' : 'password'}
          value={value}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          onChange={(e) => onChange?.(e.target.value)}
          onBlur={onBlur}
        />
        <button
          type="button"
          className={`password-field__toggle${isText ? ' password-field__toggle--text' : ''}`}
          aria-label={visible ? '비밀번호 숨기기' : '비밀번호 보기'}
          aria-pressed={visible}
          disabled={disabled}
          onClick={toggleVisible}
        >
          {isText ? (visible ? '숨기기' : '보기') : <EyeIcon off={visible} />}
        </button>
      </div>
      {error && (
        <p className="password-field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
