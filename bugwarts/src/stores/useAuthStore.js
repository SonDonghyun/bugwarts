import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { kakaoLogin, googleLogin, refreshToken as refreshTokenAPI, logout } from '../api/index.js';

export const useAuthStore = create(
  devtools((set) => {
    // 함수 내부에서 localStorage 읽기
    const storedToken = localStorage.getItem('token');
    
    return {
      // 초기 상태 설정
      token: storedToken,
      isLoggedIn: !!storedToken, // 토큰이 있으면 true, 없으면 false
      error: null,

      // 토큰 설정 메서드
      setToken: (token) => {
        set({ 
          token,
          isLoggedIn: !!token // 토큰 설정할 때 로그인 상태도 함께 업데이트
        });
        localStorage.setItem('token', token);
      },

      // 카카오 로그인
      kakaoLogin: async () => {
        try {
          await kakaoLogin();
          
          // 로그인 성공 후 localStorage에서 토큰 확인
          const token = localStorage.getItem('token');
          set({
            token,
            isLoggedIn: !!token, // 토큰이 있으면 로그인 상태로 설정
            error: null,
          });
        } catch (error) {
          set({ 
            error: '로그인 실패', 
            isLoggedIn: false,
            token: null
          });
        }
      },

      // 구글 로그인
      googleLogin: async () => {
        try {
          await googleLogin();
          
          // 로그인 성공 후 localStorage에서 토큰 확인
          const token = localStorage.getItem('token');
          set({
            token,
            isLoggedIn: !!token, // 토큰이 있으면 로그인 상태로 설정
            error: null,
          });
        } catch (error) {
          set({ 
            error: '로그인 실패', 
            isLoggedIn: false,
            token: null
          });
        }
      },

      // 토큰 갱신
      refreshToken: async () => {
        try {
          const res = await refreshTokenAPI(); // API 함수명 충돌 방지
          localStorage.setItem('token', res.access);

          set({
            isLoggedIn: true,
            token: res.access,
            error: null,
          });
        } catch (error) {
          // 토큰 갱신 실패 시 로그아웃 처리
          localStorage.removeItem('token');
          set({ 
            error: '토큰 갱신 실패',
            isLoggedIn: false,
            token: null
          });
        }
      },

      // 로그아웃
      logout: async () => {
        try {
          await logout();
          localStorage.removeItem('token');

          set({
            token: null,
            isLoggedIn: false,
            error: null,
          });
        } catch (error) {
          // 로그아웃 API 실패해도 로컬 상태는 정리
          localStorage.removeItem('token');
          set({ 
            token: null,
            isLoggedIn: false,
            error: '로그아웃 실패'
          });
        }
      },

      // 앱 시작 시 토큰 유효성 검증 (선택사항)
      initializeAuth: async () => {
        const token = localStorage.getItem('token');
        if (!token) {
          set({ isLoggedIn: false, token: null });
          return;
        }

        try {
          // 토큰이 있으면 유효성 검증
          const res = await refreshTokenAPI();
          localStorage.setItem('token', res.access);
          set({
            isLoggedIn: true,
            token: res.access,
            error: null,
          });
        } catch (error) {
          // 유효하지 않은 토큰이면 제거
          localStorage.removeItem('token');
          set({
            token: null,
            isLoggedIn: false,
            error: null,
          });
        }
      },
    };
  }, { name: 'AuthStore' })
);
