// 로그인한 회원 정보를 기억하는 클래스
// 새로고침해도 로그인 상태가 유지되도록 sessionStorage에도 저장한다. (탭을 닫으면 사라짐)
const STORAGE_KEY = 'member';

function load() {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

let member = load(); // 기억하는 값
const listeners = new Set();

function notify() {
  listeners.forEach((listener) => listener());
}

export const SessionStore = {
  /** 출력: true / false (저장된 회원 정보가 있는지) */
  isLoggedIn() {
    return member !== null;
  },
  /** 출력: 회원 정보 또는 null */
  getMember() {
    return member;
  },
  /** 입력: 서버가 준 회원 정보 / 처리: 저장 + 구독 중인 곳(NavBar 등)에 알림 */
  setMember(newMember) {
    member = newMember ?? null;
    try {
      if (member) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(member));
      else sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      /* 저장소를 못 써도 메모리에는 남아 있으므로 무시 */
    }
    notify();
  },
  /** 처리: 저장된 정보 삭제 + 구독 중인 곳에 알림 → 비로그인 상태 */
  clear() {
    this.setMember(null);
  },
  /** 입력: 로그인 상태가 바뀔 때 실행할 함수 / 처리: 등록. 출력: 등록 해제 함수 (NavBar가 다시 그리는 데 사용) */
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};