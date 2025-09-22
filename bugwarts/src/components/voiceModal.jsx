import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import WaveSurfer from 'wavesurfer.js';
import MicrophonePlugin from 'wavesurfer.js/dist/plugin/wavesurfer.microphone.min.js';
import './voiceModal.css';

function VoiceModal({ pageId = 1 }) {
  const [expanded, setExpanded] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [audioURL, setAudioURL] = useState(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const audioRef = useRef(null);

  const waveSurferRef = useRef(null);
  const waveformContainerRef = useRef(null);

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

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const localUrl = URL.createObjectURL(blob);
        setAudioURL(localUrl);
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
        <img src="src/assets/voice.png" alt="voice" className="voice-icon" />
      </div>

      <div className={`voiceModal-bg ${expanded ? 'expanded' : ''}`}>
        <div
          ref={waveformContainerRef}
          // className="waveform-container"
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
