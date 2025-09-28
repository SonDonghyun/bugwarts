import './board.css';
import { useState } from 'react';
import BookModal from './BookModal'; // 기존 모달 컴포넌트
import { useBookStore } from '../stores/useBookStore';

function Board() {
  const [isModalOpen, setModalOpen] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const { books } = useBookStore();

  const handleBookClick = (book) => {
    setSelectedBook(book);
    setModalOpen(true);
  };

  return (
    <div className="board-container">
      <div className="board-box">
        {books.map((book) => (
          <>
            <div
              key={book.bookId}
              className="book-card"
              onClick={() => handleBookClick(book)}
            >
              <img src={book.cover} alt={book.title} className="book-cover" />
            </div>
            <div className='book-title'>
              {book.title}
            </div>
          </>
          
        ))}
      </div>

      {/* 모달 */}
      {selectedBook && (
        <BookModal
          isOpen={isModalOpen}
          onClose={() => setModalOpen(false)}
          bookId = {selectedBook.bookId}
        />
      )}
    </div>
  );
}

export default Board;
