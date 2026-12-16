// 서버 요청을 보내고 응답/오류를 처리하는 기반 클래스
// 화면 이동은 직접 하지 않고, 401(인증 만료)은 등록된 핸들러에 알리기만 한다.
import { ApiError, ERROR_CODES } from './ApiError';

const BASE_URL = import.meta.env?.VITE_API_BASE_URL ?? '';
const DEFAULT_TIMEOUT = 10000; // 일반 요청 제한 시간 (10초)

let unauthorizedHandler = null;

// 서버가 돌려준 오류 응답 → ApiError
// 서버가 body에 { code: 'WRONG_CREDENTIALS' } 같은 값을 주면 그걸 우선 쓰고, 없으면 HTTP 상태 번호로 판단한다.
function errorFromResponse(status, body) {
  const message = (body && body.message) || '';
  const bodyCode = body && ERROR_CODES[body.code];
  if (bodyCode) return new ApiError(bodyCode, message);
  if (status === 401) return new ApiError(ERROR_CODES.UNAUTHORIZED, message);
  if (status === 404) return new ApiError(ERROR_CODES.NOT_FOUND, message);
  if (status === 409) return new ApiError(ERROR_CODES.DUPLICATE, message);
  return new ApiError(ERROR_CODES.SERVER, message);
}

// 공통 요청 함수. options: { timeout(ms), signal(취소용 AbortSignal) }
async function request(method, url, data, options = {}) {
  const controller = new AbortController();

  // 제한 시간이 지나면 TIMEOUT 오류로 요청을 끊는다.
  const timer = setTimeout(
    () => controller.abort(new ApiError(ERROR_CODES.TIMEOUT, '요청 시간이 초과되었습니다.')),
    options.timeout ?? DEFAULT_TIMEOUT
  );

  // 호출한 쪽이 취소(예: DiagnosisService.cancel())할 수 있게 연결한다.
  if (options.signal) {
    if (options.signal.aborted) controller.abort(options.signal.reason);
    else options.signal.addEventListener('abort', () => controller.abort(options.signal.reason), { once: true });
  }

  const init = { method, credentials: 'include', signal: controller.signal, headers: {} };
  if (data !== undefined && method !== 'GET') {
    if (data instanceof FormData) {
      init.body = data; // 사진은 FormData 그대로 (Content-Type은 브라우저가 알아서 지정)
    } else {
      init.headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(data);
    }
  }

  try {
    const res = await fetch(BASE_URL + url, init);
    const text = await res.text();
    let body = null;
    if (text) {
      try { body = JSON.parse(text); } catch { body = null; }
    }
    if (!res.ok) throw errorFromResponse(res.status, body);
    return body;
  } catch (e) {
    if (e?.name === 'AbortError') throw e; // 호출한 쪽이 직접 취소한 경우: 오류로 취급하지 않고 그대로 전달
    throw ApiClient.handleError(e);
  } finally {
    clearTimeout(timer);
  }
}

export const ApiClient = {
  /**
   * 입력: 주소(url), 보낼 데이터(data, 사진은 FormData), options(선택)
   * 처리: 서버에 요청 → 응답을 JSON으로 풀기. 요청마다 제한 시간을 둔다.
   * 출력: 응답 데이터 또는 ApiError
   */
  get(url, options) {
    return request('GET', url, undefined, options);
  },
  post(url, data, options) {
    return request('POST', url, data, options);
  },
  patch(url, data, options) {
    return request('PATCH', url, data, options);
  },
  delete(url, data, options) {
    return request('DELETE', url, data, options); // 2학기: 식물 삭제에서 사용
  },

  /**
   * 입력: 발생한 오류(e)
   * 처리: 네트워크 끊김 / 시간 초과 / 401 / 서버 오류를 구분해 ApiError로 바꾼다.
   *       401이면 unauthorizedHandler에 알린다. (직접 화면 이동 X)
   * 출력: ApiError
   */
  handleError(e) {
    let error;
    if (e instanceof ApiError) {
      error = e; // 이미 구분된 오류 (TIMEOUT, 서버가 알려 준 오류 등)
    } else if (e instanceof TypeError) {
      error = new ApiError(ERROR_CODES.NETWORK, '네트워크 연결을 확인해 주세요.'); // fetch는 네트워크가 끊기면 TypeError
    } else {
      error = new ApiError(ERROR_CODES.SERVER, e?.message ?? '');
    }
    if (error.code === ERROR_CODES.UNAUTHORIZED && unauthorizedHandler) {
      try {
        unauthorizedHandler(error);
      } catch (handlerError) {
        console.error(handlerError);
      }
    }
    return error;
  },

  /**
   * 입력: 인증 만료(401) 때 실행할 함수
   * 처리: 핸들러 등록. App.jsx(앱 시작 코드)에서 등록하며,
   *       그 함수가 SessionStore.clear() + 로그인 화면 이동을 실행한다.
   */
  setUnauthorizedHandler(handler) {
    unauthorizedHandler = handler;
  },
};