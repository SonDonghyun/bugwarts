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
  const [poseDetectionDisabled, setPoseDetectionDisabled] = useState(false);
  const [videoHasEnded, setVideoHasEnded] = useState(false);

  const videoRef = useRef(null);
  const [followReady, setFollowReady] = useState(false);
  const [selectedAac, setSelectedAac] = useState(null);
  const modalRef = useRef(null);

  // 낭독 설정: 로컬스토리지에서 로드 (없으면 기본 false/친구)
  const [narrationEnabled, setNarrationEnabled] = useState(
    localStorage.getItem('narrationEnabled') === 'true'
  );
  const [narrationVoice, setNarrationVoice] = useState(
    localStorage.getItem('narrationVoice') || 'friend'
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
      fetchBookDetail();
    }
  }, [pages, fetchBookDetail]);

  const [isStoryMapOpen, setIsStoryMapOpen] = useState(false);

  // 현재 페이지 데이터
  const currentContent =
    pages.find((p) => p.pageNumber === currentPage)?.content || '';

  const currentPageData = pages.find((p) => p.pageNumber === currentPage);

  // 현재 페이지의 발화 문장만 사용
  const currentPageSentence =
    typeof currentPageData?.readingSentence === 'string'
      ? currentPageData.readingSentence.trim()
      : ''; // [CHANGED]


  const hasInteractions =
    Array.isArray(currentPageData?.interactionList) &&
    currentPageData.interactionList.length > 0;

  const firstInteractionId = hasInteractions
    ? currentPageData.interactionList?.[0]?.interactionId
    : null;

  const interactionsEnabled = actActive && hasInteractions;

  const showSuccessLottie =
    interactionsEnabled && showSuccessAnimation && successAnimationData;

  // ✅ 로띠 JSON 불러오기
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

  // PoseDetector 결과 핸들러
  const handlePoseResult = useCallback(
    ({ idx } = {}) => {
      if (poseDetectionDisabled) {
        return;
      }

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
    [firstInteractionId, interactionsEnabled, poseDetectionDisabled]
  );

  // 페이지 이동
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
    stopTts();
  };

  const handleAacKeyDown = (e, aacId) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleAacClick(aacId);
    }
  };

  // 🎬 Video 제어
  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    const setToEndFrame = () => {
      if (!Number.isFinite(videoEl.duration) || videoEl.duration <= 0) return;
      const targetTime = Math.max(videoEl.duration - 0.05, 0);
      try {
        videoEl.currentTime = targetTime;
        setVideoHasEnded(true);
      } catch {}
    };

    if (!actActive) {
      videoEl.pause();

      if (videoEl.readyState >= 1) {
        setToEndFrame();
      } else {
        videoEl.addEventListener('loadedmetadata', setToEndFrame);
        videoEl.addEventListener('loadeddata', setToEndFrame);
      }

      return () => {
        videoEl.removeEventListener('loadedmetadata', setToEndFrame);
        videoEl.removeEventListener('loadeddata', setToEndFrame);
      };
    }

    if (shouldPlayVideo) {
      if (!poseDetectionDisabled) {
        setPoseDetectionDisabled(true);
      }
      setVideoHasEnded(false);
      const playPromise = videoEl.play();
      if (playPromise?.catch) playPromise.catch(() => {});
    } else {
      videoEl.pause();
      if (!videoHasEnded) {
        try {
          videoEl.currentTime = 0;
        } catch {}
      }
    }
  }, [shouldPlayVideo, actActive, currentPage, currentPageData?.pageUrl, poseDetectionDisabled, videoHasEnded]);

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    const handleEnded = () => {
      setVideoHasEnded(true);
      setShouldPlayVideo(false);
      if (Number.isFinite(videoEl.duration) && videoEl.duration > 0) {
        const targetTime = Math.max(videoEl.duration - 0.05, 0);
        try {
          videoEl.currentTime = targetTime;
        } catch {}
      }
    };

    videoEl.addEventListener('ended', handleEnded);
    return () => {
      videoEl.removeEventListener('ended', handleEnded);
    };
  }, [currentPageData?.pageUrl]);

  // 🎬 Success Lottie 애니메이션 제어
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
      if (!poseDetectionDisabled) setPoseDetectionDisabled(true);
      setVideoHasEnded(false);
      setShouldPlayVideo(true);
      return;
    }

    if (!poseDetectionDisabled) setPoseDetectionDisabled(true);
    setShowSuccessAnimation(true);
    setShouldPlayVideo(false);
    setAnimationKey((prev) => prev + 1);
  }, [poseMatched, successAnimationData, interactionsEnabled, poseDetectionDisabled]);

  useEffect(() => {
    setPoseMatched(false);
    setShowSuccessAnimation(false);
    setShouldPlayVideo(false);
    setPoseDetectionDisabled(false);
    setVideoHasEnded(false);

    const videoEl = videoRef.current;
    if (videoEl) {
      videoEl.pause();
      videoEl.currentTime = 0;
    }
  }, [firstInteractionId, currentPage]);

  useEffect(() => {
    if (!actActive) {
      setPoseMatched(false);
      setShowSuccessAnimation(false);
      setShouldPlayVideo(false);
      setPoseDetectionDisabled(true);
      setVideoHasEnded(false);
      return;
    }

    if (!poseMatched) {
      setPoseDetectionDisabled(false);
    }
  }, [actActive, poseMatched]);

  const handleSuccessAnimationComplete = useCallback(() => {
    setShowSuccessAnimation(false);
    if (poseMatched && interactionsEnabled) {
      if (!poseDetectionDisabled) setPoseDetectionDisabled(true);
      setVideoHasEnded(false);
      setShouldPlayVideo(true);
    }
  }, [poseMatched, interactionsEnabled, poseDetectionDisabled]);

  // 모달 외부 클릭 닫기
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
  const ttsAudioRef = useRef(new Audio());
  const lastUrlRef = useRef(null);
  const stopFlagRef = useRef(false);
  const speakSeqRef = useRef(0);
  const devSkipFirstRunRef = useRef(process.env.NODE_ENV === 'development');

  const playOnce = (objectUrl) =>
    new Promise((resolve, reject) => {
      const a = ttsAudioRef.current;
      a.playbackRate = 0.9;
      a.volume = 0.5;
      a.src = objectUrl;
      a.onended = () => resolve(); 
      // a.onended = () => {
      //   setSpeakActive(true);
      //   resolve();
      // };
      a.onerror = (e) => reject(e);
      a.play().catch(reject);
    });

  const speakBySentences = async (text, mySeq) => {
    if (!text?.trim()) return;

    const sentences =
      text.replace(/\n+/g, ' ').match(/[^.!?…]+[.!?…]?/g) || [text];

    stopFlagRef.current = false;
    setFollowReady(false);

    for (const raw of sentences) {
      if (stopFlagRef.current || speakSeqRef.current !== mySeq) break;
      const s = raw.trim();
      if (!s) continue;

      try {
        if (lastUrlRef.current) URL.revokeObjectURL(lastUrlRef.current);

        const url = await fetchTtsObjectUrl(s, actualVoice);

        if (stopFlagRef.current || speakSeqRef.current !== mySeq) {
          URL.revokeObjectURL(url);
          break;
        }

        lastUrlRef.current = url;
        await playOnce(url);
      } catch (e) {
        console.warn('TTS 문장 재생 실패:', e);
      }
    }

    if (
      !stopFlagRef.current &&
      speakSeqRef.current === mySeq &&
      lastUrlRef.current
    ) {
      URL.revokeObjectURL(lastUrlRef.current);
      lastUrlRef.current = null;
    }
    if (!stopFlagRef.current && speakSeqRef.current === mySeq) {
      setFollowReady(true);
    }
  };

  const stopTts = () => {
    stopFlagRef.current = true;
    try {
      ttsAudioRef.current.pause();
    } catch {}
    if (lastUrlRef.current) {
      URL.revokeObjectURL(lastUrlRef.current);
      lastUrlRef.current = null;
    }
    setFollowReady(false);
  };

  useEffect(() => {
    return () => stopTts();
  }, []);

  useEffect(() => {
    if (!narrationEnabled) return;

    if (devSkipFirstRunRef.current) {
      devSkipFirstRunRef.current = false;
      return;
    }

    const mySeq = ++speakSeqRef.current;
    stopTts();
    speakBySentences(currentContent, mySeq);

    return () => {
      speakSeqRef.current++;
      stopTts();
    };
  }, [currentPage, currentContent, narrationEnabled, actualVoice]);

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

  /* =======================
     JSX 반환
  ======================= */
  return (
    <div className="readBook-container">
      {/* 책 배경 + 본문 */}
      <div className="read-back-wrapper">
        <img src={Book} alt="book" className="read-back" />
        <div className="book-picture">
          {currentPageData?.pageUrl &&
            (hasInteractions ? (
              <video
                ref={videoRef}
                src={currentPageData.pageUrl}
                className="book-media"
                loop={poseDetectionDisabled ? false : interactionsEnabled}
                muted
                playsInline
                style={showSuccessLottie ? { visibility: 'hidden' } : undefined}
              />
            ) : (
              <img
                src={currentPageData.pageUrl}
                alt="삽화"
                className="book-media"
              />
            ))}
        </div>

        {showSuccessLottie && successAnimationData && (
          <div className="success-lottie-container" key={animationKey}>
            <Lottie
              key={`${animationKey}-left`}
              play
              loop={false}
              animationData={successAnimationData}
              className="success-lottie success-lottie-left"
              onComplete={handleSuccessAnimationComplete}
            />
            <Lottie
              key={`${animationKey}-right`}
              play
              loop={false}
              animationData={successAnimationData}
              className="success-lottie success-lottie-right"
            />
          </div>
        )}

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
          <PoseDetector
            onResult={handlePoseResult}
            disabled={poseDetectionDisabled}
          />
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
      <button className="readBook-homeBtn" onClick={() => window.history.back()}>
        <img src={home} alt="홈으로" />
      </button>

      {/* StoryMap 버튼 */}
      {currentPageData?.storyMap && (
        <StoryMapBtn onClick={() => setIsStoryMapOpen(true)} />
      )}

      {/* FollowSpeak 모달 */}
      {speakActive && followReady && !!currentPageSentence && (
        <div
          className="followSpeak-overlay"
          onClick={() => {
            setSpeakActive(false);
            setFollowReady(false);
          }}
        >
          <div
            className="followSpeak-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <FollowSpeak sentence={currentPageSentence} />
          </div>
        </div>
      )}
      {/* {speakActive &&
        Array.isArray(readingSentences) &&
        readingSentences.length > 0 && (
          <FollowSpeak sentence={readingSentences[currentPage - 1]?.readingSentence} />
        )} */}

      {/* StoryMap 모달 */}
      {isStoryMapOpen && (
        <div
          className="storyMap-overlay"
          onClick={() => setIsStoryMapOpen(false)}
        >
          <div className="storyMap-modal" onClick={(e) => e.stopPropagation()}>
            <StoryMap
              storyMap={currentPageData.storyMap}
              voice={actualVoice}
              autoRead={true} />
            <button
              className="storyMap-close"
              onClick={() => setIsStoryMapOpen(false)}
            >
              닫기
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
