import React, { useState } from 'react';
import './readPage.css';
import DottedCard from '../components/dottedCard';
import VoiceModal from '../components/voiceModal';
import FollowModal from '../components/followModal';
import ReadBookModal from '../components/readBookModal';
import FollowSpeak from '../components/followSpeak';
import StoryMap from '../components/storyMap';
import Aac from '../components/aac';

export default function ReadPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="readBook-container">
      {/* 책 이미지와 텍스트 wrapper */}
      <div className="read-back-wrapper">
        <img src="src/assets/Book.png" alt="book" className="read-back" />

        <div className="book-text">
          따로가 하나의 모습을 따라했어요. 삐그덕! 로봇 팔을 천천히 들어올려
          흔들었어요. "안-녕!"
        </div>
      </div>

      {/* 왼쪽 페이지 버튼 */}
      <div className="page-button page-Left">
        <DottedCard
          width="100%"
          height="100%"
          bgColor="#DC0527"
          borderColor="#FFFFFF"
        >
          <img src="src/assets/prePage.png" alt="previous" />
        </DottedCard>
      </div>

      {/* 오른쪽 페이지 버튼 */}
      <div className="page-button page-Right">
        <DottedCard
          width="100%"
          height="100%"
          bgColor="#DC0527"
          borderColor="#FFFFFF"
        >
          <img src="src/assets/nextPage.png" alt="next" />
        </DottedCard>
      </div>

      {/* aac-container → 클릭하면 모달 열림 */}
      <div className="aac-container" onClick={() => setIsModalOpen(true)}>
        <img src="src/assets/aac1.png" alt="aac1" />
        <img src="src/assets/aac2.png" alt="aac2" />
      </div>

      {/* follow-card */}
      <div className="follow-card">
        <FollowModal />
      </div>

      {/* voice modal */}
      <div className="read-voiceModal">
        <VoiceModal />
      </div>

      {/* ReadBookModal */}
      {isModalOpen && (
        <div className="read-bookModal">
          <ReadBookModal onClose={() => setIsModalOpen(false)}>
            {/* 여기 안에 원하는 모달 컨텐츠 삽입 */}
            {/* <FollowSpeak /> */}
            {/* <StoryMap /> */}
            <Aac />
          </ReadBookModal>
        </div>
      )}
    </div>
  );
}
