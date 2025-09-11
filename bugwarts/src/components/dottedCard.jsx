import './dottedCard.css';
import React from 'react';
import '../font/merona.css';

function DottedCard({
  width = 120, // props 안 주면 기본 크기
  height = 120,
  bgColor = '#0a4a86', // 기본 파란 배경
  borderColor = '#fff', // 기본 흰 점선
  children,
}) {
  return (
    <div
      className="dotted-card"
      style={{ backgroundColor: bgColor, width, height }}
    >
      <div className="dotted-border" style={{ borderColor }}>
        {children}
      </div>
    </div>
  );
}

export default DottedCard;
