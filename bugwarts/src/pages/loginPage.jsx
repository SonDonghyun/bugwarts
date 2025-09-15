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
          <img src="src/assets/kakao.png" alt="" className="kakaoBtn" />
          <img src="src\assets\google.png" alt="" className="googleBtn" />
        </div>
      </DottedCard>
    </div>
  );
}
