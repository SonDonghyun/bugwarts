import axios from 'axios';

const BASE_URL =
  window.location.hostname === 'localhost' ||
  window.location.hostname === '127.0.0.1'
    ? 'http://localhost:8080' // 로컬 백엔드
    : 'https://j13a206.p.ssafy.io'; // 배포 백엔드

const getResponseData = (res) => res.data;

// 쿠키 가져오기 허용
axios.defaults.withCredentials = true;

// 모든 api 요청에 세션스토리지에서 token 꺼내서 header에 붙이기
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');

  // 인증 api 는 헤더 안붙이게
  const skipAuth = [
    '/api/auth/refresh',
    '/api/oauth2/authorization/kakao',
    '/api/oauth2/authorization/google',
    '/api/member/logout',
  ];

  if (!skipAuth.some((path) => config.url?.includes(path))) {
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } else {
    delete config.headers.Authorization;
  }

  return config;
});

/*  --------------------------------
              인증 api
--------------------------------  */
// 1. 카카오 로그인 / href
// : /oauth2/authorization/kakao
export const kakaoLogin = () =>
  (window.location.href = `https://j13a206.p.ssafy.io/api/oauth2/authorization/kakao`);

// 2. 카카오 로그인 / href
// : /oauth2/authorization/google
export const googleLogin = () =>
  (window.location.href =
    'https://j13a206.p.ssafy.io/api/oauth2/authorization/google');

// 3. 토큰 발급 / POST 요청
// : /auth/refresh
export const refreshToken = () =>
  axios.post(`${BASE_URL}/api/auth/refresh`).then(getResponseData);

// 4. 로그아웃 / POST 요청
// : /member/logout
export const logout = () => axios.post(`${BASE_URL}/api/member/logout`);

/*  --------------------------------
              도서 api
--------------------------------  */
// 1. 도서 검색 / GET 요청
// : api/books/search?keyword&minpage&maxpage&protagonist&page&size
export const fetchBookSearch = ({
  keyword,
  minpage,
  maxpage,
  protagonist,
  page = 0,
  size = 10,
}) =>
  axios
    .get(`${BASE_URL}/api/books/search`, {
      params: { keyword, minpage, maxpage, protagonist, page, size },
    })
    .then(getResponseData);

// 2. 오늘의 책 / GET 요청
// : /api/books/today
export const fetchBookToday = () =>
  axios.get(`${BASE_URL}/api/books/today`).then(getResponseData);
// axios.get(`${BASE_URL}/books/today`).then(getResponseData);

// 3. 책 디테일 / GET 요청
// : /api/books/{bookId}/{memberId}
export const fetchBookDetail = (bookId) =>
  axios.get(`${BASE_URL}/api/books/${bookId}`).then(getResponseData);
  // axios.get(`${BASE_URL}/books/${bookId}`).then(getResponseData);

// 4. 음성 녹음 URL / GET 요청
// : /api/books/presigned/upload?fileName&contentType
// presigned url 요청
export const fetchBookRecord = ({ fileName, contentType }) =>
  axios.get(`${BASE_URL}/api/books/presigned/upload`, {
    params: { fileName, contentType },
  }).then(res => res.data);

// DB 저장 요청
export const saveRecording = ({ bookId, pageNumber, fileName }) =>
  axios.post(`${BASE_URL}/api/member-page/record`, null, {
    params: { bookId, pageNumber, fileName },
  }).then(res => res.data);


export const fetchTtsObjectUrl = async (text, voice = 'nova') => {
  if (!text || !text.trim()) throw new Error('읽을 텍스트가 비어있어요.');
  const url = `${BASE_URL}/api/tts/input`;
  const res = await axios.get(url, {
    params: { text, voice },
    responseType: 'arraybuffer',
  });
  const blob = new Blob([res.data], { type: 'audio/mpeg' });
  return URL.createObjectURL(blob);
};