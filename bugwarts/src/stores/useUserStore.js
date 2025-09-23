import { create } from "zustand";
import { fetchMyBooks, fetchRecentBooks } from "../api/userAPI";
import axios from "../api/index";

// const getResponseData = (res) => res.data.data;

export const useUserStore = create((set) => ({
    myBooks: null,
    recentBooks: [],
    error: null,

    // 1. 내가 읽은 책
    loadMyBook: async (userId) => {
        try {
            const token = localStorage.getItem("accessToken");
            const data = await fetchMyBooks(userId, token);
            set({myBooks: data, error: null});
        } catch(err) {
            console.error("내가 읽은 책 불러오기 실패:", err);
            set({error: "내가 읽은 책 불러오기 실패"});
        }
    },

    // 최근에 읽은 책
    loadRecentBooks: async (page = 0, size = 1) => {
        try {
            const token = localStorage.getItem("accessToken");
            const data = await fetchRecentBooks(page, size, token);
            set({recentBooks: data.content, error: null});
        } catch(err){
           set({recentBooks: [],error: "최근 읽은 책 불러오기 실패"})
        }
    },


}));
