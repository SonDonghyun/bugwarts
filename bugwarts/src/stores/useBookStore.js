import { create } from 'zustand';
import { fetchBookDetail, fetchBookRecord, fetchBookToday } from '../api/index.js';

export const useBookStore = create((set) => ({
  // 책 정보 state
  title: null,
  plot: null,
  cover: null,
  totalPages: null,
  readPages: null,
  progress: null,
  interactions: [],
  readingSentences: [],
  pages: [],

  // 녹음 정보 state
  record: null,
  fileName: null,
  contentType: 'audio/mp3',
  recordUrl: null,
  selectedReader: null,

  // 오늘의 책 정보 state
  books: [],

  // 에러 state
  error: null,

  setBookId: (bookId) => set({ bookId }),

  setFileName: (fileName) => set({ fileName }),

  setSelectedReader: (reader) => set({ selectedReader: reader }),

  fetchBookDetail: async (bookId) => {
    try {
      const res = await fetchBookDetail(bookId);

      set({
        title: res.title,
        plot: res.plot,
        cover: res.cover,
        totalPages: res.totalPages,
        readPages: res.readPages,
        progress: res.progress,
        interactions: res.interactions,
        readingSentences: res.readingSentences,
        pages: res.pages,
        error: null,
      });
    } catch (error) {
      set({ error: '책 디테일 불러오기 실패' });
    }
  },

  fetchBookRecord: async () => {
    try {
      const { fileName, contentType } = useBookStore.getState();
      const res = await fetchBookRecord({ fileName, contentType });

      set({
        recordUrl: res,
        error: null,
      });
    } catch (error) {
      set({ error: '녹음 S3 URL 호출 실패' });
    }
  },

  fetchBookToday: async () => {
    try {
      const res = await fetchBookToday();

      set({
        books: res,
        error: null,
      })
    } catch (error) {
      set({ error: '오늘의 책 호출 실패'})
    }
  },
}));
