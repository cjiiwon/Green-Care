// 첫 소개 화면(UI-00): 사이트를 처음 열었을 때(주소 '/') 보이는 화면. 로그인 여부와 상관없이 열린다.
// 구성: ① 위쪽 큰 소개 영역 ② 핵심 기능 및 서비스(클릭 없는 단순 텍스트) ③ 간편한 3단계 진단 워크플로우
// 상단 바(로그인 / 회원가입)는 App.jsx에서 NavBar가 그린다.
import { useSyncExternalStore } from 'react';
import { useNavigate } from 'react-router-dom';
import { SessionStore } from '../core/SessionStore';
import './LandingPage.css';

const FEATURES = [
  {
    title: 'AI 식물 상태 진단',
    description: '식물 사진을 분석하여 건강 상태와 이상 징후를 파악하고 진단 결과를 제공합니다.',
  },
  {
    title: '맞춤형 식물 관리 가이드',
    description: '진단 결과를 바탕으로 물 주기, 햇빛, 온도 등 식물에 필요한 관리 방법을 안내합니다.',
  },
  {
    title: '나의 식물 보관함',
    description: '진단한 식물을 등록하고 관리하며, 식물별 진단 기록을 한곳에서 확인할 수 있습니다.',
  },
  {
    title: '식물 건강 기록',
    description: '시간에 따른 식물의 상태 변화를 기록하고 건강 상태와 회복 과정을 확인합니다.',
  },
];

const STEPS = [
  { title: '식물 사진 업로드', description: '진단하고 싶은 식물의 사진을 촬영하거나 업로드합니다.' },
  { title: 'AI 건강 상태 분석', description: 'AI가 식물 사진을 분석하여 현재 상태와 주요 이상 징후를 파악합니다.' },
  { title: '진단 결과 및 관리', description: '진단 결과와 맞춤형 관리 방법을 확인하고 식물의 건강을 관리합니다.' },
];

// 소개 영역 오른쪽 그림: 감자 잎의 병반을 AI가 찾아내는 모습 (병변, 점선 영역 표시)
function HeroSpecimen() {
  return (
    <svg
      className="landing-specimen"
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="AI가 감자 잎의 병반을 분석하는 모습"
    >
      <defs>
        <radialGradient id="landing-leaf" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#4B7B47" />
          <stop offset="70%" stopColor="#2D5A2B" />
          <stop offset="100%" stopColor="#1B381A" />
        </radialGradient>
        <radialGradient id="landing-lesion" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#4A3B22" />
          <stop offset="60%" stopColor="#2B1E10" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#17120B" stopOpacity="0" />
        </radialGradient>
        <pattern id="landing-grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="400" height="300" fill="#0B1320" />
      <rect width="400" height="300" fill="url(#landing-grid)" />

      {/* 잎 */}
      <path
        d="M 200 40 Q 320 100 290 220 Q 200 270 110 220 Q 80 100 200 40 Z"
        fill="url(#landing-leaf)"
        stroke="#5B8E57"
        strokeWidth="2"
      />
      {/* 잎맥 */}
      <path d="M 200 40 L 200 265" stroke="#7AA975" strokeWidth="3" strokeLinecap="round" />
      <path d="M 200 90 Q 240 70 270 85" stroke="#7AA975" strokeWidth="1.5" fill="none" />
      <path d="M 200 130 Q 260 110 285 140" stroke="#7AA975" strokeWidth="1.5" fill="none" />
      <path d="M 200 170 Q 250 160 275 190" stroke="#7AA975" strokeWidth="1.5" fill="none" />
      <path d="M 200 90 Q 160 70 130 85" stroke="#7AA975" strokeWidth="1.5" fill="none" />
      <path d="M 200 130 Q 140 110 115 140" stroke="#7AA975" strokeWidth="1.5" fill="none" />
      <path d="M 200 170 Q 150 160 125 190" stroke="#7AA975" strokeWidth="1.5" fill="none" />

      {/* 병반 (역병) */}
      <ellipse cx="230" cy="140" rx="35" ry="25" fill="url(#landing-lesion)" />
      <ellipse cx="230" cy="140" rx="37" ry="27" fill="none" stroke="#A38343" strokeWidth="1" strokeDasharray="3 2" />
      <ellipse cx="160" cy="180" rx="22" ry="18" fill="url(#landing-lesion)" />

      {/* AI가 찾은 영역 표시 */}
      <rect x="180" y="100" width="100" height="85" fill="none" stroke="#10B981" strokeWidth="1.5" strokeDasharray="4 2" />
      <circle cx="230" cy="140" r="3" fill="#EF4444" />
    </svg>
  );
}

export default function LandingPage() {
  const navigate = useNavigate();

  // 로그인 여부 (로그인한 사람에게는 "무료 회원가입" 버튼을 보여 주지 않는다)
  const loggedIn = useSyncExternalStore(SessionStore.subscribe, SessionStore.isLoggedIn);

  /** "식물 상태 진단하기" 클릭: 진단 화면으로 (로그인하지 않았다면 로그인 화면으로 보내진다) */
  function goDiagnosis() {
    navigate('/diagnosis');
  }

  /** "무료 회원가입" 클릭: 회원가입 화면으로 */
  function goSignup() {
    navigate('/signup');
  }

  return (
    <main className="landing">
      {/* ① 소개 영역 */}
      <section className="landing-hero">
        <div className="landing__container landing-hero__inner">
          <div className="landing-hero__text">
            <span className="landing-hero__badge">식물 상태 진단 AI 서비스</span>
            <h1 className="landing-hero__title">
              우리 집 식물, 건강한가요?
              <br />
              <span className="landing-hero__accent">AI 식물 상태 진단</span>으로
              <br />더 건강하게 관리하세요.
            </h1>
            <p className="landing-hero__desc">
              식물 사진 한 장으로 현재 건강 상태와 이상 징후를 분석하고, 식물에 필요한 맞춤형 관리 방법을
              확인해보세요.
            </p>
            <div className="landing-hero__actions">
              <button type="button" className="landing-btn landing-btn--primary" onClick={goDiagnosis}>
                식물 상태 진단하기 <span aria-hidden="true">›</span>
              </button>
              {!loggedIn && (
                <button type="button" className="landing-btn landing-btn--dark" onClick={goSignup}>
                  무료 회원가입
                </button>
              )}
            </div>
          </div>
          <div className="landing-hero__visual">
            <HeroSpecimen />
            <span className="landing-hero__chip">AI 식물 상태 분석 중</span>
          </div>
        </div>
      </section>

      {/* ② 핵심 기능 및 서비스 (클릭 없는 단순 텍스트) */}
      <section className="landing-section">
        <div className="landing__container">
          <div className="landing-section__head">
            <h2 className="landing-section__title">핵심 기능 및 서비스</h2>
            <p className="landing-section__desc">식물 관리의 전 과정을 체계적이고 편리하게 지원합니다.</p>
          </div>
          <div className="landing-features">
            {FEATURES.map((feature) => (
              <article key={feature.title} className="landing-card">
                <h3 className="landing-card__title">{feature.title}</h3>
                <p className="landing-card__desc">{feature.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ③ 간편한 3단계 진단 워크플로우 */}
      <section className="landing-steps-section">
        <div className="landing__container">
          <h2 className="landing-steps-section__title">간편한 3단계 진단 워크플로우</h2>
          <div className="landing-steps">
            {STEPS.map((step, index) => (
              <article key={step.title} className="landing-card landing-card--step">
                <span className="landing-card__number">{index + 1}</span>
                <h3 className="landing-card__title">{step.title}</h3>
                <p className="landing-card__desc">{step.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
