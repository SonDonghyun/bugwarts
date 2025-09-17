import React, { useState } from 'react';
import BookModal from './BookModal';
import Pizza from '../assets/PizzaBook.png';

export default function BookSection({ title, books, onItemClick }) {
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
          >
            {book}
          </div>
        ))}
      </div>

      <BookModal
        isOpen={isModalOpen}
        onClose={() => setModalOpen(false)}
        title={selectedBook || ''}
        image={Pizza}
      />
    </div>

  );
}
