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
import { fetchTtsObjectUrl, fetchMyRecordingPlayableUrl } from '../api';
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

  // 🔊 낭독 설정: 로컬스토리지에서 로드 (없으면 기본 false/친구)
  const [narrationEnabled, setNarrationEnabled] = useState(
    localStorage.getItem('narrationEnabled') === 'true'
  );
  const [narrationVoice, setNarrationVoice] = useState(
    localStorage.getItem('narrationVoice') || 'friend' // mom|dad|friend|me
  );

  // UI 키 → 백엔드 TTS 보이스명 매핑 (백엔드 /tts/input?voice=...)
  const VOICE_NAME = { mom: 'shimmer', dad: 'onyx', friend: 'sage' };
  const getTtsVoiceName = (voiceKey) => VOICE_NAME[voiceKey] ?? 'shimmer'; // 기본 엄마
  const isMeVoice = narrationVoice === 'me';
  // StoryMap 등에 전달할 음성(‘나’는 엄마로 폴백)
  const actualVoice = isMeVoice ? getTtsVoiceName('mom') : getTtsVoiceName(narrationVoice);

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
    setActActive,
  } = useBookStore();

  // 페이지 진입 시 store에서 데이터 가져오기
  useEffect(() => {
    if (!pages || pages.length === 0) {
      fetchBookDetail();
    }
  }, [pages, fetchBookDetail]);

  const [isStoryMapOpen, setIsStoryMapOpen] = useState(false);

  // 현재 페이지 데이터
  const currentPageData = pages.find((p) => p.pageNumber === currentPage);
  const currentContent = currentPageData?.content || '';

  // 현재 페이지의 발화 문장만 사용
  const currentPageSentence =
    typeof currentPageData?.readingSentence === 'string'
      ? currentPageData.readingSentence.trim()
      : '';

  const hasInteractions =
    Array.isArray(currentPageData?.interactionList) &&
    currentPageData.interactionList.length > 0;

  const pageUrl = currentPageData?.pageUrl ?? '';
  const pageUrlExtension =
    typeof pageUrl === 'string'
      ? pageUrl.split('#')[0]?.split('?')[0]?.split('.').pop()?.toLowerCase()
      : '';
  const isVideoBackground = hasInteractions && pageUrlExtension === 'mp4';

  const firstInteractionId = hasInteractions
    ? currentPageData.interactionList?.[0]?.interactionId
    : null;

  const interactionsEnabled = actActive && hasInteractions;
  const showSuccessLottie =
    interactionsEnabled && showSuccessAnimation && successAnimationData;

  // ✅ BookModal이 저장한 speak/act를 로컬스토리지에서 불러와 스토어에 반영
  const [togglesHydrated, setTogglesHydrated] = useState(false);
  useEffect(() => {
    const s = localStorage.getItem('speakActive');
    const a = localStorage.getItem('actActive');
    if (s !== null) setSpeakActive(s === 'true');
    if (a !== null) setActActive(a === 'true');
    setTogglesHydrated(true);
  }, [setSpeakActive, setActActive]);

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
      if (poseDetectionDisabled) return;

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
    if (!videoEl || !isVideoBackground) return;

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
  }, [
    shouldPlayVideo,
    actActive,
    currentPage,
    currentPageData?.pageUrl,
    poseDetectionDisabled,
    videoHasEnded,
    isVideoBackground,
  ]);

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl || !isVideoBackground) return;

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
  }, [currentPageData?.pageUrl, isVideoBackground]);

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
     🔊 TTS/녹음 낭독
  ======================= */
  const ttsAudioRef = useRef(new Audio());
  const lastUrlRef = useRef(null);      // 마지막 재생 URL (blob 또는 http)
  const stopFlagRef = useRef(false);
  const speakSeqRef = useRef(0);
  const devSkipFirstRunRef = useRef(import.meta.env?.MODE === 'development');

  const revokeIfBlob = (url) => {
    if (url && typeof url === 'string' && url.startsWith('blob:')) {
      try { URL.revokeObjectURL(url); } catch {}
    }
  };

  const playOnce = (objectOrHttpUrl) =>
    new Promise((resolve, reject) => {
      const a = ttsAudioRef.current;
      a.playbackRate = 0.9;
      a.volume = 0.5;
      a.src = objectOrHttpUrl;
      a.onended = () => resolve();
      a.onerror = (e) => reject(e);
      a.play().catch(reject);
    });

  // 페이지의 내 녹음 URL 가져오기: 우선 페이지 데이터 필드, 없으면 API 조회
  const resolveMyRecordingUrl = async () => {
    const inline =
      currentPageData?.myRecordingUrl ||
      currentPageData?.memberAudioUrl ||
      null;
    if (inline) return inline;

    // 없으면 API 조회
    return await fetchMyRecordingPlayableUrl(bookId, currentPage);
  };

  // voiceKey: 'mom' | 'dad' | 'friend' | 'me'
  const speakPage = async (text, mySeq, voiceKey) => {
    if (!text?.trim()) return;

    stopFlagRef.current = false;
    setFollowReady(false);

    // 1) '나'면 내 녹음 우선
    if (voiceKey === 'me') {
      try {
        const recUrl = await resolveMyRecordingUrl();
        if (stopFlagRef.current || speakSeqRef.current !== mySeq) {
          if (recUrl?.startsWith?.('blob:')) revokeIfBlob(recUrl);
          return;
        }
        if (recUrl) {
          lastUrlRef.current = recUrl;
          try { await playOnce(recUrl); } catch (e) { console.warn('내 녹음 재생 실패:', e); }
          if (!stopFlagRef.current && speakSeqRef.current === mySeq) setFollowReady(true);
          return; // 녹음이 있으면 여기서 끝
        }
      } catch (e) {
        console.warn('내 녹음 조회 실패:', e);
      }
      // 녹음 없으면 엄마 음성으로 폴백
      voiceKey = 'mom';
    }

    // 2) TTS (엄마/아빠/친구, 혹은 폴백된 엄마)
    const voiceName = getTtsVoiceName(voiceKey);
    const sentences = text.replace(/\n+/g, ' ').match(/[^.!?…]+[.!?…]?/g) || [text];

    for (const raw of sentences) {
      if (stopFlagRef.current || speakSeqRef.current !== mySeq) break;
      const s = raw.trim();
      if (!s) continue;
      try {
        // 기존 blob URL 정리
        revokeIfBlob(lastUrlRef.current);

        const url = await fetchTtsObjectUrl(s, voiceName); // 백엔드 /tts/input 사용
        if (stopFlagRef.current || speakSeqRef.current !== mySeq) {
          revokeIfBlob(url);
          break;
        }
        lastUrlRef.current = url;
        await playOnce(url);
      } catch (e) {
        console.warn('TTS 재생 실패:', e);
      }
    }

    if (!stopFlagRef.current && speakSeqRef.current === mySeq) {
      revokeIfBlob(lastUrlRef.current);
      lastUrlRef.current = null;
      setFollowReady(true);
    }
  };

  const stopTts = () => {
    stopFlagRef.current = true;
    try { ttsAudioRef.current.pause(); } catch {}
    revokeIfBlob(lastUrlRef.current);
    lastUrlRef.current = null;
    setFollowReady(false);
  };

  // 컴포넌트 unmount 시 정리
  useEffect(() => () => stopTts(), []);

  // 📌 스위치 ON일 때만 낭독, 음성 변경/페이지 변경 시 다시 실행
  useEffect(() => {
    if (!narrationEnabled) return; // 스위치 OFF면 아무것도 안 함

    if (devSkipFirstRunRef.current) {
      devSkipFirstRunRef.current = false;
      return;
    }

    const mySeq = ++speakSeqRef.current;
    stopTts();
    speakPage(currentContent, mySeq, narrationVoice);

    return () => {
      speakSeqRef.current++;
      stopTts();
    };
  }, [currentPage, currentContent, narrationEnabled, narrationVoice]);

  // ❌ 읽는 중엔 설정 변경 반영 금지: storage 동기화 제거
  // (의도적으로 없음)

  // 스토어의 selectedReader가 들어오면 동기화(같은 탭 내 변경)
  useEffect(() => {
    if (selectedReader && selectedReader !== narrationVoice) {
      setNarrationVoice(selectedReader); // mom|dad|friend|me
    }
  }, [selectedReader]);

  /* =======================
     JSX
  ======================= */
  return (
    <div className="readBook-container">
      {/* 책 배경 + 본문 */}
      <div className="read-back-wrapper">
        <img src={Book} alt="book" className="read-back" />
        <div className="book-picture">
          {currentPageData?.pageUrl &&
            (isVideoBackground ? (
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

      {/* VoiceModal (녹음) — 말하기 ON일 때만 마운트 */}
      {togglesHydrated && speakActive && (
        <div className="read-voiceModal">
          <VoiceModal
            key={`${bookId}-${currentPage}`}   // 페이지 바뀌면 녹음 세션 초기화
            bookId={bookId}
            pageNumber={currentPage}
          />
        </div>
      )}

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

      {/* FollowSpeak 모달: TTS/녹음 재생 완료 후 표시 */}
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

      {/* StoryMap 모달 (나=엄마로 폴백) */}
      {isStoryMapOpen && (
        <div
          className="storyMap-overlay"
          onClick={() => setIsStoryMapOpen(false)}
        >
          <div className="storyMap-modal" onClick={(e) => e.stopPropagation()}>
            <StoryMap
              storyMap={currentPageData.storyMap}
              voice={actualVoice}
              autoRead={true}
            />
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
