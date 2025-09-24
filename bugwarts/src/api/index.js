import axios from 'axios';

const getResponseData = (res) => res.data.data;

// axios.defaults.baseURL = import.meta.env.VITE_REACT_APP_SPRING_BASE_URL;

// 로컬/배포 구분
const BASE_URL =
  window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
    ? "http://localhost:8080" // 로컬 백엔드
    : "https://j13a206.p.ssafy.io"; // 배포 백엔드

// axios 인스턴스 생성
const instance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, // 필요하면 쿠키 인증
});



export default instance;
