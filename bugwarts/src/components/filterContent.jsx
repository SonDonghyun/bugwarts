import React, { useState } from 'react';
import './filterContent.css';
import checkBtn from '../assets/checkBtn.png';
import cancleBtn from '../assets/checkBtn.png';

export default function FilterContent({ label }) {
  const [isChecked, setIsChecked] = useState(false); // 초기에는 취소 버튼

  return (
    <div className="filtercontent-container">
      <div className="filtercontent-text">{label}</div>
      {/* props로 받은 텍스트 */}
      <div className="filtercontent-Btn">
        <img
          src={isChecked ? checkBtn : cancleBtn}
          alt={isChecked ? 'check' : 'cancel'}
          onClick={() => setIsChecked(!isChecked)} // 클릭할 때마다 토글
          style={{ cursor: 'pointer' }}
        />
      </div>
    </div>
  );
}
