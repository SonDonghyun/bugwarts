// src/pages/ReadPage.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import './readPage.css';
import DottedCard from '../components/dottedCard';
import VoiceModal from '../components/voiceModal';
import FollowModal from '../components/followModal';
import ReadBookModal from '../components/readBookModal';
import Aac from '../components/aac';
import PoseDetector from '../components/poseDetector';
import Lottie from 'react-lottie-player';
import prePage from '../assets/prePage.png';
import nextPage from '../assets/nextPage.png';
import Book from '../assets/Book.png';
import home from '../assets/home.png';
import { fetchTtsObjectUrl } from '../api';
import { useUserStore } from '../stores/useUserStore';
import StoryMapBtn from '../components/StoryMapBtn';
import StoryMap from '../components/storyMap';
import FollowSpeak from '../components/FollowSpeak';

// Zustand store
import { useBookStore } from '../stores/useBookStore';

export default function ReadPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [isAacClicked, setIsAacClicked] = useState(false);
  const [poseMatched, setPoseMatched] = useState(false);
  const [showSuccessAnimation, setShowSuccessAnimation] = useState(false);
  const [shouldPlayVideo, setShouldPlayVideo] = useState(false);
  const [successAnimationData, setSuccessAnimationData] = useState(null);
  const [animationKey, setAnimationKey] = useState(0);
  const videoRef = useRef(null);
  const [selectedAac, setSelectedAac] = useState(null);
  const modalRef = useRef(null);

  // 낭독 설정: 로컬스토리지에서 로드 (없으면 기본 false/친구)
  const [narrationEnabled, setNarrationEnabled] = useState(
    localStorage.getItem('narrationEnabled') === 'true',
  );
  const [narrationVoice, setNarrationVoice] = useState(
    localStorage.getItem('narrationVoice') || 'friend',
  );

  // UI → 실제 TTS 보이스명 매핑
  const voiceNameByUi = {
    mom: 'shimmer',
    dad: 'onyx',
    friend: 'sage',
  };
  const actualVoice = voiceNameByUi[narrationVoice] ?? 'nova';

  // Zustand에서 데이터 가져오기
  const { updatePage, increaseAAC } = useUserStore();
  const {
    bookId,
    title,
    totalPages,
    pages,
    selectedReader,
    fetchBookDetail,
    actActive,
    speakActive,
    setSpeakActive,
    readingSentences,
  } = useBookStore();

  // 페이지 진입 시 store에서 데이터 가져오기
  useEffect(() => {
    if (!pages || pages.length === 0) {
      if (bookId) {

        fetchBookDetail();
      }
    }
  }, [pages, bookId, fetchBookDetail]);

  const [isStoryMapOpen, setIsStoryMapOpen] = useState(false);

  // 현재 페이지 데이터
  const currentContent =
    pages.find((p) => p.pageNumber === currentPage)?.content || '';

  // aacList
  const currentPageData = pages.find((p) => p.pageNumber === currentPage);

  const hasInteractions =
    Array.isArray(currentPageData?.interactionList) &&
    currentPageData.interactionList.length > 0;
  const firstInteractionId = hasInteractions
    ? currentPageData.interactionList?.[0]?.interactionId
    : null;
  const interactionsEnabled = actActive && hasInteractions;
  const showSuccessLottie =
    interactionsEnabled && showSuccessAnimation && successAnimationData;

  useEffect(() => {
    let isMounted = true;
    const animationUrl = `${import.meta.env.BASE_URL}success.json`;

    fetch(animationUrl)
      .then((res) => res.json())
      .then((data) => {
        if (isMounted) setSuccessAnimationData(data);
      })
      .catch((err) => console.error('로띠 불러오기 실패:', err));

    return () => {
      isMounted = false;
    };
  }, []);

  const handlePoseResult = useCallback(
    ({ idx } = {}) => {
      if (!interactionsEnabled || !firstInteractionId) {
        setPoseMatched(false);
        return;
      }

      const matched =
        typeof idx !== 'undefined' &&
        idx !== null &&
        String(idx) === String(firstInteractionId);

      setPoseMatched(matched);
    },
    [firstInteractionId, interactionsEnabled],
  );

  const goToPrevPage = () => {
    if (currentPage > 1) setCurrentPage((prev) => prev - 1);
  };

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      const next = currentPage + 1;
      setCurrentPage(next);
      updatePage(bookId, next);
    }
  };

  // AAC 버튼 클릭
  const handleAacClick = (aac) => {
    setSelectedAac(aac);
    setIsModalOpen(true);
    setIsAacClicked(true);
    if (aac.id !== undefined) increaseAAC(aac.id);
    setTimeout(() => setIsAacClicked(false), 320);
    // 모달 열릴 때 TTS 중지(소리 겹침 방지)
    stopTts();
  };

  const handleAacKeyDown = (e, aacId) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleAacClick(aacId);
    }
  };

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    if (!actActive) {
      const setToEndFrame = () => {
        if (!Number.isFinite(videoEl.duration) || videoEl.duration <= 0) {
          return;
        }
        const targetTime = Math.max(videoEl.duration - 0.05, 0);
        try {
          videoEl.currentTime = targetTime;
        } catch (err) {
          // 일부 브라우저에서 즉시 시킹 실패할 수 있음
        }
      };

      videoEl.pause();

      if (videoEl.readyState >= 1) {
        setToEndFrame();
      }

      videoEl.addEventListener('loadedmetadata', setToEndFrame);
      videoEl.addEventListener('loadeddata', setToEndFrame);

      return () => {
        videoEl.removeEventListener('loadedmetadata', setToEndFrame);
        videoEl.removeEventListener('loadeddata', setToEndFrame);
      };
    }

    if (shouldPlayVideo) {
      const playPromise = videoEl.play();
      if (playPromise?.catch) {
        playPromise.catch(() => {});
      }
    } else {
      videoEl.pause();
      videoEl.currentTime = 0;
    }
  }, [shouldPlayVideo, actActive, currentPage, currentPageData?.pageUrl]);

  useEffect(() => {
    if (!interactionsEnabled) {
      setShowSuccessAnimation(false);
      setShouldPlayVideo(false);
      return;
    }

    if (!poseMatched) {
      setShowSuccessAnimation(false);
      setShouldPlayVideo(false);
      return;
    }

    if (!successAnimationData) {
      setShouldPlayVideo(true);
      return;
    }

    setShowSuccessAnimation(true);
    setShouldPlayVideo(false);
    setAnimationKey((prev) => prev + 1);
  }, [poseMatched, successAnimationData, interactionsEnabled]);

  useEffect(() => {
    setPoseMatched(false);
    setShowSuccessAnimation(false);
    setShouldPlayVideo(false);

    const videoEl = videoRef.current;
    if (videoEl) {
      videoEl.pause();
      videoEl.currentTime = 0;
    }
  }, [firstInteractionId, currentPage]);

  useEffect(() => {
    if (actActive) return;
    setPoseMatched(false);
    setShowSuccessAnimation(false);
    setShouldPlayVideo(false);
  }, [actActive]);

  const handleSuccessAnimationComplete = useCallback(() => {
    setShowSuccessAnimation(false);
    if (poseMatched && interactionsEnabled) {
      setShouldPlayVideo(true);
    }
  }, [poseMatched, interactionsEnabled]);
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

  /* =======================
     🔊 TTS 자동 낭독
     ======================= */

  // 재생용 오디오 & 상태
  const ttsAudioRef = useRef(new Audio());
  const lastUrlRef = useRef(null);
  const stopFlagRef = useRef(false); // 문장 큐 정지 플래그
  const speakSeqRef = useRef(0); // 실행 토큰(시퀀스) — StrictMode/경합 방지
  const devSkipFirstRunRef = useRef(process.env.NODE_ENV === 'development'); // 개발모드 첫 실행 스킵

  // 한 문장 재생
  const playOnce = (objectUrl) =>
    new Promise((resolve, reject) => {
      const a = ttsAudioRef.current;
      a.playbackRate = 0.9; // 자극 최소화
      a.volume = 0.5;
      a.src = objectUrl;
      a.onended = () => {
        // setSpeakActive(true);
        resolve();
      };
      a.onerror = (e) => reject(e);
      a.play().catch(reject);
    });

  // 문장 단위로 잘라 순차 재생
  const speakBySentences = async (text, mySeq) => {
    if (!text?.trim()) return;

    const sentences = text.replace(/\n+/g, ' ').match(/[^.!?…]+[.!?…]?/g) || [
      text,
    ];

    stopFlagRef.current = false; // 새 큐 시작

    for (const raw of sentences) {
      if (stopFlagRef.current || speakSeqRef.current !== mySeq) break; // 내 차례 아니면 중단
      const s = raw.trim();
      if (!s) continue;

      try {
        if (lastUrlRef.current) URL.revokeObjectURL(lastUrlRef.current);

        const url = await fetchTtsObjectUrl(s, actualVoice);

        // URL 받은 직후에도 내 차례 재검증(경합 차단 핵심)
        if (stopFlagRef.current || speakSeqRef.current !== mySeq) {
          URL.revokeObjectURL(url);
          break;
        }

        lastUrlRef.current = url;
        console.log('🎤 문장 시작:', s);
        await playOnce(url);
        console.log('✅ 문장 끝:', s);
      } catch (e) {
        console.warn('TTS 문장 재생 실패:', e);
      }
    }

    // 큐 정상 종료 시 마지막 URL 정리
    if (
      !stopFlagRef.current &&
      speakSeqRef.current === mySeq &&
      lastUrlRef.current
    ) {
      URL.revokeObjectURL(lastUrlRef.current);
      lastUrlRef.current = null;
      const currentSentenceObj = Array.isArray(readingSentences)
        ? readingSentences[currentPage - 1]
        : null;

      if (currentSentenceObj?.readingSentence) {
        console.log(
          '📢 페이지 전체 TTS 끝, FollowSpeak 모달 띄움:',
          currentSentenceObj.readingSentence,
        );
        setSpeakActive(true);
      }
    }

    // 정리(중지 + URL 해제)
    const stopTts = () => {
      stopFlagRef.current = true;
      try {
        ttsAudioRef.current.pause();
      } catch {}
      if (lastUrlRef.current) {
        URL.revokeObjectURL(lastUrlRef.current);
        lastUrlRef.current = null;
      }
    };

    // 언마운트 시 정리
    useEffect(() => {
      return () => stopTts();
    }, []);

    // 페이지/텍스트/설정 바뀔 때 자동 낭독
    useEffect(() => {
      if (!narrationEnabled) return;

      // 개발모드 StrictMode 첫 실행은 건너뜀 (중복 호출 방지)
      if (devSkipFirstRunRef.current) {
        devSkipFirstRunRef.current = false;
        return;
      }

      const mySeq = ++speakSeqRef.current; // 이번 실행의 시퀀스 번호
      stopTts(); // 이전 실행 중단
      speakBySentences(currentContent, mySeq);

      return () => {
        speakSeqRef.current++; // 이전 실행 무효화
        stopTts();
      };
    }, [currentPage, currentContent, narrationEnabled, actualVoice]);

    // BookModal에서 설정 변경 시 동기화(storage 이벤트)
    useEffect(() => {
      const onStorage = (e) => {
        if (e.key === 'narrationEnabled')
          setNarrationEnabled(e.newValue === 'true');
        if (e.key === 'narrationVoice')
          setNarrationVoice(e.newValue || 'friend');
      };
      window.addEventListener('storage', onStorage);
      return () => window.removeEventListener('storage', onStorage);
    }, []);

    return (
      <div className="readBook-container">
        {/* 책 배경 + 본문 */}
        <div className="read-back-wrapper">
          <img src={Book} alt="book" className="read-back" />
          <div className="book-picture">
            {currentPageData?.pageUrl &&
              (hasInteractions ? (
                showSuccessLottie ? (
                  <Lottie
                    key={animationKey}
                    play
                    loop={false}
                    animationData={successAnimationData}
                    className="book-media"
                    onComplete={handleSuccessAnimationComplete}
                  />
                ) : (
                  <video
                    ref={videoRef}
                    src={currentPageData.pageUrl}
                    className="book-media"
                    loop={interactionsEnabled}
                    muted
                    playsInline
                    style={showSuccessLottie ? { display: 'none' } : undefined}
                  />
                )
              ) : (
                <img
                  src={currentPageData.pageUrl}
                  alt="삽화"
                  className="book-media"
                />
              ))}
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
        <div className={`aac-container ${isAacClicked ? 'clicked' : ''}`}>
          {currentPageData?.aacList?.map((aac, idx) => (
            <div
              key={aac.id}
              className="aac-card"
              role="button"
              tabIndex={0}
              onClick={() => handleAacClick(aac)}
              onKeyDown={(e) => handleAacKeyDown(e, aac.id)}
              aria-label={`AAC-${idx}`}
            >
              <img src={aac.url} alt={`aac-${idx}`} />
            </div>
          ))}
        </div>

        {/* Follow modal */}
        {interactionsEnabled && (
          <>
            <div className="follow-card">
              <FollowModal interaction={currentPageData.interactionList} />
            </div>

            <PoseDetector onResult={handlePoseResult} />
          </>
        )}

        {/* VoiceModal (녹음) */}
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
        {currentPageData?.storyMap && (
          <StoryMapBtn onClick={() => setIsStoryMapOpen(true)} />
        )}
        {/* FollowSpeak 모달 - 말하기 모드(speakActive)일 때만 띄움 */}
        {/* {currentPageData?.readingSentence &&
        useBookStore.getState().speakActive && (
          <FollowSpeak sentence={currentPageData.readingSentence} />
        )} */}

        {/* {speakActive && currentPageData?.readingSentence && (
        <FollowSpeak sentence={currentPageData.readingSentence} />
      )} */}

        {/* FollowSpeak 모달 */}
        {/* {speakActive &&
        Array.isArray(readingSentences) &&
        readingSentences.length > 0 && (
          <FollowSpeak sentence={readingSentences[currentPage - 1]} />
        )} */}
        {/* {speakActive &&
          Array.isArray(readingSentences) &&
          readingSentences[currentPage - 1]?.readingSentence && (
            <FollowSpeak
              sentence={readingSentences[currentPage - 1].readingSentence}
            />
          )} */}
        {speakActive &&
          Array.isArray(readingSentences) &&
          (() => {
            console.log('✅ speakActive:', speakActive);
            console.log('✅ readingSentences:', readingSentences);
            console.log('✅ currentPage:', currentPage);

            const currentSentenceObj = readingSentences.find(
              (s) => s.pageNumber === currentPage,
            );

            console.log('✅ 선택된 문장:', currentSentenceObj?.readingSentence);

            return currentSentenceObj?.readingSentence ? (
              <FollowSpeak sentence={currentSentenceObj.readingSentence} />
            ) : null;
          })()}

        {isStoryMapOpen && (
          <div
            className="storyMap-overlay"
            onClick={() => setIsStoryMapOpen(false)}
          >
            <div
              className="storyMap-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <StoryMap storyMap={currentPageData.storyMap} />
              <button onClick={() => setIsStoryMapOpen(false)}>닫기</button>
            </div>
          </div>
        )}
      </div>
    );
  };
}





