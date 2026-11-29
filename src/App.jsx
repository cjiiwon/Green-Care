// 라우트 정의 + 공통 처리(401 핸들러 등록)
import { useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import NavBar from './components/NavBar';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import HomePage from './pages/HomePage';
import DiagnosisPage from './pages/DiagnosisPage';
import PlantLibraryPage from './pages/PlantLibraryPage';
import { PrivateRoute, PublicOnlyRoute } from './core/RouteGuard';
import { ApiClient } from './core/ApiClient';
import { SessionStore } from './core/SessionStore';

export default function App() {
  const navigate = useNavigate();

  // 인증 만료(401) 때 실행할 함수 등록: SessionStore.clear() + 로그인 화면 이동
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
        {/* TODO: 첫 소개 화면(LandingPage)을 만들면 '/'에 연결 */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        <Route path="/login" element={<PublicOnlyRoute><LoginPage /></PublicOnlyRoute>} />
        <Route path="/signup" element={<PublicOnlyRoute><SignupPage /></PublicOnlyRoute>} />

        <Route path="/home" element={<PrivateRoute><HomePage /></PrivateRoute>} />
        <Route path="/diagnosis" element={<PrivateRoute><DiagnosisPage /></PrivateRoute>} />
        <Route path="/library" element={<PrivateRoute><PlantLibraryPage /></PrivateRoute>} />
      </Routes>
    </>
  );
}
