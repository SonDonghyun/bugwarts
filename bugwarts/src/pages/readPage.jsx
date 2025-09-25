import React, { useState, useEffect, useRef, useCallback } from 'react';
import './readPage.css';
import DottedCard from '../components/dottedCard';
import VoiceModal from '../components/voiceModal';
import FollowModal from '../components/followModal';
import ReadBookModal from '../components/readBookModal';
import Aac from '../components/aac';
import MouseEffect from '../components/MouseEffect';
import PoseDetector from '../components/poseDetector';
import prePage from '../assets/prePage.png';
import nextPage from '../assets/nextPage.png';
import Book from '../assets/Book.png';
import home from '../assets/home.png';
import { useUserStore } from '../stores/useUserStore';

// Zustand store
import { useBookStore } from '../stores/useBookStore';

export default function ReadPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [isAacClicked, setIsAacClicked] = useState(false);
  const [poseMatched, setPoseMatched] = useState(false);
  const videoRef = useRef(null);

  // Zustand에서 데이터 가져오기
  const { updatePage } = useUserStore();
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

  const hasInteractions =
    Array.isArray(currentPageData?.interactionList) &&
    currentPageData.interactionList.length > 0;
  const firstInteractionId = hasInteractions
    ? currentPageData.interactionList?.[0]?.interactionId
    : null;

  const handlePoseResult = useCallback(
    ({ idx } = {}) => {
      if (!firstInteractionId) {
        setPoseMatched(false);
        return;
      }

      const matched =
        typeof idx !== 'undefined' &&
        idx !== null &&
        String(idx) === String(firstInteractionId);

      setPoseMatched(matched);
    },
    [firstInteractionId],
  );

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
  const handleAacClick = () => {
    setIsModalOpen(true);
    setIsAacClicked(true);
    setTimeout(() => setIsAacClicked(false), 320);
  };

  const handleAacKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleAacClick();
    }
  };

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    if (poseMatched) {
      const playPromise = videoEl.play();
      if (playPromise?.catch) {
        playPromise.catch(() => {});
      }
    } else {
      videoEl.pause();
      videoEl.currentTime = 0;
    }
  }, [poseMatched]);

  useEffect(() => {
    setPoseMatched(false);

    const videoEl = videoRef.current;
    if (videoEl) {
      videoEl.pause();
      videoEl.currentTime = 0;
    }
  }, [firstInteractionId, currentPage]);

  return (
    <div className="readBook-container">
      {/* 책 배경 + 본문 */}
      <div className="read-back-wrapper">
        <img src={Book} alt="book" className="read-back" />
        <div className="book-picture">
          {currentPageData?.pageUrl && (
            hasInteractions ? (
              <video
                ref={videoRef}
                src={currentPageData.pageUrl}
                className="book-media"
                loop
                muted
                playsInline
              />
            ) : (
              <img
                src={currentPageData.pageUrl}
                alt="삽화"
                className="book-media"
              />
            )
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
        <img src="src/assets/aac1.png" alt="aac1" />
        <img src="src/assets/aac2.png" alt="aac2" />
      </div> */}

      <div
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
      </div>

      {/* Follow modal */}
      {hasInteractions && (
        <>
          <div className="follow-card">
            <FollowModal interaction={currentPageData.interactionList} />
          </div>

          <PoseDetector onResult={ handlePoseResult }/>
        </>
      )}

      {/* Voice modal */}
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
      <button
        className="readBook-homeBtn"
        onClick={() => window.history.back()}
      >
        <img src={home} alt="홈으로" />
      </button>
    </div>
  );
}
