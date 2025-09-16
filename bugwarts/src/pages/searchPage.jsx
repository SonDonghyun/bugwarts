import React from 'react';
import './searchPage.css';
import MainLayout from '../components/mainLayout';
import '../font/merona.css';
import BookCardList from '../components/bookCardList';

export default function SearchPage() {
  return (
    <div className="search-page">
      <MainLayout>
        <div className="Bookcardlist-container">
          <BookCardList />
        </div>
      </MainLayout>
    </div>
  );
}
