import axios from './index';

const getResponseData = (res) => res.data.data;

// 내가 읽은 책
// Header: AccessToken, param: userId(Long)
export const fetchMyBooks = (userId, token) =>
  axios
    .get('/api/member/read', {
      headers: {AccessToken: token},
      params: {userId: userId},
    }).then(getResponseData);


export const fetchRecentBooks = (page=0, size=1, token) =>
    axios.get(`/api/member/book/recency`,{
        headers: { Authorization: `Bearer ${token}`,},
        params: {page, size},
    }).then(getResponseData);
