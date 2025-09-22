import React from 'react';
import DottedCard from '../components/dottedCard';
import './loginPage.css';

export default function LoginPage() {
  return (
    <div className="loginPage-container">
      <DottedCard
        width={'100%'}
        height={'100%'}
        bgColor={'#FFFFFF'}
        borderColor={'#000000'}
      >
        <div className="loginTop">
          <img src="src/assets/loginBugImg.png" alt="" className="loginbug" />
        </div>

        <div className="loginBottom">
          {/* 카카오 로그인 버튼 */}
          <img
            src="src/assets/kakao.png"
            alt="카카오 로그인"
            className="kakaoBtn"
            onClick={() => {
              window.location.href = `${
                import.meta.env.VITE_REACT_APP_SPRING_BASE_URL
              }/api/oauth2/authorization/kakao`;
            }}
          />

          <div
            className="googleBtn"
            onClick={() => {
              window.location.href = `${
                import.meta.env.VITE_REACT_APP_SPRING_BASE_URL
              }/api/oauth2/authorization/google`;
            }}
          >
            <img src="src/assets/google.png" alt="Google 로그인" />
            Sign in with Google
          </div>
        </div>
      </DottedCard>
    </div>
  );
}
