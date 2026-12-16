// 라우트 정의 + 공통 처리(401 핸들러 등록)
import { useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import NavBar from './components/NavBar';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import HomePage from './pages/HomePage';
import DiagnosisTypePage from './pages/DiagnosisTypePage';
import DiagnosisPage from './pages/DiagnosisPage';
import PlantLibraryPage from './pages/PlantLibraryPage';
import { PrivateRoute, PublicOnlyRoute } from './core/RouteGuard';
import { ApiClient } from './core/ApiClient';
import { SessionStore } from './core/SessionStore';

export default function App() {
  const navigate = useNavigate();

  // 인증 만료(401) 때 실행할 함수 등록: SessionStore.clear() + 로그인 화면 이동
  useEffect(() => {
    ApiClient.setUnauthorizedHandler(() => {
      SessionStore.clear();
      navigate('/login', { replace: true });
    });
  }, [navigate]);

  return (
    <>
      <NavBar />
      <Routes>
        {/* 첫 소개 화면: 사이트를 처음 열면 보이는 화면. 로그인 여부와 상관없이 열린다 */}
        <Route path="/" element={<LandingPage />} />

        <Route path="/login" element={<PublicOnlyRoute><LoginPage /></PublicOnlyRoute>} />
        <Route path="/signup" element={<PublicOnlyRoute><SignupPage /></PublicOnlyRoute>} />

        <Route path="/home" element={<PrivateRoute><HomePage /></PrivateRoute>} />
        {/* 진단: 유형 선택 → 초기 진단(촬영 · 분석 · 결과 · 보관) */}
        <Route path="/diagnosis" element={<PrivateRoute><DiagnosisTypePage /></PrivateRoute>} />
        <Route path="/diagnosis/initial" element={<PrivateRoute><DiagnosisPage /></PrivateRoute>} />
        <Route path="/library" element={<PrivateRoute><PlantLibraryPage /></PrivateRoute>} />

        {/* 없는 주소로 들어오면 첫 화면으로 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
