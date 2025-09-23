import React, { useState } from 'react';
import BookCard from './bookCard';
import { books } from '../components/mocks/books'; // JSON 불러오기
import BookModal from './BookModal';
import { useBookStore } from '../stores/useBookStore';

export default function BookGrid() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const setBookId = useBookStore((state) => state.setBookId);

  const handleCardClick = (book) => {
    setBookId(book.id); // ✅ store에 선택한 책 ID 저장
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

      {/* 모달 열기 */}
      {isModalOpen && (
        <BookModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      )}
    </>
  );
}
