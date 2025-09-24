import React, { useState } from 'react';
import BookModal from './BookModal';


export default function BookSection({ title, books }) {
  const [isModalOpen, setModalOpen] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);

  const handleClick = (book) => {
    setSelectedBook(book);
    setModalOpen(true);
  };

  return (
    <div className="book-section">
      {/* 섹션 제목 */}
      <h2 className="section-title">{title}</h2>

      {/* 책 카드 리스트 */}
      <div className="books-card">
        {books && books.length > 0 ? (
          books.map((book, idx) => (
            <div
              key={book.bookId || idx}
              className="book-item"
              onClick={() => handleClick(book)}
            >
              {/* 책 표지 */}
              <img
                src={
                  book.cover ||
                  'https://via.placeholder.com/140x180?text=No+Image'
                }
                alt={book.title}
                className="book-cover"
              />
              {/* 책 제목 */}
              <p className="book-title">{book.title}</p>
            </div>
          ))
        ) : (
          <p>책이 없습니다.</p>
        )}
      </div>

      {/* 책 클릭 시 열리는 모달 */}
      <BookModal
        isOpen={isModalOpen}
        onClose={() => setModalOpen(false)}
        title={selectedBook?.title || ''}
        image={selectedBook?.cover || ''}
        progress={selectedBook ? selectedBook.progress : 0}
        plot={selectedBook?.plot || ''}
        interactions={selectedBook?.interactions || []}
        readingSentences={selectedBook?.readingSentences || []}
      />
    </div>

  );
}
