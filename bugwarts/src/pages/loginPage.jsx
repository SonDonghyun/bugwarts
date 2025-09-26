import React from 'react';
import DottedCard from '../components/dottedCard';
import loginBugImg from '../assets/loginBugImg.png';
import kakaoBTN from '../assets/kakaoBTN.png';
import googleBTN from '../assets/googleBTN.png';
import { useAuthStore } from '../stores/useAuthStore';

import './loginPage.css';

export default function LoginPage() {
  const { kakaoLogin, googleLogin } = useAuthStore();

  const handleKakaoLogin = () => {
    kakaoLogin();
  };

  const handleGoogleLogin = () => {
    googleLogin();
  };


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
          <img
            src={kakaoBTN}
            alt="카카오 로그인"
            className="kakaoBtn"
            onClick={handleKakaoLogin}
          />
          <img
            src={googleBTN}
            className="googleBtn"
            onClick={handleGoogleLogin}
          />
        </div>
      </DottedCard>
    </div>
  );
}
