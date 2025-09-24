import React, { useState, useEffect, useRef } from 'react';
import Sidebar from './sideBar';
import './mainLayout.css';
import DottedCard from './dottedCard';
import SearchBox from './searchBox.jsx';
import { useLocation } from 'react-router-dom';
import Filter from './filter.jsx';
import filterImg from '../assets/filter.png';

export default function MainLayout({ children }) {
  const location = useLocation();
  const [showFilter, setShowFilter] = useState(false);
  const filterBoxRef = useRef(null); // 필터 전체를 감싸는 ref

  // 바깥 클릭 감지
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        showFilter &&
        filterBoxRef.current &&
        !filterBoxRef.current.contains(event.target)
      ) {
        setShowFilter(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showFilter]);

  return (
    <div className="main-layout">
      <div className="side">
        <div className="bar">
          <Sidebar />
        </div>
      </div>

      <div className="main-content">
        <div className="main-content-top">
          <div className="search-fix">
            <SearchBox />
          </div>

          {/* /search 일 때만 보이도록 조건부 렌더링 */}
          {location.pathname === '/search' && (
            <div className="filter-fix" ref={filterBoxRef}>
              <div
                className="FilterBox"
                onClick={() => setShowFilter(!showFilter)}
                style={{ cursor: 'pointer' }}
              >
                <DottedCard
                  width={showFilter ? '500px' : '11vw'}
                  height={showFilter ? '310px' : '10vh'}
                  bgColor="#F9E4B7"
                  borderColor="#ED6F00"
                >
                  {showFilter ? (
                    <Filter onClose={() => setShowFilter(false)} />
                  ) : (
                    <div className="filter-title">
                      <img src={filterImg} alt="필터" />
                      <div className="filter-title-text">필터</div>
                    </div>
                  )}
                </DottedCard>
              </div>
            </div>
          )}
        </div>

        <div className="card-warpper">
          <DottedCard
            width="100%"
            height="100%"
            bgColor="#FFD93D"
            borderColor="#FF7A1A"
          >
            <div className="yellow-card-inner">{children}</div>
          </DottedCard>
        </div>
      </div>
    </div>
  );
}
