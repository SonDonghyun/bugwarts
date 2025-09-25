// import axios from './index';
import axios from "axios";

const getResponseData = (res) => res.data;
const getInnerData = (res) => res.data.data;


// 로컬/배포 구분
const BASE_URL =
  window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
    ? "http://localhost:8080" 
    : "https://j13a206.p.ssafy.io/api"; 

// 내가 읽은 책
// Header: AccessToken, param: userId(Long)
export const fetchMyBooks = (token) =>
  axios
    .get(`${BASE_URL}/member/read`, {
        headers: { Authorization: `Bearer ${token}`,},
    //   headers: {"AccessToken": token},
    }).then(getInnerData);

// 최근 읽은 책
export const fetchRecentBooks = (page=0, size=1, token) =>
    axios.get(`${BASE_URL}/member/book/recency`,{
        headers: { Authorization: `Bearer ${token}`,},
        params: {page, size},
    }).then(getInnerData);

// 책 추천
export const recommendBooks = (token, page=0, size=10) => 
    axios.get(`${BASE_URL}/member/book/recommend`, {
        headers: { Authorization: `Bearer ${token}`,},
        params: {page, size},
    }).then(getResponseData);



export const updateCurrentPage = (bookId, currentPage, token) => 
    axios.patch(
        `${BASE_URL}/member/${bookId}`,
        {currentPage}, 
        {
            headers: {Authorization:`Bearer ${token}` },
        }
    ).then(getResponseData);

  // AAC 상호작용  
export const increaseAACInteraction = (aacId, token) =>
    axios.patch(
        `${BASE_URL}/member/aacs/${aacId}/increase`,
        {},
        {
            headers: {Authorization:`Bearer ${token}` },
        }
    ).then(getResponseData);


// 녹음 %
export const fetchProgressBooks = (status, page = 0, size = 10, token) => 
    axios.get(`${BASE_URL}/member/book/progress`, {
        headers: {Authorization:`Bearer ${token}` },
        params: {status, page, size},
    }).then(getInnerData)