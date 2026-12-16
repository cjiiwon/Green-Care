// Router의 guard 규칙을 담당 (이동 자체는 react-router가 한다)
// 규칙:
//   - 로그인·회원가입: 로그인 상태면 기본 화면(/home)으로 돌려보냄
//   - 진단·보관함: 비로그인이면 로그인 화면(/login)으로 돌려보냄
import { Navigate } from 'react-router-dom';
import { SessionStore } from './SessionStore';

/** 로그인해야 들어갈 수 있는 화면을 감싼다 */
export function PrivateRoute({ children }) {
  if (!SessionStore.isLoggedIn()) return <Navigate to="/login" replace />;
  return children;
}

/** 로그인 상태면 들어갈 수 없는 화면(로그인, 회원가입)을 감싼다 */
export function PublicOnlyRoute({ children }) {
  if (SessionStore.isLoggedIn()) return <Navigate to="/home" replace />;
  return children;
}