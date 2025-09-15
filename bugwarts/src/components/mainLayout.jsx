import React from 'react';
import Sidebar from './sideBar';
import './mainLayout.css';
import DottedCard from './dottedCard';
import SearchBox from './searchBox.jsx';

export default function MainLayout({ children }) {
  return (
    <div className="main-layout">
      <div className="side">
        <div className="bar">
          <Sidebar />
        </div>
      </div>

      <div className="main-content">
        <div className="search-fix">
          <SearchBox />
        </div>
        <div className="card-warpper">
          <DottedCard
            width="100%" // 전체 영역 차지 (비율 조정 가능)
            height="100%"
            bgColor="#FFD93D" // 노란색 배경
            borderColor="#FF7A1A" // 주황색 테두리
          >
            <div className="yellow-card-inner">{children}</div>
          </DottedCard>
        </div>
      </div>
    </div>
  );
}
