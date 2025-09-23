import axios from 'axios';

const getResponseData = (res) => res.data.data;

axios.defaults.baseURL = import.meta.env.VITE_REACT_APP_SPRING_BASE_URL;

// 도서 api
// 1. 도서 검색 / GET 요청
// : ?


// 2. 오늘의 책 / GET 요청
// : ?


// 3. 책 디테일 / GET 요청
// : /api/books/{bookId}/{memberId}
export const fetchBookDetail = (bookId) =>
  axios.get(`/api/books/${bookId}`).then(getResponseData);

// 4. 음성 녹음 URL / GET 요청
// : books/presigned/upload?fileName&contentType
export const fetchBookRecord = ({ fileName, contentType }) =>
  axios.get(`/api/books/presisgned/upload`, {
    params: { fileName, contentType }
  }).then(getResponseData);
