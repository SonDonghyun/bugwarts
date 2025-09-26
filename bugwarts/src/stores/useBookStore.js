import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { fetchBookDetail, fetchBookRecord, fetchBookToday } from '../api/index.js';

export const useBookStore = create(
  devtools((set) => ({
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
    storyMaps: [],  
    actActive: false,

    // 녹음 정보 state
    record: null,
    fileName: null,
    contentType: 'audio/mp3',
    recordUrl: null,
    selectedReader: null,

    // 오늘의 책 정보 state
    books: [],

    // 말하기 모드 state
    speakActive: false,
    setSpeakActive: (value) => set({ speakActive: value }),
    
    // 에러 state
    error: null,

    setBookId: (bookId) => set({ bookId }),

    setFileName: (fileName) => set({ fileName }),

    setSelectedReader: (reader) => set({ selectedReader: reader }),

    setActActive: (actActive) => set({ actActive }),

    fetchBookDetail: async (bookId) => {
      try {
        const res = await fetchBookDetail(bookId);

        set({
          bookId: res.data.bookId,
          title: res.data.title,
          plot: res.data.plot,
          cover: res.data.cover,
          totalPages: res.data.totalPages,
          readPages: res.data.readPages,
          progress: res.data.progress,
          interactions: Array.isArray(res.data.interactions) ? res.data.interactions : [],
          readingSentences: Array.isArray(res.data.readingSentences) ? res.data.readingSentences : [],
          pages: res.data.pages,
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
          books: Array.isArray(res.data) ? res.data : [],
          error: null,
        })
        console.log(res)
      } catch (error) {
        set({ books: [], error: '오늘의 책 호출 실패'})
      }
    },
  }), { name: 'BookStore' })
);
