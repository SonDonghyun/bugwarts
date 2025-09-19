// App.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import PoseDetector from "./components/PoseDetector.jsx";

// tts
import OpenAI from 'openai';
import { playAudio } from 'openai/helpers/audio';

export default function App() {
  const [page, setPage] = useState(0);
  const [matched, setMatched] = useState(false); // 현재 페이지에서 동작 인식 성공 여부
  const videoRef = useRef(null);

  const dummyData = useMemo(
    () => [
      { id: 1,
        content: "강아지 포비는 오늘도 유치원에 갔어요.",
        isInteraction: false,
        interactionNum: null,
        assetSrc: "/poby/포비1.png",
      },
      { id: 2,
        content: "포비는 친구들을 만나면 항상 반갑게 인사해요.",
        isInteraction: true, 
        interactionNum: 2,   
        assetSrc: "/poby/포비2.mp4",
      },
      { id: 3,
        content: "오늘은 유치원에 새로운 친구가 오는 날이래요!",
        isInteraction: false,
        interactionNum: null,
        assetSrc: "/poby/포비3.png",
      },
      { id: 4,
        content: "새로운 친구가 누구일지 기대에 가득차 상상해 보아요.",
        isInteraction: false,
        interactionNum: null,
        assetSrc: "/poby/포비4.png",
      },
      { id: 5,
        content: "옆 집 사는 고양이 나비가 유치원에 왔네요!",
        isInteraction: false,
        interactionNum: null,
        assetSrc: "/poby/포비5.png",
      },
      { id: 6,
        content: "포비는 반가운 마음에 나비에게 달려갔어요. 나비야, 반가워!",
        isInteraction: true, 
        interactionNum: 0,   
        assetSrc: "/poby/포비6.mp4",
      },
    ],
  );

  const current = dummyData[page];
  const lastIndex = dummyData.length - 1;

  // tts 설정
  const openai = new OpenAI();
  const instruction = "Voice Affect: Soft, gentle, soothing; embody tranquility. \n\n Tone: Calm, reassuring, peaceful; convey genuine warmth and serenity. \n\n Pacing: Slow, deliberate, and unhurried; pause gently after instructions to allow the listener time to relax and follow along. \n\n Emotion: Deeply soothing and comforting; express genuine kindness and care. \n\n Pronunciation: Smooth, soft articulation, slightly elongating vowels to create a sense of ease. \n\n Pauses: Use thoughtful pauses, especially between breathing instructions and visualization guidance, enhancing relaxation and mindfulness."

  // 페이지 바뀔 때 상태/비디오 초기화
  useEffect(() => {
    setMatched(false);
    if (videoRef.current) {
      try {
        videoRef.current.pause();
        videoRef.current.currentTime = 0;
        videoRef.current.load?.();
      } catch {}
    }
  }, [page]);

  const handlePrev = () => setPage((p) => Math.max(0, p - 1));
  const handleNext = () => setPage((p) => Math.min(lastIndex, p + 1));

  // PoseDetector(웹캠)에서 결과 받기 → 인터랙션 페이지에서만 사용
  const handlePoseResult = ({ idx }) => {
    if (!current?.isInteraction || matched) return;
    const target = current.interactionNum; // isInteraction=true면 숫자라고 가정
    if (idx === target) {
      // 1) 영상 재생
      videoRef.current?.play?.().catch(() => {
        console.warn("Autoplay prevented by browser.");
      });
      // 2) 매칭 완료 처리: 카메라 인식 끄기(= PoseDetector 언마운트)
      setMatched(true);
    }
  };

  return (
    <div style={{ width: 520 }}>
      {/* 콘텐츠 뷰어 */}
      <div
        style={{
          width: 500,
          height: 700,
          overflow: "hidden",
          borderRadius: 12,
          border: "1px solid #ddd",
          position: "relative",
        }}
      >
        {current.isInteraction ? (
          <video
            key={current.id} // 페이지 변경 시 리마운트
            ref={videoRef}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
            controls={false}
            playsInline
            muted         // 자동재생 정책 대비 권장
            preload="auto"
          >
            <source src={current.assetSrc} type="video/mp4" />
          </video>
        ) : (
          <img
            key={current.id}
            src={current.assetSrc}
            alt={`page-${current.id}`}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
            draggable={false}
          />
        )}

        {/* 인터랙션 안내 문구 (매칭 전) */}
        {current.isInteraction && !matched && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 24,
              fontWeight: 700,
              color: "#fff",
              background: "rgba(0,0,0,0.35)",
            }}
          >
            동작을 해보세요
          </div>
        )}
      </div>

      <div>
        {current.content}
      </div>

      {/* 네비게이션 영역 */}
      <div style={{ marginTop: 12, display: "flex", gap: 8, alignItems: "center" }}>
        {/* isInteraction=false -> Prev/Next 항상 표시 */}
        {!current.isInteraction && (
          <>
            <button onClick={handlePrev} disabled={page === 0}>⟵ Prev</button>
            <span style={{ flex: 1, textAlign: "center" }}>
              {page + 1} / {dummyData.length}
            </span>
            <button onClick={handleNext} disabled={page === lastIndex}>Next ⟶</button>
          </>
        )}

        {/* isInteraction=true -> 매칭 전에는 버튼 숨김 + 문구만 위 오버레이로 표시
            매칭 후에는 Next 버튼만 표시 */}
        {current.isInteraction && matched && (
          <>
            <span style={{ flex: 1, textAlign: "center" }}>
              {page + 1} / {dummyData.length}
            </span>
            <button onClick={handleNext} disabled={page === lastIndex}>Next ⟶</button>
          </>
        )}
      </div>

      {/* 포즈 감지: 인터랙션 페이지에서만, 그리고 매칭 전까지만 켜두기
          (매칭되면 언마운트되어 카메라 인식이 자동으로 꺼짐) */}
      {current.isInteraction && !matched && (
        <PoseDetector
          onResult={handlePoseResult}
        />
      )}
    </div>
  );
}
