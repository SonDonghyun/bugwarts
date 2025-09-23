import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './BookModal.css';
import BookBg from '../assets/Book.png';
import DottedCard from './dottedCard';
import ModalRed from '../assets/ModalRed.png';
import ModalGreen from '../assets/ModalGreen.png';

// Zustand store import
import { useBookStore } from '../stores/useBookStore.js';

export default function BookModal({ isOpen, onClose, bookId }) {
  const navigate = useNavigate();

  // Zustand state 및 action 가져오기
  const {
    title,
    plot,
    cover,
    progress,
    interactions,
    readingSentences,
    setBookId,
    fetchBookDetail,
    setSelectedReader, // 선택 사용자 저장 액션
  } = useBookStore();

  const [speakActive, setSpeakActive] = useState(false);
  const [actActive, setActActive] = useState(false);
  const [readActive, setReadActive] = useState(false);
  const [selected, setSelected] = useState(null);

  // bookId가 바뀌면 store에 설정하고 데이터 fetch
  useEffect(() => {
    if (bookId) {
      setBookId(bookId);
      fetchBookDetail();
    }
  }, [bookId, setBookId, fetchBookDetail]);

  // 읽어줄 사람 선택
  const handleReaderSelect = (reader) => {
    setSelected(reader); // UI 상태
    setSelectedReader(reader); // store 상태
  };

  if (!isOpen) return null;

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
        <button className="modal-close" onClick={onClose}>
          ✕
        </button>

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
            <span
              style={{ color: 'white', fontWeight: 'bold', fontSize: '20px' }}
            >
              {progress}%
            </span>
          </DottedCard>

          {/* 학습 박스 */}
          <DottedCard
            width="95%"
            height="30%"
            bgColor="#fff5dd"
            borderColor="orange"
          >
            <div className="learning-box">
              <p className="plot-text">{plot}</p>

              <div className="word-section">
                <strong>학습 단어:</strong>
                <div className="word-tags">
                  {interactions?.map((word, idx) => (
                    <span key={idx} className="word-tag">
                      {word}
                    </span>
                  ))}
                </div>
              </div>

              <div className="sentence-section">
                <strong>발화 문장:</strong>
                <div className="sentence-tags">
                  {Array.isArray(readingSentences) ? (
                    readingSentences.map((sentence, idx) => (
                      <span key={idx} className="sentence-tag">
                        {sentence}
                      </span>
                    ))
                  ) : (
                    <span className="sentence-tag">{readingSentences}</span>
                  )}
                </div>
              </div>
            </div>
          </DottedCard>

          {/* 버튼 카드 */}
          <DottedCard
            width="95%"
            height="30%"
            bgColor="#023F86"
            borderColor="white"
          >
            <div className="button-group">
              <div className="button-row">
                <div className="btn-wrapper">
                  <span className="btn-label">말하기</span>
                  <button
                    className="btn-icon"
                    onClick={() => setSpeakActive(!speakActive)}
                  >
                    <img
                      src={speakActive ? ModalGreen : ModalRed}
                      alt="말하기 아이콘"
                    />
                  </button>
                </div>

                <div className="btn-wrapper">
                  <span className="btn-label">행동하기</span>
                  <button
                    className="btn-icon"
                    onClick={() => setActActive(!actActive)}
                  >
                    <img
                      src={actActive ? ModalGreen : ModalRed}
                      alt="행동하기 아이콘"
                    />
                  </button>
                </div>
              </div>

              <div className="button-row">
                <div
                  className={`btn-wrapper expand-btn ${
                    readActive ? 'open' : ''
                  }`}
                >
                  <span className="btn-label">책 읽어주기</span>
                  <button
                    className="btn-icon"
                    onClick={() => setReadActive(!readActive)}
                  >
                    <img
                      src={readActive ? ModalGreen : ModalRed}
                      alt="toggle"
                    />
                  </button>

                  <div className={`expand-content ${readActive ? 'open' : ''}`}>
                    {['엄마', '아빠', '친구'].map((item) => (
                      <button
                        key={item}
                        className={selected === item ? 'selected' : ''}
                        onClick={() => handleReaderSelect(item)}
                      >
                        {item}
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
              position: 'relative',
            }}
          >
            <div
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
              }}
              onClick={() => {
                console.log('선택 사용자:', selected);
                navigate('/read'); // store에 저장된 selectedReader는 /read에서 바로 사용 가능
              }}
            >
              <p className="start-text"> 읽기 시작 </p>
            </div>
          </DottedCard>
        </div>
      </div>
    </div>
  );
}
