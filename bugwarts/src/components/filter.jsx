import React from 'react';
import FilterContent from './filterContent';
import './filter.css';

export default function Filter({ onClose }) {
  return (
    // 여기서 stopPropagation() → 내부 클릭은 전파 안 되게 막음
    <div className="filter-content" onClick={(e) => e.stopPropagation()}>
      <div className="filter-bottom">
        <div className="filter-background">
          <div className="filter-title">페이지 수</div>
          <FilterContent label="1 - 3 장" type="page" />
          <FilterContent label="4 - 9 장" type="page" />
          <FilterContent label="10 ~ 장" type="page" />
        </div>
        <div className="filter-background">
          <div className="filter-title">주인공</div>
          <FilterContent label="사 람" type="protagonist" />
          <FilterContent label="동 물" type="protagonist" />
          <FilterContent label="물 건" type="protagonist" />
        </div>
      </div>
    </div>
  );
}
