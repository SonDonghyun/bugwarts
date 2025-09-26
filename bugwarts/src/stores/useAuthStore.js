import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { kakaoLogin, googleLogin, refreshToken, logout } from '../api/index.js';

const token = localStorage.getItem('token');

export const useAuthStore = create(
  devtools((set) => ({
    token=localStorage.getItem('token') || null,
    isLoggedIn: !!token,
    error: null,

    setToken: (token) => {
      set({ token });
      localStorage.setItem('token', token)
    },

    kakaoLogin: async () => {
      try {
        await kakaoLogin();

        set({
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
          isLoggedIn: true,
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
  }), { name: 'AuthStore' })
);
