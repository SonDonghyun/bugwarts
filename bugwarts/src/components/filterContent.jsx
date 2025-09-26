import React, { useState } from 'react';
import './filterContent.css';
import checkBtn from '../assets/checkBtn.png';
import cancleBtn from '../assets/cancleBtn.png';
import { useUserStore } from '../stores/useUserStore';

export default function FilterContent({ label, type }) {
  const [isChecked, setIsChecked] = useState(false); // 초기에는 취소 버튼
  const { setMinpage, setMaxpage, setProtagonist, fetchBookSearch } = useUserStore();

  const handleClick = () => {
    setIsChecked(!isChecked);

    if (type === "page") {
      if (label === "1 - 3 장") {
        setMinpage(1);
        setMaxpage(3);
      } else if (label === "4 - 9 장") {
        setMinpage(4);
        setMaxpage(9);
      } else if (label === "10 ~ 장") {
        setMinpage(10);
        setMaxpage(1000);
      }
    } else if (type === "protagonist") {
      setProtagonist(label.replace(/\s/g, ""));   // 스페이스, 탭, 줄바꿈 등 모든 공백 제거
    }

    const { keyword, minpage, maxpage, protagonist } = useUserStore.getState();
    const searchRes = fetchBookSearch({ keyword, minpage, maxpage, protagonist })
  };

  return (
    <div className="filtercontent-container">
      <div className="filtercontent-text">{label}</div>
      {/* props로 받은 텍스트 */}
      <div className="filtercontent-Btn">
        <img
          src={isChecked ? checkBtn : cancleBtn}
          alt={isChecked ? 'check' : 'cancel'}
          onClick={ handleClick } 
          style={{ cursor: 'pointer' }}
        />
      </div>
    </div>
  );
}
