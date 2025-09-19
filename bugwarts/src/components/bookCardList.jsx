import React, { useState } from 'react';
import BookCard from './bookCard';
import { books } from '../components/mocks/books'; // JSON 불러오기
import BookModal from './BookModal';

export default function BookGrid() {
  const [selectedBook, setSelectedBook] = useState(null); // 선택된 책
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleCardClick = (book) => {
    setSelectedBook(book);
    setIsModalOpen(true);
  };

  return (
    <>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          gap: '20px',
          padding: '0',
        }}
      >
        {books.map((book, idx) => (
          <BookCard
            key={idx}
            image={book.cover}
            title={book.title}
            progress={book.progress}
            onClick={() => handleCardClick(book)} // 클릭 시 모달 열기
          />
        ))}
      </div>

      {/* 선택된 책이 있을 때만 모달 표시 */}
      {selectedBook && (
        <BookModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={selectedBook.title}
          image={selectedBook.cover}
          progress={selectedBook.progress}
          plot={selectedBook.plot}
          interactions={selectedBook.interactions}
          readingSentences={selectedBook.readingSentences}
        />
      )}
    </>
  );
}
