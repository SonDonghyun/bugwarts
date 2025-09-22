import React, { useEffect, useRef, useState } from "react";

export default function TTS({ context }) {
  const audioRef = useRef(null);
  const urlRef = useRef(null);
  const [needUserAction, setNeedUserAction] = useState(false); // 자동재생 막힐 때만 노출

  useEffect(() => {
    const playTTS = async () => {
      if (!context?.trim()) return;

      // 이전 URL 정리
      if (urlRef.current) {
        URL.revokeObjectURL(urlRef.current);
        urlRef.current = null;
      }

      const res = await fetch("http://localhost:3001/gmsapi/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: context, voice: "nova" }),
      });

      // 응답 검증: 컨텐츠 타입/크기 확인
      const ct = res.headers.get("content-type") || "";
      if (!res.ok || !ct.includes("audio/")) {
        console.warn("TTS 응답이 오디오가 아님:", res.status, ct, await res.text().catch(()=>"" ));
        return;
      }

      const blob = await res.blob();
      if (blob.size === 0) {
        console.warn("빈 오디오(blob size 0)");
        return;
      }

      const url = URL.createObjectURL(blob);
      urlRef.current = url;

      if (audioRef.current) {
        audioRef.current.src = url;
        audioRef.current.muted = false;   // 혹시 몰라 확실히 해둠
        audioRef.current.volume = 1.0;

        try {
          await audioRef.current.play();  // 자동재생 시도
          setNeedUserAction(false);       // 재생 성공
        } catch (err) {
          // 자동재생 차단된 경우 조용히 실패 → 1회 클릭 유도
          console.warn("자동재생 차단:", err);
          setNeedUserAction(true);
        }
      }
    };

    playTTS();

    return () => {
      if (urlRef.current) {
        URL.revokeObjectURL(urlRef.current);
        urlRef.current = null;
      }
    };
  }, [context]);

  // 자동재생이 막혔을 때만 아주 작은 버튼 노출 (한 번 클릭하면 이후 자동으로 됩니다)
  return (
    <>
      <audio ref={audioRef} controls style={{ display: "none" }} />
      {needUserAction && (
        <button
          onClick={async () => {
            try { await audioRef.current?.play(); setNeedUserAction(false); } catch {}
          }}
          style={{ position: "fixed", bottom: 12, right: 12 }}
        >
          사운드 켜기
        </button>
      )}
    </>
  );
}
