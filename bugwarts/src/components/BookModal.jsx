import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './BookModal.css';
import BookBg from '../assets/Book.png';
import DottedCard from './dottedCard';
import ModalRed from '../assets/ModalRed.png';
import ModalGreen from '../assets/ModalGreen.png';

// Zustand store import

import { useBookStore } from '../stores/useBookStore.js';
import { useAuthStore } from '../stores/useAuthStore';
import HomeModal from './homeModal.jsx';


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
  } = useBookStore();

  const [speakActive, setSpeakActive] = useState(false);
  const [actActive, setActActive] = useState(false);
  const [readActive, setReadActive] = useState(false);
  const [selected, setSelected] = useState(null);

  const { isLoggedIn } = useAuthStore();

  useEffect(() => {
    if (isOpen && bookId) {
      setBookId(bookId);
      fetchBookDetail(bookId);
    }
  }, [isOpen, bookId, fetchBookDetail]);

  if (!isOpen) return null;

  if(isLoggedIn) {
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
                {progress ?? 0}%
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
                  {console.log("📚 interactions 값:", interactions)}
                  {Array.isArray(interactions) ? (
                    interactions.map((word, idx) => (
                      <span key={idx} className="word-tag">
                        {word?.action}
                      </span>
                    ))
                  ) : interactions ? (
                    <span className="word-tag">
                      {typeof interactions === 'object' ? (interactions.action ?? '') : String(interactions)}
                    </span>
                  ) : null}
                </div>

                <div className="sentence-section">
                  <strong>발화 문장:</strong>
                  <div className="sentence-tags">
                    {Array.isArray(readingSentences) ? (
                      readingSentences.length > 0 && (
                        <span className="sentence-tag">
                          {readingSentences[0].readingSentence}
                        </span>
                      )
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
                {/* 말하기 / 행동하기 */}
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

                {/* 책 읽어주기 */}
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
                          onClick={() => {
                            setSelected(item);
                            setSelectedReader(item); // ✅ store에 저장
                          }}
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
                onClick={() => navigate('/read')}
              >
                <p className="start-text"> 읽기 시작 </p>
              </div>
            </DottedCard>
          </div>
        </div>
      </div>
    );
  } else {
    return (
      <HomeModal />
    )
  }
}
