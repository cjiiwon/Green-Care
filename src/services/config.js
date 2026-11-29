// 서버 대신 가짜 응답(mock)을 쓸지 정하는 스위치
// .env 의 VITE_USE_MOCK 값으로 바꾼다. (true 또는 값이 없으면 mock, false면 실제 서버)
export const USE_MOCK = import.meta.env?.VITE_USE_MOCK !== 'false';
