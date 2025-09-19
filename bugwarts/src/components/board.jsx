import './board.css';
import { books } from './mocks/books';
import { useState } from 'react';
import BookModal from './BookModal'; // 기존 모달 컴포넌트

function Board() {
  const [isModalOpen, setModalOpen] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);

  const handleBookClick = (book) => {
    setSelectedBook(book);
    setModalOpen(true);
  };

  return (
    <div className="board-container">
      <div className="board-box">
        {books.map((book) => (
          <div
            key={book.bookId}
            className="book-card"
            onClick={() => handleBookClick(book)}
          >
            <img src={book.cover} alt={book.title} className="book-cover" />
          </div>
        ))}
      </div>

      {/* 모달 */}
      {selectedBook && (
        <BookModal
          isOpen={isModalOpen}
          onClose={() => setModalOpen(false)}
          title={selectedBook.title}
          image={selectedBook.cover}
          progress={selectedBook.progress}
          plot={selectedBook.plot}
          interactions={selectedBook.interactions}
          readingSentences={selectedBook.readingSentences}
        />
      )}
    </div>
  );
}

export default Board;
