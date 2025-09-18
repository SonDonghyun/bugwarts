import React, { useState } from 'react';
import MainLayout from '../components/mainLayout';
import './myLibraryPage.css';
import BookMadal from '../components/BookModal';
import pizza from '../assets/PizzaBook.png';

export default function MyLibraryPage() {
  const [isModalOpen, setModalOpen] = useState(false);

  return (
    <MainLayout>
      <div className="library-container">
        <div className="book-section">
          <h2 className="section-title">최근에 읽은 책</h2>
          <div className="books-card">
            <div className="book-item">책 1</div>
            <div className="book-item">책 2</div>
            <div className="book-item">책 3</div>
          </div>
        </div>
        <div className="book-section">
          <h2 className="section-title">100%</h2>
          <div className="books-card">
            <div className="book-item" onClick={() => setModalOpen(true)}>
              책 1
            </div>
            <div className="book-item">책 2</div>
            <div className="book-item">책 3</div>
          </div>
        </div>
        <div className="book-section">
          <h2 className="section-title">50-99%</h2>
          <div className="books-card">
            <div className="book-item">책 1</div>
            <div className="book-item">책 2</div>
            <div className="book-item">책 3</div>
          </div>
        </div>
        <div className="book-section">
          <h2 className="section-title">0-49%</h2>
          <div className="books-card">
            <div className="book-item">책 1</div>
            <div className="book-item">책 2</div>
            <div className="book-item">책 3</div>
          </div>
        </div>
      </div>
      <BookMadal
        isOpen={isModalOpen}
        onClose={() => setModalOpen(false)}
        title="얼렁뚱땅 피자 배달"
        image={pizza}
      />
    </MainLayout>
  );
}
