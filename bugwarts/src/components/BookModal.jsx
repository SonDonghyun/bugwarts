// src/components/BookModal.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './BookModal.css';
import BookBg from '../assets/Book.png';
import DottedCard from './dottedCard';
import ModalRed from '../assets/ModalRed.png';
import ModalGreen from '../assets/ModalGreen.png';

import { useBookStore } from '../stores/useBookStore.js';
import { useAuthStore } from '../stores/useAuthStore';
import HomeModal from './homeModal.jsx';

const voiceMap = { 엄마: 'mom', 아빠: 'dad', 친구: 'friend', 나: 'me' };
const revMap = { mom: '엄마', dad: '아빠', friend: '친구', me: '나' };

export default function BookModal({ isOpen, onClose, bookId }) {
  const navigate = useNavigate();
  const {
    title,
    plot,
    cover,
    progress,
    interactions,
    readingSentences,
    fetchBookDetail,
    setSelectedReader,
    setBookId,
    speakActive, setSpeakActive,
    actActive, setActActive,
  } = useBookStore();

  const { isLoggedIn } = useAuthStore();

  const [readActive, setReadActive] = useState(
    localStorage.getItem('narrationEnabled') === 'true'
  );
  const [selectedKor, setSelectedKor] = useState(() => {
    const saved = localStorage.getItem('narrationVoice'); // mom|dad|friend|me
    return saved ? revMap[saved] ?? null : null;
  });

  useEffect(() => {
    if (isOpen && bookId) {
      setBookId(bookId);
      fetchBookDetail(bookId);
    }
  }, [isOpen, bookId, fetchBookDetail, setBookId]);

  // ✅ 모달 열릴 때 이전 토글 상태 복구 (있으면)
  useEffect(() => {
    if (!isOpen) return;
    const s = localStorage.getItem('speakActive');
    const a = localStorage.getItem('actActive');
    if (s !== null) setSpeakActive(s === 'true');
    if (a !== null) setActActive(a === 'true');
  }, [isOpen, setSpeakActive, setActActive]);

  if (!isOpen) return null;

  const persistNarrationPrefs = (enabled, korLabelOrNull) => {
    localStorage.setItem('narrationEnabled', String(enabled));
    if (enabled) {
      const key = korLabelOrNull
        ? voiceMap[korLabelOrNull]
        : localStorage.getItem('narrationVoice') || 'friend';
      localStorage.setItem('narrationVoice', key); // mom|dad|friend|me
    }
  };

  const handleToggleRead = () => {
    const next = !readActive;
    setReadActive(next);
    persistNarrationPrefs(next, selectedKor);
  };

  const handleSelectVoice = (kor) => {
    setSelectedKor(kor);
    const key = voiceMap[kor];    // mom|dad|friend|me
    setSelectedReader(key);       // 스토어에도 저장
    if (readActive) persistNarrationPrefs(true, kor);
  };

  const startReading = () => {
    // 시작 전 최종 동기화 (읽는 동안엔 바뀌지 않음)
    persistNarrationPrefs(readActive, selectedKor);
    const key =
      selectedKor ? voiceMap[selectedKor] : (localStorage.getItem('narrationVoice') || 'friend');
    setSelectedReader(key);

    // ✅ 말하기/행동하기 최종 선택값 저장 → ReadPage가 읽어서 적용
    localStorage.setItem('speakActive', String(speakActive));
    localStorage.setItem('actActive', String(actActive));

    navigate('/read');
  };

  if (!isLoggedIn) return <HomeModal />;

  return (
    <div className="modal-overlay">
      <div
        className="modal-content"
        style={{
          backgroundImage: `url(${BookBg})`,
          backgroundPosition: 'center',
          backgroundSize: 'cover',
        }}
      >
        <button className="modal-close" onClick={onClose}>✕</button>

        <div className="modal-left">
          <h2 className="modal-title">{title}</h2>
          <div className="cover-card">
            <img src={cover} alt={title} className="modal-image" />
          </div>
        </div>

        <div className="modal-right">
          {/* 진행률 */}
          <DottedCard
            width="20%"
            height="7%"
            bgColor="#023F86"
            borderColor="white"
            style={{ marginLeft: '75%', borderRadius: '100px' }}
          >
            <span style={{ color: 'white', fontWeight: 'bold', fontSize: '20px' }}>
              {progress ?? 0}%
            </span>
          </DottedCard>

          {/* 학습 박스 */}
          <DottedCard width="95%" height="30%" bgColor="#fff5dd" borderColor="orange">
            <div className="learning-box">
              <p className="plot-text">{plot}</p>

              <div className="word-section">
                <strong>학습 단어:</strong>
                {Array.isArray(interactions) ? (
                  interactions.map((word, idx) => (
                    <span key={idx} className="word-tag">{word?.action}</span>
                  ))
                ) : interactions ? (
                  <span className="word-tag">
                    {typeof interactions === 'object'
                      ? interactions.action ?? ''
                      : String(interactions)}
                  </span>
                ) : null}
              </div>

              <div className="sentence-section">
                <strong>발화 문장:</strong>
                <div className="sentence-tags">
                  {Array.isArray(readingSentences) ? (
                    readingSentences.find(s => s?.readingSentence)?.readingSentence && (
                      <span className="sentence-tag">
                        {readingSentences.find(s => s?.readingSentence)?.readingSentence}
                      </span>
                    )
                  ) : (
                    readingSentences && <span className="sentence-tag">{readingSentences}</span>
                  )}
                </div>
              </div>
            </div>
          </DottedCard>

          {/* 버튼 카드 */}
          <DottedCard width="95%" height="30%" bgColor="#023F86" borderColor="white">
            <div className="button-group">
              {/* 말하기 / 행동하기 */}
              <div className="button-row">
                <div className="btn-wrapper">
                  <span className="btn-label">말하기</span>
                  <button
                    className="btn-icon"
                    onClick={() => {
                      const next = !speakActive;
                      setSpeakActive(next);
                      console.log('📢 speakActive:', next ? 'ON' : 'OFF');
                    }}
                  >
                    <img src={speakActive ? ModalGreen : ModalRed} alt="말하기" />
                  </button>
                </div>

                <div className="btn-wrapper">
                  <span className="btn-label">행동하기</span>
                  <button
                    className="btn-icon"
                    onClick={() => setActActive(!actActive)}
                  >
                    <img src={actActive ? ModalGreen : ModalRed} alt="행동하기" />
                  </button>
                </div>
              </div>

              {/* 책 읽어주기 */}
              <div className="button-row">
                <div className={`btn-wrapper expand-btn ${readActive ? 'open' : ''}`}>
                  <span className="btn-label">책 읽어주기</span>
                  <button className="btn-icon" onClick={handleToggleRead}>
                    <img src={readActive ? ModalGreen : ModalRed} alt="toggle" />
                  </button>

                  <div className={`expand-content ${readActive ? 'open' : ''}`}>
                    {['엄마', '아빠', '친구', '나'].map((kor) => (
                      <button
                        key={kor}
                        className={selectedKor === kor ? 'selected' : ''}
                        onClick={() => handleSelectVoice(kor)}
                      >
                        {kor}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </DottedCard>

          {/* 읽기 시작 버튼 */}
          <DottedCard
            width="30%"
            height="7%"
            bgColor="#DC0527"
            borderColor="white"
            style={{
              marginLeft: '64%',
              borderRadius: '100px',
              marginTop: '5%',
              cursor: 'pointer',
              zIndex: 2000,
              position: 'relative'
            }}
          >
            <div
              style={{ width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
              onClick={startReading}
            >
              <p className="start-text"> 읽기 시작 </p>
            </div>
          </DottedCard>
        </div>
      </div>
    </div>
  );
}
