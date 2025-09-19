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
      <h2 className="section-title">{title}</h2>
      <div className="books-card">
        {books.map((book, idx) => (
          <div
            key={idx}
            className="book-item"
            onClick={() => handleClick(book)}
            style={{ cursor: 'pointer' }}
          >
            <img
              src={book.cover || ''}
              alt={book.title}
              className="book-cover"
            />
          </div>
        ))}
      </div>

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
