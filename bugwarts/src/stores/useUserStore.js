import { create } from 'zustand';
import { fetchBookSearch } from '../api/index.js';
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

  // 검색 정보
  keyword: null,
  setKeyword: (keyword) => set({ keyword }),

  // 필터 정보
  pageList: {
    "1 ~ 3 장": false,
    "4 ~ 9 장": false,
    "10 ~ 장": false,
  },
  protagonistList: {
    "사 람": true,
    "동 물": true,
    "사 물": true,
  },
  setPageList: (label, flag) =>
    set((state) => {
    // 모든 값을 false로 초기화
    const newPageList = Object.keys(state.pageList).reduce((acc, key) => {
      acc[key] = false;
      return acc;
    }, {});

    // 선택된 label만 true로 세팅
    if (flag) {
      newPageList[label] = true;
    }

    return { pageList: newPageList };
  }),
  setProtagonistList: (label, flag) =>
  set((state) => ({
    protagonistList: {
      ...state.protagonistList,
      [label]: flag,
    },
  })),

  // 1. 내가 읽은 책
  loadMyBook: async () => {
    try {
      console.log('🚀 loadMyBook 실행됨');
      const token = localStorage.getItem('accessToken');
      console.log('🪙 토큰:', token);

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
      myBooks: [],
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
        recentBooks: [],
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

  // AAC interaction increase 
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
  // record Page % 
  loadProgressBooks: async (status, page = 0, size = 10) => {
    try {
      console.log(`loadProgressBooks 실행됨 (status=${status})`);
      const token = localStorage.getItem('accessToken');
      const data = await fetchProgressBooks(status, page, size, token);
      console.log(`${status} 응답:`, data);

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
      // ✅ 에러 시 해당 카테고리 데이터 제거
      const statusMap = {
      "COMPLETE": "complete",
      "IN_PROGRESS": "inProgress",
      "NOT_STARTED": "notStarted"
      };

      const key = statusMap[status];
      if (key) {
        set((state) => ({
          progressBooks: { 
            ...state.progressBooks, 
            [key]: [] // 빈 배열로 초기화!
          },
          error: `${status} 불러오기 실패`
        }));
        set({ error: `${status} 불러오기 실패` });
    }
    }
  },
  // 도서 검색
  fetchBookSearch: async (page = 0, size = 10) => {
    try {
      const { keyword, pageList, protagonistList } = useUserStore.getState();

      const volume = [];

      Object.entries(pageList).forEach(([label, checked]) => {
        if (checked) {
          // label 문자열에서 숫자만 추출
          const numbers = label.match(/\d+/g);

          if (numbers) {
            const [min, max] = numbers.map(Number);

            // max가 없는 배열 보정
            volume.push(min, max || 1000);
          }
        }
      });

      const protagonist = [];

      Object.entries(protagonistList).forEach(([label, checked]) => {
        if (checked) {
          protagonist.push(label.replace(/\s/g, ""));   // 스페이스, 탭, 줄바꿈 등 모든 공백 제거
        }
      });

      const res = await fetchBookSearch({ keyword, volume, protagonist, page, size });

      set({
        recommendBooksList: Array.isArray(res.data.content) ? res.data.content : [],
        error: null
      })
      console.log(res);
    } catch(err) {
      console.error(`도서 검색 실패:`, err);
      set({ recommendBooksList: [], error: '도서 검색 실패' });
    }
  }
}));
