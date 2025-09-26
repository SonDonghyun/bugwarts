// import React, {useEffect, useRef, useState} from 'react';
// import './storyMap.css';
// import { fetchTtsObjectUrl } from '../api';

// function StoryMap({storyMap}) {
//   return (
//     <div className="storyMap-container">
//       {storyMap}
//     </div> );
// }

// export default StoryMap;

// import React, { useEffect, useRef, useState } from 'react';
// import './storyMap.css';
// import { fetchTtsObjectUrl } from '../api';

// function StoryMap({ storyMap, readText, autoRead = true, voice = 'nova' }) {
//   const containerRef = useRef(null);
//   const audioRef = useRef(null);
//   const [url, setUrl] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [playing, setPlaying] = useState(false);
//   const [err, setErr] = useState(null);

//   const extractText = () => {
//     const el = containerRef.current;
//     if (!el) return '';
//     const txt = el.innerText || el.textContent || '';
//     return (txt || '').trim();
//   };

//   useEffect(() => {
//     let revoke;

//     (async () => {
//       setErr(null);
//       setPlaying(false);
//       setUrl(null);
//       await new Promise(r => setTimeout(r, 0)); // DOM 렌더 한 틱 대기

//       const text = (readText && readText.trim()) || extractText();
//       if (!text) return;

//       setLoading(true);
//       try {
//         const u = await fetchTtsObjectUrl(text, voice);
//         setUrl(u);
//         revoke = u;

//         const a = audioRef.current;
//         if (a) {
//           a.src = u;
//           a.currentTime = 0;
//           if (autoRead) {
//             try { await a.play(); setPlaying(true); } catch {}
//           }
//         }
//       } catch (e) {
//         setErr(e?.message || 'TTS 로드 실패');
//       } finally {
//         setLoading(false);
//       }
//     })();

//     return () => {
//       const a = audioRef.current;
//       if (a) { a.pause(); a.src = ''; }
//       if (revoke) URL.revokeObjectURL(revoke);
//       setPlaying(false);
//     };
//   }, [storyMap, readText, voice, autoRead]);

//   const play = async () => { try { await audioRef.current?.play(); setPlaying(true); } catch {} };
//   const pause = () => { audioRef.current?.pause(); setPlaying(false); };
//   const replay = async () => { if (!audioRef.current) return; audioRef.current.currentTime = 0; try { await audioRef.current.play(); setPlaying(true);} catch {} };

//   return (
//     <div className="storyMap-container">
//       <div ref={containerRef}>{storyMap}</div>

//       <div className="storyMap-tts" style={{ marginTop: 8, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
//         <audio
//           ref={audioRef}
//           preload="auto"
//           onEnded={() => setPlaying(false)}
//           onPause={() => setPlaying(false)}
//           onPlay={() => setPlaying(true)}
//         />
//         {loading && <span>음성 생성 중…</span>}
//         {err && <span style={{ color: 'tomato' }}>{err}</span>}
//         {!loading && !err && (
//           <>
//             {!playing ? (
//               <button onClick={play} disabled={!url}>▶ 재생</button>
//             ) : (
//               <button onClick={pause}>⏸ 일시정지</button>
//             )}
//             <button onClick={replay} disabled={!url}>↺ 처음부터</button>
//           </>
//         )}
//       </div>
//     </div>
//   );
// }

// export default StoryMap;

import React, { useEffect, useRef } from 'react';
import './storyMap.css';
import { fetchTtsObjectUrl } from '../api';

// props
// - storyMap : 모달에 보여줄 JSX(지금처럼 카드 UI)
// - readText : 읽힐 "순수 텍스트" (권장). 없으면 DOM에서 텍스트 추출 시도.
// - voice    : 백엔드 보이스 이름 (기본 'nova')
// - autoRead : true면 모달 렌더 시 자동 재생 시도 (기본 true)
export default function StoryMap({ storyMap, readText, voice = 'nova', autoRead = true }) {
  const containerRef = useRef(null);
  const audioRef = useRef(new Audio());
  const lastUrlRef = useRef(null);

  // 모달 DOM에서 텍스트 추출 (readText 없을 때)
  const extractText = () => {
    const el = containerRef.current;
    return ((el?.innerText || el?.textContent || '') + '').trim();
  };

  useEffect(() => {
    let cancelled = false;

    async function run() {
      if (!autoRead) return;

      // DOM이 그려진 뒤 텍스트 추출을 위해 한 틱 대기
      await new Promise(r => setTimeout(r, 0));

      const text = (readText && readText.trim()) || extractText();
      if (!text) return; // 읽을 텍스트 없으면 아무 것도 하지 않음

      try {
        // 이전 URL 정리
        if (lastUrlRef.current) {
          URL.revokeObjectURL(lastUrlRef.current);
          lastUrlRef.current = null;
        }

        const url = await fetchTtsObjectUrl(text, voice);
        if (cancelled) {
          URL.revokeObjectURL(url);
          return;
        }

        lastUrlRef.current = url;

        const a = audioRef.current;
        a.src = url;
        a.playbackRate = 0.9;
        a.volume = 0.5;

        // 자동재생 시도 (사용자 클릭으로 모달을 연 경우 보통 허용됨)
        a.play().catch(() => {
          // 자동재생 차단시 UI는 그대로 두고 콘솔만 남김
          console.warn('[StoryMap] Autoplay blocked. User gesture required.');
        });
      } catch (e) {
        console.warn('[StoryMap] TTS 실패:', e);
      }
    }

    run();

    // 언마운트/변경 시 정리
    return () => {
      cancelled = true;
      try { audioRef.current.pause(); } catch {}
      if (lastUrlRef.current) {
        URL.revokeObjectURL(lastUrlRef.current);
        lastUrlRef.current = null;
      }
    };
    // storyMap/readText/voice 변경 시 다시 한 번 읽게 함
  }, [storyMap, readText, voice, autoRead]);

function StoryMap({ storyMap }) {
  return (
    <div className="storyMap-card">
      <div className="storyMap-content">
        <div ref={containerRef}>
          {storyMap}
        </div>
      </div>
      {/* 버튼/컨트롤 없음 */}
    </div>
  );
}}
