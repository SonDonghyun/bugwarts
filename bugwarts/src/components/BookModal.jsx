import React, { useState } from 'react';
import './BookModal.css';
import BookBg from '../assets/Book.png';
import pizza from '../assets/PizzaBook.png';
import DottedCard from './dottedCard';
import ModalRed from '../assets/ModalRed.png';
import ModalGreen from '../assets/ModalGreen.png';

export default function BookModal({ isOpen, onClose, title, image }) {
  const [speakActive, setSpeakActive] = useState(false);
  const [actActive, setActActive] = useState(false);
  const [readActive, setReadActive] = useState(false);
  const [selected, setSelected] = useState(null);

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
          {/* <div className="modal-book"> */}
          <h2 className="modal-title">{title}</h2>
          <div className="cover-card">
            <img src={image} alt={title} className="modal-image" />
          </div>
          {/* </div> */}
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
            <span style={{ color: 'white', fontWeight: 'bold', fontSize:'20px' }}>20%</span>
          </DottedCard>

          {/* 학습 박스 */}
          <DottedCard
            width="95%"
            height="30%"
            bgColor="#fff5dd"
            borderColor="orange"
          >
            <div
              style={{
                fontSize: '105%',
                fontWeight: 'bold',
                textAlign: 'left',
                textColor: 'black',
                marginLeft: '2%',
              }}
            >
              <p>얼렁뚱땅 피자배달의 뚱뚱이는 피자를 만드는 수학자였어요</p>
              <p>우앙 피자 맛있겠다!</p>
              <br />
              <p>
                <strong>학습 단어:</strong> 얼렁 뚱땅, 피자, 배달
              </p>
              <p>
                <strong>발화 문장:</strong> 우엉 피자 맛있겠다
              </p>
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
                        onClick={() => setSelected(item)}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </DottedCard>

          <DottedCard
            width="30%"
            height="7%"
            bgColor="#DC0527"
            borderColor="white"
            style={{
              marginLeft: '64%',
              borderRadius: '100px',
              marginTop: '5%',
            }}
          >
            <p className="start-text"> 읽기 시작 </p>
          </DottedCard>
        </div>
      </div>
    </div>
  );
}
