import './dottedCard.css';
import React from 'react';
import '../font/merona.css';

function DottedCard({
  width = 120,
  height = 120,
  bgColor = '#0a4a86',
  borderColor = '#fff',
  textColor = '#000',
  style = {},
  children,
}) {
  return (
    <div
      className="dotted-card"
      style={{ backgroundColor: bgColor, width, height, ...style }}
    >
      <div
        className="dotted-border"
        style={{
          borderColor,
          color: textColor,
          borderRadius: style.borderRadius || '20px',
        }}
      >
        {children}
      </div>
    </div>
  );
}

export default DottedCard;
