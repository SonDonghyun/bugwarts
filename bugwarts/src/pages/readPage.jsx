import React, { useState } from 'react';
import './readPage.css';
import DottedCard from '../components/dottedCard';
import VoiceModal from '../components/voiceModal';
import FollowModal from '../components/followModal';
import ReadBookModal from '../components/readBookModal';
import Aac from '../components/aac';
import MouseEffect from '../components/MouseEffect';
import prePage from '../assets/prePage.png';
import nextPage from '../assets/nextPage.png';
import Book from '../assets/Book.png';
import home from '../assets/home.png';

// 책 데이터 (실제로는 props나 API에서 가져와도 됨)
import bookData from '../components/mocks/book1.json';

export default function ReadPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = bookData.totalPages;

  // 현재 페이지 데이터 가져오기
  const currentContent =
    bookData.pages.find((p) => p.pageNumber === currentPage)?.content || '';

  const goToPrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage((prev) => prev - 1);
    }
  };

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage((prev) => prev + 1);
    }
  };

  // 새 상태: 클릭(팝) 애니메이션 토글
  const [isAacClicked, setIsAacClicked] = useState(false);

  const handleAacClick = () => {
    // 모달 열기
    setIsModalOpen(true);
    // 팝 애니메이션 트리거
    setIsAacClicked(true);
    // 애니메이션 길이(아래 CSS와 동일하게 설정) 후 초기화
    setTimeout(() => setIsAacClicked(false), 320);
  };

  const handleAacKeyDown = (e) => {
    // 접근성: Enter 또는 Space로도 작동하게
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleAacClick();
    }
  };

  const [isHomeClicked, setIsHomeClicked] = useState(false);

  const handleHomeClick = () => {
    setIsHomeClicked(true);
    setTimeout(() => setIsHomeClicked(false), 320);
    window.location.href = '/';
  };

  return (
    <div className="readBook-container">
      {/* 책 이미지와 텍스트 wrapper */}
      {/* 책 이미지와 텍스트 wrapper */}
      <div className="read-back-wrapper">
        <img src={Book} alt="book" className="read-back" />

        <div className="book-text" key={currentPage}>
          {currentContent
            .split('.')
            .filter((sentence) => sentence.trim() !== '')
            .map((sentence, idx) => (
              <p key={idx}>{sentence.trim()}.</p>
            ))}
        </div>
      </div>

      {/* 왼쪽 페이지 버튼 */}
      {currentPage > 1 && (
        <div className="page-button page-Left" onClick={goToPrevPage}>
          <DottedCard
            width="100%"
            height="100%"
            bgColor="#DC0527"
            borderColor="#FFFFFF"
          >
            <img src={prePage} alt="previous" />
          </DottedCard>
        </div>
      )}

      {/* 오른쪽 페이지 버튼 */}
      {currentPage < totalPages && (
        <div className="page-button page-Right" onClick={goToNextPage}>
          <DottedCard
            width="100%"
            height="100%"
            bgColor="#DC0527"
            borderColor="#FFFFFF"
          >
            <img src={nextPage} alt="next" />
          </DottedCard>
        </div>
      )}

      {/* aac-container → 클릭하면 모달 열림 */}
      <div
        className={`aac-container ${isAacClicked ? 'clicked' : ''}`}
        onClick={handleAacClick}
        onKeyDown={handleAacKeyDown}
        role="button"
        tabIndex={0}
        aria-label="AAC 열기"
      >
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
            <Aac />
          </ReadBookModal>
        </div>
      )}
      {/* 오른쪽 상단 홈 버튼 */}
      {/* 오른쪽 상단 홈 버튼 */}
      {/* 오른쪽 상단 홈 버튼 */}
      <button
        className="readBook-homeBtn"
        onClick={() => window.history.back()} // 이전 페이지로 이동
      >
        <img src={home} alt="홈으로" />
      </button>
    </div>
  );
}
