import { create } from 'zustand';
import { fetchBookDetail, fetchBookRecord } from '../api/index.js';

export const useBookStore = create((set) => ({
  // 책 정보 state
  bookId: null,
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

  // 에러 state
  error: null,

  setBookId: (bookId) => set({ bookId }),

  setFileName: (fileName) => set({ fileName }),

  setSelectedReader: (reader) => set({ selectedReader: reader }),

  fetchBookDetail: async () => {
    try {
      const { bookId } = useBookStore.getState();
      const res = await fetchBookDetail(bookId);

      set({
        title: res.data.title,
        plot: res.data.plot,
        cover: res.data.cover,
        totalPages: res.data.totalPages,
        readPages: res.data.readPages,
        progress: res.data.progress,
        interactions: res.data.interactions,
        readingSentences: res.data.readingSentences,
        pages: res.data.pages,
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
        recordUrl: res.data,
      });
    } catch (error) {
      set({ error: '녹음 S3 URL 호출 실패' });
    }
  },
}));
