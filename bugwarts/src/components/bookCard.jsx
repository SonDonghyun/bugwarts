import React from 'react';
import './bookCard.css';

export default function BookCard({ image, title, progress }) {
  return (
    <div className="book-card">
      {/* 입체 책 카드: 책 표지만 보여줌 */}
      <div className="book-card-inner">
        <img src={image} alt={title} className="book-image" />

        {/* hover overlay */}
        <div className="book-overlay">
          <span>{progress}%</span>
        </div>
      </div>

      {/* 책 제목을 담은 흰색 네모 */}
      <div className="book-title-box">
        <div className="book-title">{title}</div>
      </div>
    </div>
  );
}
