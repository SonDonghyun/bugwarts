import axios from 'axios';

const BASE_URL =
  window.location.hostname === 'localhost' ||
  window.location.hostname === '127.0.0.1'
    ? 'http://localhost:8080' // 로컬 백엔드
    : 'https://j13a206.p.ssafy.io/api'; // 배포 백엔드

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

// 2. 구글 로그인 / href
// : /oauth2/authorization/google
export const googleLogin = () =>
  (window.location.href =
    'https://j13a206.p.ssafy.io/api/oauth2/authorization/google');

// 3. 토큰 발급 / POST 요청
// : /auth/refresh
export const refreshToken = () =>
  axios.post(`${BASE_URL}/auth/refresh`).then(getResponseData);

// 4. 로그아웃 / POST 요청
// : /member/logout
export const logout = () => axios.post(`${BASE_URL}/member/logout`);

/*  --------------------------------
              도서 api
--------------------------------  */
// 1. 도서 검색 / POST 요청
// : api/books/search
export const fetchBookSearch = ({
  keyword,
  volume,
  protagonist,
  page = 0,
  size = 10,
}) =>
  axios
    .post(`${BASE_URL}/books/search`, {
      keyword,
      volume,
      protagonist,
      page,
      size,
    })
    .then(getResponseData);

// 2. 오늘의 책 / GET 요청
// : /api/books/today
export const fetchBookToday = () =>
  axios.get(`${BASE_URL}/books/today`).then(getResponseData);

// 3. 책 디테일 / GET 요청
// : /api/books/{bookId}
export const fetchBookDetail = (bookId) =>
  axios.get(`${BASE_URL}/books/${bookId}`).then(getResponseData);

// 4. 음성 녹음 Presigned URL / GET 요청
// : /api/books/presigned/upload?fileName&contentType
export const fetchBookRecord = ({ fileName, contentType }) =>
  axios
    .get(`${BASE_URL}/books/presigned/upload`, {
      params: { fileName, contentType },
    })
    .then((res) => res.data);

// DB 저장 요청
// : POST /api/member-page/record?bookId&pageNumber&fileName
export const saveRecording = ({ bookId, pageNumber, fileName }) =>
  axios
    .post(`${BASE_URL}/member-page/record`, null, {
      params: { bookId, pageNumber, fileName },
    })
    .then((res) => res.data);

/*  --------------------------------
            오디오 / TTS
--------------------------------  */
// TTS: 백엔드 컨트롤러(/tts/input)에서 mp3 바이너리 반환 → blob URL로 리턴
// 기본 보이스는 '엄마' 폴백을 위해 shimmer 로 설정
export const fetchTtsObjectUrl = async (text, voice = 'shimmer') => {
  if (!text || !text.trim()) throw new Error('읽을 텍스트가 비어있어요.');
  const url = `${BASE_URL}/tts/input`;
  const res = await axios.get(url, {
    params: { text, voice },
    responseType: 'arraybuffer',
  });
  const contentType = res.headers['content-type'] || 'audio/mpeg';
  const blob = new Blob([res.data], { type: contentType });
  return URL.createObjectURL(blob); // blob:...
};

// 내 녹음 URL(있으면 우선 사용) 조회 유틸
// 200(JSON:{url}) 또는 200(audio/*) 또는 404(없음)을 가정
// 필요 시 백엔드에서 GET /api/member-page/record-url?bookId=&pageNumber= 구현
// ✅ 새로 추가: 내 녹음 URL 조회 (없으면 null)
export const fetchMyRecordingPlayableUrl = async (bookId, pageNumber) => {
  try {
    const res = await axios.get(`${BASE_URL}/member-page/record-url`, {
      params: { bookId, pageNumber },
      responseType: 'arraybuffer',                // JSON/오디오 모두 처리
      validateStatus: (s) => (s >= 200 && s < 300) || s === 404,
    });

    if (res.status === 404) return null;

    const ctype = res.headers['content-type'] || '';
    if (ctype.includes('application/json')) {
      const text = new TextDecoder().decode(res.data);
      const obj = JSON.parse(text || '{}');
      return obj.url || null;                    // 퍼블릭/프리사인 URL
    }
    if (ctype.startsWith('audio/')) {
      const blob = new Blob([res.data], { type: ctype });
      return URL.createObjectURL(blob);          // blob:...
    }
    return null;
  } catch (e) {
    console.warn('fetchMyRecordingPlayableUrl error:', e);
    return null;
  }
};
