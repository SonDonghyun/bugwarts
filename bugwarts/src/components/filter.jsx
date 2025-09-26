import React from 'react';
import FilterContent from './filterContent';
import { useUserStore } from "../stores/useUserStore";
import './filter.css';

export default function Filter({ onClose }) {
  const { pageList, protagonistList } = useUserStore();

  return (
    // 여기서 stopPropagation() → 내부 클릭은 전파 안 되게 막음
    <div className="filter-content" onClick={(e) => e.stopPropagation()}>
      <div className="filter-bottom">
        <div className="filter-background">
          <div className="filter-title">페이지 수</div>
          {Object.keys(pageList).map((label, idx) => (
            <FilterContent key={idx} label={label} type="page" />
          ))}
        </div>
        <div className="filter-background">
          <div className="filter-title">주인공</div>
          {Object.keys(protagonistList).map((label, idx) => (
            <FilterContent key={idx} label={label} type="protagonist" />
          ))}
        </div>
      </div>
    </div>
  );
}
