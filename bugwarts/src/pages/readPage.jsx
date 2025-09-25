import React, { useState, useEffect, useRef } from 'react';
import './readPage.css';
import DottedCard from '../components/dottedCard';
import VoiceModal from '../components/voiceModal';
import FollowModal from '../components/followModal';
import ReadBookModal from '../components/readBookModal';
import Aac from '../components/aac';
import prePage from '../assets/prePage.png';
import nextPage from '../assets/nextPage.png';
import Book from '../assets/Book.png';
import home from '../assets/home.png';
import Lottie from 'react-lottie-player';
import { useUserStore } from '../stores/useUserStore';

// Zustand store
import { useBookStore } from '../stores/useBookStore';

export default function ReadPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [isAacClicked, setIsAacClicked] = useState(false);
  const [selectedAac, setSelectedAac] = useState(null);
  const modalRef = useRef(null);

  // Zustand에서 데이터 가져오기
  const { updatePage, increaseAAC } = useUserStore();
  const { bookId, title, totalPages, pages, selectedReader, fetchBookDetail } =
    useBookStore();

  // 페이지 진입 시 store에서 데이터 가져오기
  useEffect(() => {
    if (!pages || pages.length === 0) {
      fetchBookDetail(); // 이미 bookId는 BookModal에서 설정됨
    }
  }, [pages, fetchBookDetail]);

  // 현재 페이지 데이터
  const currentContent =
    pages.find((p) => p.pageNumber === currentPage)?.content || '';

  // aacList 가져오기위해 추가함 =========================================================================
  const currentPageData = pages.find((p) => p.pageNumber === currentPage);

  const goToPrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage((prev) => prev - 1);
    }
  };

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      const next = currentPage + 1;
      setCurrentPage(next);
      updatePage(bookId, next);
    }
  };

  // AAC 버튼 클릭
  const handleAacClick = (aacId) => {
    console.log('🖱 handleAacClick 호출됨, aacId:', aacId);
    setSelectedAac(aacId);
    setIsModalOpen(true);
    setIsAacClicked(true);

    if (aacId != undefined) {
      increaseAAC(aacId);
    }
    setTimeout(() => setIsAacClicked(false), 320);
  };

  const handleAacKeyDown = (e, aacId) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleAacClick(aacId);
    }
  };

  const handleOutsideClick = (e) => {
    if (modalRef.current && !modalRef.current.contains(e.target)) {
      setIsModalOpen(false);
    }
  };

  useEffect(() => {
    if (isModalOpen) document.addEventListener('mousedown', handleOutsideClick);
    else document.removeEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isModalOpen]);

  return (
    <div className="readBook-container">
      {/* 책 배경 + 본문 */}
      <div className="read-back-wrapper">
        <img src={Book} alt="book" className="read-back" />
        <div className="book-picture">
          {currentPageData?.pageUrl && (
            <img src={currentPageData.pageUrl} alt="삽화" />
          )}
        </div>

        <div className="book-text" key={currentPage}>
          {currentContent
            .split('.')
            .filter((sentence) => sentence.trim() !== '')
            .map((sentence, idx) => (
              <p key={idx}>{sentence.trim()}.</p>
            ))}
        </div>
      </div>

      {/* 좌측 페이지 이동 */}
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

      {/* 우측 페이지 이동 */}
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

      {/* AAC 버튼 */}

      {/* <div
        className={`aac-container ${isAacClicked ? 'clicked' : ''}`}
        onClick={handleAacClick}
        onKeyDown={handleAacKeyDown}
        role="button"
        tabIndex={0}
        aria-label="AAC 열기"
      >
        {currentPageData?.aacList?.map((aac, idx) => (
          <img key={idx} src={aac.url} />
        ))}
      </div> */}
      <div className={`aac-container ${isAacClicked ? 'clicked' : ''}`}>
        {currentPageData?.aacList?.map((aac, idx) => (
          <div
            key={aac.id}
            className="aac-card"
            role="button"
            tabIndex={0}
            onClick={() => handleAacClick(aac.id)}
            onKeyDown={(e) => handleAacKeyDown(e, aac.id)}
            aria-label={`AAC-${idx}`}
          >
            {aac.lottie ? (
              <Lottie
                loop
                play
                src={aac.lottie} 
                style={{ width: 80, height: 80 }} // 원하는 크기 조절
              />
            ) : (
              <img src={aac.url} alt={aac.name} />
            )}
          </div>
        ))}
        {/* <img src={aac.url} alt={`aac-${idx}`} /> */}
        {/* </div>
        ))} */}
      </div>
      {/* Follow modal */}
      <div className="follow-card">
        <FollowModal />
      </div>

      <div className="read-voiceModal">
        <VoiceModal bookId={bookId} pageNumber={currentPage} />
      </div>

      {/* ReadBookModal */}
      {isModalOpen && (
        <div className="read-bookModal-overlay">
          <div className="read-bookModal" ref={modalRef}>
            <ReadBookModal selectedAac={selectedAac}>
              <Aac />
            </ReadBookModal>
          </div>
        </div>
      )}

      {/* 오른쪽 상단 홈 버튼 */}
      <button
        className="readBook-homeBtn"
        onClick={() => window.history.back()}
      >
        <img src={home} alt="홈으로" />
      </button>
    </div>
  );
}
