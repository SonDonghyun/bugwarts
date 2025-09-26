import { useState, useRef, useEffect } from 'react';
import { fetchBookRecord, saveRecording } from '../api';
import WaveSurfer from 'wavesurfer.js';
import MicrophonePlugin from 'wavesurfer.js/dist/plugin/wavesurfer.microphone.min.js';
import './voiceModal.css';
import voice from '../assets/voice.png';

function VoiceModal({ bookId, pageNumber }) {
  const [expanded, setExpanded] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [audioURL, setAudioURL] = useState(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const audioRef = useRef(null);

  const waveSurferRef = useRef(null);
  const waveformContainerRef = useRef(null);

   // TTS 제어 이벤트
   const stopNarration = () => {
     try { window.dispatchEvent(new CustomEvent('narration:stop')); } catch {}
   };
   const resumeNarration = () => {
     try { window.dispatchEvent(new CustomEvent('narration:resume')); } catch {}
   };

   // 이전 Blob URL 정리
   useEffect(() => {
     return () => {
       if (audioURL) URL.revokeObjectURL(audioURL);
     };
   }, [audioURL]);

  const handleClick = () => {
    if (!expanded) {
      startRecording();
      setExpanded(true);
    } else {
      stopRecording();
      setExpanded(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      if (!waveSurferRef.current) {
        waveSurferRef.current = WaveSurfer.create({
          container: waveformContainerRef.current,
          waveColor: '#023F86',
          progressColor: '#023F86',
          interact: false,
          cursorWidth: 0,
          height: 80,
          responsive: true,
          normalize: false,
          lineWidth: 5,
          plugins: [MicrophonePlugin.create()],
        });
      }

      // 마이크 시작
      waveSurferRef.current.microphone.start();

      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = async () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        if (audioURL) URL.revokeObjectURL(audioURL);
        const localUrl = URL.createObjectURL(blob);
        setAudioURL(localUrl);

        const fileName = `book-${bookId}-page-${pageNumber}-${Date.now()}.webm`
        const contentType = 'audio/webm';
        try {
          const presignedRes = await fetchBookRecord({ fileName, contentType });
          // ApiResponse 래핑 대비 (success/data/... 형태)
           const presignedUrl =
            presignedRes?.data?.presignedUrl ??
            presignedRes?.data?.url ??
            presignedRes?.url;
          if (!presignedUrl) throw new Error('Presigned URL이 없습니다.');

          const putResp = await fetch(presignedUrl, {
            method: 'PUT',
            headers: { 'Content-Type': contentType },
            body: blob,
          });
          if (!putResp.ok) {
            throw new Error(`S3 업로드 실패: ${putResp.status}`);
          }

          const saveRes = await saveRecording({ bookId, pageNumber, fileName });
        } catch (err) {
          console.error('업로드/저장 실패:', err);
        } finally {
           // 마이크 스트림 정리
           try {
             const tracks = mediaRecorderRef.current?.stream?.getTracks?.() || [];
             tracks.forEach((t) => t.stop());
           } catch {}
         }
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (err) {
      console.error('🎙️ 녹음 시작 오류:', err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);

    if (waveSurferRef.current?.microphone) {
      waveSurferRef.current.microphone.stop();
    }
  };

  useEffect(() => {
    if (audioURL && audioRef.current) {
      audioRef.current.load();
      audioRef.current.play().catch((err) => {
        console.warn('자동재생 실패:', err);
      });
    }
  }, [audioURL]);

  return (
    <div className="voiceModal-wrapper" onClick={handleClick}>
      <div className={`voiceModal-container ${expanded ? 'expanded' : ''}`}>
        <img src={voice} alt="voice" className="voice-icon" />
      </div>

      <div className={`voiceModal-bg ${expanded ? 'expanded' : ''}`}>
        <div
          ref={waveformContainerRef}
          style={{ width: '100%', height: '80px' }}
        />
      </div>

      {audioURL && (
        <audio
          ref={audioRef}
          src={audioURL}
          controls
          autoPlay
          style={{ display: 'none' }}
        />
      )}
    </div>
  );
}

export default VoiceModal;
