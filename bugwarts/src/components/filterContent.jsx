import React, { useState } from 'react';
import './filterContent.css';
import checkBtn from '../assets/checkBtn.png';
import cancleBtn from '../assets/cancleBtn.png';
import { useUserStore } from '../stores/useUserStore';

export default function FilterContent({ label, type }) {  
  const {
    pageList,
    protagonistList,
    setPageList,
    setProtagonistList,
    fetchBookSearch
  } = useUserStore();

  const isChecked = type === "page" 
    ? pageList[label] 
    : protagonistList[label];

  const handleClick = () => {
    if (type === "page") {
      setPageList(label, !isChecked);
    } else if (type === "protagonist") {
      setProtagonistList(label, !isChecked);
    }

    fetchBookSearch();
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
