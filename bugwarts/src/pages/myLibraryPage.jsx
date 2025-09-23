import React from 'react';
import MainLayout from '../components/mainLayout';
import BookSection from '../components/BookSection';
import { books } from '../components/mocks/books';
import { useState } from 'react';
import './myLibraryPage.css';
import airplane from '../assets/airplane.png';

export default function MyLibraryPage() {
  // progress 기준으로 책 필터링
  const books100 = books.filter((book) => book.progress === 100);
  const books50to99 = books.filter(
    (book) => book.progress >= 50 && book.progress < 100,
  );
  const books0to49 = books.filter(
    (book) => book.progress >= 0 && book.progress < 50,
  );
  const [clicked, setClicked] = useState(false);

  const handleClick = () => {
    setClicked(true);
    // 0.6초 후 클래스 제거해서 다시 클릭 가능
    setTimeout(() => setClicked(false), 600);
  };

  return (
    <div>
      <div className="mylibrary-airplane">
        <img
          src={airplane}
          alt="airplane"
          className={clicked ? 'clicked' : ''}
          onClick={handleClick}
        />
      </div>
      <MainLayout>
        <div className="library-container">
          <BookSection title="최근에 읽은 책" books={books} />{' '}
          <BookSection title="100%" books={books100} />
          <BookSection title="50% ~ 99%" books={books50to99} />
          <BookSection title="0% ~ 49%" books={books0to49} />
          {/* 원하면 최근 읽은 책도 별도로 */}
        </div>
      </MainLayout>
    </div>
  );
}
