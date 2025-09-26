import React from 'react';
import './bookCard.css';

export default function BookCard({ image, title, progress, onClick }) {
  return (
    <div className="bc-card" onClick={onClick}>
      <div className="bc-image-wrapper">
        <img src={image} alt={title} className="bc-image" />
        <div className="bc-progress">{progress}%</div>
      </div>
      <div className="bc-title-wrapper">
        <div className="bc-title">{title}</div>
      </div>
    </div>
  );
}
