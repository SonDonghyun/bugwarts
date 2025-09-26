import axios from './index';


export const getAccessToken = async (memberId) => {
    try {
    const res = await axios.post(
      `${BASE_URL}/auth/test-jwt/${memberId}`,
      {}, 
      { withCredentials: true } 
    );

    const accessToken = res.data.access;
    return accessToken;
  } catch (err) {
    console.error("getAccessToken 실패:", err);
    throw err;
  }
};