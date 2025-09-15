import React from 'react';
import MainLayout from '../components/mainLayout';
import './myLibraryPage.css'

export default function MyLibraryPage() {
  return (
    <MainLayout>
      <div className="library-container">
        <div className="book-section">
          <h2 className="section-title">최근에 읽은 책</h2>
          <div className="book-card">
            <div className="book-item">책 1</div>
            <div className="book-item">책 2</div>
            <div className="book-item">책 3</div>
          </div>
        </div>
        <div className="book-section">
          <h2 className="section-title">100%</h2>
          <div className="book-card">
            <div className="book-item">책 1</div>
            <div className="book-item">책 2</div>
            <div className="book-item">책 3</div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
