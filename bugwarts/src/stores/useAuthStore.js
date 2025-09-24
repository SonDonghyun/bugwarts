import { create } from 'zustand';
import { kakaoLogin, googleLogin, refreshToken, logout } from '../api/index.js';

export const useAuthStore = create((set) => ({
  token: localStorage.getItem('token') || null,
  isLoggedIn: false,
  error: null,

  setToken: (token) => {
    set({ token });
    localStorage.setItem('token', token)
  },

  kakaoLogin: async () => {
    try {
      await kakaoLogin();

      set({
        isLoggedIn: true,
        error: null,
      });
    } catch (error) {
      set({ error: '로그인 실패', isLoggedIn: false });
    }
  },

  googleLogin: async () => {
    try {
      await googleLogin();

      set({
        isLoggedIn: true,
        error: null,
      });
    } catch (error) {
      set({ error: '로그인 실패', isLoggedIn: false });
    }
  },

  refreshToken: async () => {
    try {
      const res = await refreshToken();
      localStorage.setItem('token', res.access)

      set({
        token: res.access,
        error: null,
      });
    } catch (error) {
      set({ error: '토큰 발급 실패'});
    }
  },

  logout: async () => {
    try {
      await logout();
      localStorage.removeItem('token')

      set({
        token: null,
        isLoggedIn: false,
        error: null,
      });
    } catch (error) {
      set({ error: '로그아웃 실패'});
    }
  },
}));
