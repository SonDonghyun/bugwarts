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

import React, { useEffect, useRef, useState } from 'react';
import './storyMap.css';
import { fetchTtsObjectUrl } from '../api';

function StoryMap({ storyMap, readText, autoRead = true, voice = 'nova' }) {
  const containerRef = useRef(null);
  const audioRef = useRef(null);
  const [url, setUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [err, setErr] = useState(null);

  const extractText = () => {
    const el = containerRef.current;
    if (!el) return '';
    const txt = el.innerText || el.textContent || '';
    return (txt || '').trim();
  };

  useEffect(() => {
    let revoke;

    (async () => {
      setErr(null);
      setPlaying(false);
      setUrl(null);
      await new Promise(r => setTimeout(r, 0)); // DOM 렌더 한 틱 대기

      const text = (readText && readText.trim()) || extractText();
      if (!text) return;

      setLoading(true);
      try {
        const u = await fetchTtsObjectUrl(text, voice);
        setUrl(u);
        revoke = u;

        const a = audioRef.current;
        if (a) {
          a.src = u;
          a.currentTime = 0;
          if (autoRead) {
            try { await a.play(); setPlaying(true); } catch {}
          }
        }
      } catch (e) {
        setErr(e?.message || 'TTS 로드 실패');
      } finally {
        setLoading(false);
      }
    })();

    return () => {
      const a = audioRef.current;
      if (a) { a.pause(); a.src = ''; }
      if (revoke) URL.revokeObjectURL(revoke);
      setPlaying(false);
    };
  }, [storyMap, readText, voice, autoRead]);

  const play = async () => { try { await audioRef.current?.play(); setPlaying(true); } catch {} };
  const pause = () => { audioRef.current?.pause(); setPlaying(false); };
  const replay = async () => { if (!audioRef.current) return; audioRef.current.currentTime = 0; try { await audioRef.current.play(); setPlaying(true);} catch {} };

  return (
    <div className="storyMap-container">
      <div ref={containerRef}>{storyMap}</div>

      <div className="storyMap-tts" style={{ marginTop: 8, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <audio
          ref={audioRef}
          preload="auto"
          onEnded={() => setPlaying(false)}
          onPause={() => setPlaying(false)}
          onPlay={() => setPlaying(true)}
        />
        {loading && <span>음성 생성 중…</span>}
        {err && <span style={{ color: 'tomato' }}>{err}</span>}
        {!loading && !err && (
          <>
            {!playing ? (
              <button onClick={play} disabled={!url}>▶ 재생</button>
            ) : (
              <button onClick={pause}>⏸ 일시정지</button>
            )}
            <button onClick={replay} disabled={!url}>↺ 처음부터</button>
          </>
        )}
      </div>
    </div>
  );
}

export default StoryMap;