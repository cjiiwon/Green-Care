// 상단 바
// 비로그인: 로고 / 로그인 / 회원가입
// 로그인:   로고 / 기본 화면 · 식물 진단 · 내 식물 보관함 · 식물 랭킹 · 마이페이지 / 사용자 이름 · 로그아웃
// SessionStore를 구독해서 로그인/로그아웃 때 자동으로 다시 그린다.
import { useSyncExternalStore } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { SessionStore } from '../core/SessionStore';
import { UserIcon } from './icons';
import './NavBar.css';

const LOGO_TEXT = 'Green Care'; // 서비스 이름 (바꾸려면 여기만 수정)
const LOGO_SUB = 'AI Botanical SaaS';

// 로그인용 바의 메뉴. disabled는 2학기에 구현하는 화면이라 눌리지 않게 한다.
const LOGGED_IN_MENUS = [
  { label: '기본 화면', path: '/home' },
  { label: '식물 진단', path: '/diagnosis' },
  { label: '내 식물 보관함', path: '/library' },
  { label: '식물 랭킹', path: '/ranking', disabled: true },
  { label: '마이페이지', path: '/mypage', disabled: true },
];

// 임시 로고 아이콘 (실제 로고 이미지가 있으면 이 자리를 <img>로 바꾸면 된다)
function LogoIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <path d="M12 3.5 20 20l-8-3.2L4 20z" />
      <path d="M12 9v4.5" />
    </svg>
  );
}

export default function NavBar() {
  const navigate = useNavigate();
  const location = useLocation();

  // render(loggedIn): 로그인 상태가 바뀌면 SessionStore가 알려 줘서 자동으로 다시 그려진다.
  const loggedIn = useSyncExternalStore(SessionStore.subscribe, SessionStore.isLoggedIn);

  // 오른쪽에 보여 줄 사용자 이름: "잎새 님 (green01)"
  const member = loggedIn ? SessionStore.getMember() : null;
  const userLabel = member ? `${member.nickname ?? member.name ?? member.id} 님 (${member.id})` : '';

  /** highlight(path): 현재 화면의 메뉴인지 (로그인용 바에서 강조) */
  function isActive(path) {
    return location.pathname === path;
  }

  /** 로고 클릭: 로그인 상태면 기본 화면, 아니면 로그인 화면
   *  (첫 소개 화면(Landing)을 만들면 항상 첫 화면('/')으로 바꾸면 된다) */
  function onClickLogo() {
    navigate(loggedIn ? '/home' : '/login');
  }
  function onClickLogin() {
    navigate('/login');
  }
  function onClickSignup() {
    navigate('/signup');
  }
  /** 입력: 클릭한 메뉴 주소 / 처리: 해당 화면으로 이동 */
  function onClickMenu(path) {
    navigate(path);
  }
  /** (2학기) ConfirmModal로 확인 → AuthService.logout() → SessionStore.clear() → 로그인 화면 */
  function onClickLogout() {}

  return (
    <nav className="navbar">
      <button type="button" className="navbar__logo" onClick={onClickLogo} aria-label={`${LOGO_TEXT} 홈`}>
        <span className="navbar__logo-icon">
          <LogoIcon />
        </span>
        <span className="navbar__logo-text">
          <span className="navbar__logo-name">{LOGO_TEXT}</span>
          <span className="navbar__logo-sub">{LOGO_SUB}</span>
        </span>
      </button>

      {/* 가운데 메뉴 (로그인했을 때만) */}
      <div className="navbar__menu">
        {loggedIn &&
          LOGGED_IN_MENUS.map((menu) => (
            <button
              key={menu.path}
              type="button"
              className={`navbar__item${isActive(menu.path) ? ' navbar__item--active' : ''}`}
              aria-current={isActive(menu.path) ? 'page' : undefined}
              disabled={menu.disabled}
              title={menu.disabled ? '2학기에 구현됩니다' : undefined}
              onClick={() => onClickMenu(menu.path)}
            >
              {menu.label}
            </button>
          ))}
      </div>

      {/* 오른쪽 */}
      <div className="navbar__right">
        {loggedIn ? (
          <>
            <span className="navbar__user">
              <UserIcon size={15} />
              {userLabel}
            </span>
            <button
              type="button"
              className="navbar__logout"
              disabled
              title="2학기에 구현됩니다"
              onClick={onClickLogout}
            >
              로그아웃
            </button>
          </>
        ) : (
          <>
            <button type="button" className="navbar__text-button" onClick={onClickLogin}>
              로그인
            </button>
            <button type="button" className="navbar__signup" onClick={onClickSignup}>
              회원가입
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
