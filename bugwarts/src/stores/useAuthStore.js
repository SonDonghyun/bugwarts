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
      const res = await kakaoLogin();
      localStorage.setItem('token', res)

      set({
        token: res.access,
        isLoggedIn: true,
        error: null,
      });
    } catch (error) {
      set({ error: '로그인 실패', isLoggedIn: false });
    }
  },

  googleLogin: async () => {
    try {
      const res = await googleLogin();
      localStorage.setItem('token', res)

      set({
        token: res.access,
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
      localStorage.setItem('token', res)

      set({
        token: res,
        error: null,
      });
    } catch (error) {
      set({ error: '재발급 실패'});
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
