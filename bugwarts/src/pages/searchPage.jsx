import React from 'react';
import './searchPage.css';
import MainLayout from '../components/mainLayout';
import '../font/merona.css';
import BookCardList from '../components/bookCardList';
// import { useUserStore } from '../stores/useUserStore';
import { useState } from 'react';
import rocekt2 from '../assets/rocket2.png';
import { useLocation } from "react-router-dom";

export default function SearchPage() {
  const [clicked, setClicked] = useState(false);
  // const { recommendBooksList, loadRecommendBooks, error } = useUserStore();

  const location = useLocation();
  const { results } = location.state || {};

  const handleClick = () => {
    if (clicked) return; // 이미 클릭 중이면 중복 방지
    setClicked(true);
    // 발사 애니메이션 끝나면 원래 위치로 리셋

    setTimeout(() => setClicked(false), 1000);
  };

  return (
    <div className="search-page">
      <div className="search-page-rocket" onClick={handleClick}>
        <img
          src={rocekt2}
          alt="rocket"
          style={{
            animation: clicked
              ? 'rocket-launch 1s ease forwards'
              : 'rocket-float 2s ease-in-out infinite',
          }}
        />
      </div>
      <MainLayout>
        <div className="Bookcardlist-container">
         
          <BookCardList books={results} />
        </div>
      </MainLayout>
    </div>
  );
}
