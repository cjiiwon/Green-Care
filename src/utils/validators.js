// 순수 함수 모음 (입력 검사). 모두 { valid, message }를 돌려준다.
function result(valid, message = '') {
  return { valid, message };
}

// 비어 있는지 검사하는 공통 함수 (닉네임·이름·식물 이름이 같이 씀)
function validateNotEmpty(v, message) {
  if (!v || String(v).trim() === '') return result(false, message);
  return result(true);
}

/** 영문과 숫자로만, 4~20자 */
export function validateLoginId(v) {
  if (!v) return result(false, '아이디를 입력해 주세요.');
  if (!/^[A-Za-z0-9]+$/.test(v)) return result(false, '아이디는 영문과 숫자만 사용할 수 있습니다.');
  if (v.length < 4 || v.length > 20) return result(false, '아이디는 4~20자로 입력해 주세요.');
  return result(true);
}

/** 15자 이상 */
export function validatePassword(v) {
  if (!v) return result(false, '비밀번호를 입력해 주세요.');
  if (v.length < 15) return result(false, '비밀번호는 15자 이상이어야 합니다.');
  return result(true);
}

/** 두 비밀번호가 같은지 */
export function validatePasswordMatch(a, b) {
  if (a !== b) return result(false, '비밀번호가 일치하지 않습니다.');
  return result(true);
}

/** 이메일 형식 */
export function validateEmail(v) {
  if (!v) return result(false, '이메일을 입력해 주세요.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return result(false, '이메일 형식이 올바르지 않습니다.');
  return result(true);
}

/** 숫자만인지, 자리 수가 맞는지 (하이픈(-)은 있어도 되고, 숫자는 10~11자리로 가정) */
export function validatePhone(v) {
  if (!v) return result(false, '전화번호를 입력해 주세요.');
  const digits = v.replace(/-/g, '');
  if (!/^\d+$/.test(digits)) return result(false, '전화번호는 숫자만 입력해 주세요.');
  if (digits.length < 10 || digits.length > 11) return result(false, '전화번호 자리 수가 올바르지 않습니다.');
  return result(true);
}

/** 숫자 6자리 */
export function validateVerificationCode(v) {
  if (!/^\d{6}$/.test(v ?? '')) return result(false, '인증번호는 숫자 6자리입니다.');
  return result(true);
}

export function validateNickname(v) {
  return validateNotEmpty(v, '닉네임을 입력해 주세요.');
}
export function validateName(v) {
  return validateNotEmpty(v, '이름을 입력해 주세요.');
}
export function validatePlantName(v) {
  return validateNotEmpty(v, '식물 이름을 입력해 주세요.');
}
