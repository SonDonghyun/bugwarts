import { create } from 'zustand';
import {
  fetchMyBooks,
  fetchRecentBooks,
  recommendBooks,
  updateCurrentPage,
  increaseAACInteraction ,
  fetchProgressBooks,
} from '../api/userAPI';
// import axios from "../api/index";

// const getResponseData = (res) => res.data.data;

export const useUserStore = create((set) => ({
  myBooks: [],
  recentBooks: [],
  recommendBooksList: [],
   progressBooks: {  
    complete: [],
    inProgress: [],
    notStarted: [],
  },
  error: null,

  // 1. 내가 읽은 책
  loadMyBook: async () => {
    try {
      console.log('🚀 loadMyBook 실행됨');
      const token = localStorage.getItem('accessToken');
      console.log('🪙 토큰:', token);

      //   const data = await fetchMyBooks(token);
      //   console.log('📚 fetchMyBooks 응답:', data);
      //    const books =
      //     data.completedCount > 0
      //       ? [
      //           {
      //             bookId: data.latestBookId,
      //             title: data.latestTitle,
      //             cover: data.latestCover,
      //             progress: 100,
      //           },
      //         ]
      //       : [];

      const data = await fetchMyBooks(token);
      console.log('fetchMyBooks 응답:', data);
      const books = [
        {
          bookId: 1,
          title: '테스트 책',
          cover: 'https://via.placeholder.com/150',
          progress: 100,
        },
      ];

      console.log('📚 myBooks 저장:', books);

      set({ myBooks: books, error: null });
    } catch (err) {
      console.error('내가 읽은 책 불러오기 실패:', err);
      set({ error: '내가 읽은 책 불러오기 실패' });
    }
  },

  // 최근에 읽은 책
  loadRecentBooks: async (page = 0, size = 1) => {
    try {
      console.log('🚀 loadRecentBooks 실행됨');
      const token = localStorage.getItem('accessToken');
      const data = await fetchRecentBooks(page, size, token);
      console.log('📚 fetchRecentBooks 응답:', data);
      set({
        recentBooks: data.content || [],
        recentBooksTotal: data.totalElements || 0,
        error: null,
      });
    } catch (err) {
      console.error('최근 읽은 책 불러오기 실패:', err);
      set({
        recentBooks: data.content,
        recentBooksTotal: 0,
        error: '최근 읽은 책 불러오기 실패',
      });
    }
  },

  //  책 추천
  loadRecommendBooks: async (page = 0, size = 10) => {
    try {
      console.log('🚀 loadRecommendBooks 실행됨');
      const token = localStorage.getItem('accessToken');
      // console.log("토큰:", token);

      const res = await recommendBooks(token, page, size);
      console.log('📚 recommendBooks 응답:', res);
      const books = res?.data?.content || [];

      set({ recommendBooksList: books, error: null });
    } catch (err) {
      console.error('추천 도서 불러오기 실패:', err);
      set({ recommendBooksList: [], error: '추천 도서 불러오기 실패' });
    }
  },

  // 읽은 페이지 업데이트
  updatePage: async (bookId, currentPage) => {
    try {
      console.log('updatePage 실행', bookId, currentPage);
      const token = localStorage.getItem('accessToken');
      const res = await updateCurrentPage(bookId, currentPage, token);
      console.log('페이지 업데이트 성공:', res);
    } catch (err) {
      console.error('페이지 업데이트 실패세요:', err);
    }
  },

  // AAC 상호작용 횟수 증가 
  increaseAAC: async (aacId) => {
    try {
       console.log('increaseAAC 실행', aacId);
      const token = localStorage.getItem('accessToken');
      const res = await increaseAACInteraction(aacId, token);
      console.log('AAC 상호작용 증가 성공:', res);
    } catch (err) {
      console.log('AAC 상호작용 증가 실패:', err);
    }
  },

  loadProgressBooks: async (status, page = 0, size = 10) => {
    try {
      console.log(`🚀 loadProgressBooks 실행됨 (status=${status})`);
      const token = localStorage.getItem('accessToken');
      const data = await fetchProgressBooks(status, page, size, token);
      console.log(`📚 ${status} 응답:`, data);

      if (status === "COMPLETE") {
        set((state) => ({
          progressBooks: { ...state.progressBooks, complete: data.content },
          error: null,
        }));
      } else if (status === "IN_PROGRESS") {
        set((state) => ({
          progressBooks: { ...state.progressBooks, inProgress: data.content },
          error: null,
        }));
      } else if (status === "NOT_STARTED") {
        set((state) => ({
          progressBooks: { ...state.progressBooks, notStarted: data.content },
          error: null,
        }));
      }
    } catch (err) {
      console.error(`${status} 불러오기 실패:`, err);
      set({ error: `${status} 불러오기 실패` });
    }
  },

}));
