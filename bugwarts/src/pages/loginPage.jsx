import React from 'react';
import DottedCard from '../components/dottedCard';
import loginBugImg from '../assets/loginBugImg.png';
import kakaoBTN from '../assets/kakaoBTN.png';
import googleBTN from '../assets/googleBTN.png';

import './loginPage.css';
import loginBugImg from '../assets/loginBugImg.png';
import kakaoImg from '../assets/kakao.png';
import googleImg from '../assets/google.png';

export default function LoginPage() {
  console.log('loginBugImg:', loginBugImg);
  console.log('kakaoImg:', kakaoImg);
  console.log('googleImg:', googleImg);
  console.log(
    'Spring API Base URL:',
    import.meta.env.VITE_REACT_APP_SPRING_BASE_URL,
  );

  return (
    <div className="loginPage-container">
      <DottedCard
        width="100%"
        height="100%"
        bgColor="#FFFFFF"
        borderColor="#000000"
      >
        <div className="loginTop">
          <img src={loginBugImg} alt="" className="loginbug" />
        </div>

        <div className="loginBottom">
          {/* 카카오 로그인 버튼 */}
          <img
            src={kakaoBTN}
            alt="카카오 로그인"
            className="kakaoBtn"
            onClick={() => {
              window.location.href = `${
                import.meta.env.VITE_REACT_APP_SPRING_BASE_URL
              }/api/oauth2/authorization/kakao`;
            }}
          />

          <img
            src={googleBTN}
            className="googleBtn"
            onClick={() => {
              window.location.href = `${
                import.meta.env.VITE_REACT_APP_SPRING_BASE_URL
              }/api/oauth2/authorization/google`;
            }}
          />
        </div>
      </DottedCard>
    </div>
  );
}
