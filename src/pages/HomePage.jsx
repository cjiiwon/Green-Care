// 기본 화면: 로그인 후 처음 보는 메뉴 화면 ("원하는 기능을 선택하세요")
// 위쪽 인사 영역 + 기능 카드 4개. 상단 바는 App.jsx에서 NavBar가 그린다.
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArchiveIcon, ChevronRightIcon, ScanPlusIcon, TrophyIcon, UserIcon } from '../components/icons';
import { SessionStore } from '../core/SessionStore';
import { PlantService } from '../services/PlantService';
import './HomePage.css';

// 기능 카드 목록. disabled는 2학기에 구현하는 화면이라 눌리지 않게 한다.
// (보관함 카드의 설명은 보관한 식물 수에 따라 달라져서 아래에서 따로 만든다)
const MENU_CARDS = [
  {
    key: 'diagnosis',
    path: '/diagnosis',
    title: '식물 진단',
    description: '카메라 촬영 또는 이미지 업로드를 통해 AI 실시간 병해 진단을 수행합니다.',
    linkText: '진단 시작하기',
    tone: 'green',
    Icon: ScanPlusIcon,
  },
  {
    key: 'library',
    path: '/library',
    title: '내 식물 보관함',
    description: null, // 아래 getLibraryDescription()
    linkText: '보관함 바로가기',
    tone: 'mint',
    Icon: ArchiveIcon,
  },
  {
    key: 'ranking',
    path: '/ranking',
    title: '식물 랭킹',
    description: '최근 1년 평균 점수 기준 서비스 전체 식물 재배자 순위를 확인합니다.',
    linkText: '랭킹 확인하기',
    tone: 'amber',
    Icon: TrophyIcon,
    disabled: true,
  },
  {
    key: 'mypage',
    path: '/mypage',
    title: '마이페이지',
    description: '회원 정보 수정, 이메일 인증 변경 및 비밀번호 재설정을 관리합니다.',
    linkText: '계정 설정',
    tone: 'slate',
    Icon: UserIcon,
    disabled: true,
  },
];

export default function HomePage() {
  const navigate = useNavigate();

  // 기억하는 값: 보관한 식물 수 (카드 설명에 "보관된 2개의 식물..."로 보여 준다. 못 불러오면 null)
  const [plantCount, setPlantCount] = useState(null);

  // 인사말에 쓸 이름
  const member = SessionStore.getMember();
  const displayName = member?.nickname ?? member?.name ?? member?.id ?? '회원';

  /** mount(): 화면을 그리고, 보관한 식물 수를 불러온다 (실패해도 화면은 그대로 쓸 수 있다) */
  useEffect(() => {
    let cancelled = false; // 화면을 떠난 뒤에 도착한 응답은 무시
    PlantService.list()
      .then((plants) => {
        if (!cancelled) setPlantCount(plants.length);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  /** 입력: 클릭한 메뉴 주소 / 처리: 해당 화면으로 이동. 식물 진단은 진단 화면(초기 진단 모드)으로 이동
   *  (식물 랭킹, 마이페이지는 2학기에 구현 → 눌리지 않음) */
  function onClickMenu(path) {
    navigate(path);
  }

  /** 보관함 카드 설명: 식물이 1개 이상이면 개수를 넣는다 */
  function getLibraryDescription() {
    const target = plantCount > 0 ? `보관된 ${plantCount}개의 식물` : '보관된 식물의';
    return `${target} 건강 점수 및 1년 시계열 진단 기록을 확인합니다.`;
  }

  return (
    <main className="home-page">
      {/* 인사 영역 */}
      <section className="home-hero">
        <div className="home-hero__text">
          <span className="home-hero__badge">대시보드</span>
          <h1 className="home-hero__title">반갑습니다, {displayName} 님!</h1>
          <p className="home-hero__desc">오늘도 반려식물의 상태를 정밀 진단하고 건강 점수를 기록해 보세요.</p>
        </div>
        <button type="button" className="home-hero__button" onClick={() => onClickMenu('/diagnosis')}>
          <ScanPlusIcon size={18} />새 식물 진단하기
        </button>
      </section>

      {/* 기능 카드 4개 */}
      <section className="home-cards">
        {MENU_CARDS.map((card) => (
          <button
            key={card.key}
            type="button"
            className={`home-card home-card--${card.tone}`}
            disabled={card.disabled}
            title={card.disabled ? '2학기에 구현됩니다' : undefined}
            onClick={() => onClickMenu(card.path)}
          >
            <span className="home-card__icon">
              <card.Icon size={22} />
            </span>
            <span className="home-card__title">{card.title}</span>
            <span className="home-card__desc">
              {card.key === 'library' ? getLibraryDescription() : card.description}
            </span>
            <span className="home-card__link">
              {card.linkText}
              <ChevronRightIcon size={14} />
            </span>
          </button>
        ))}
      </section>
    </main>
  );
}
