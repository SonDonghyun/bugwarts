import './board.css';
import { useState } from 'react';
import BookModal from './BookModal'; // 기존 모달 컴포넌트
import BookCard from './bookCard';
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
        {books?.map((book) => {
          const progress =
            book.totalPage > 0
              ? Math.round((book.readPage / book.totalPage) * 100)
              : 0;

          return (
            <BookCard
              key={book.bookId}
              image={book.cover}
              title={book.title}
              progress={progress}
              onClick={() => handleBookClick(book)}
            />
          );
        })}
      </div>

      {/* 모달 */}
      {selectedBook && (
        <BookModal
          isOpen={isModalOpen}
          onClose={() => setModalOpen(false)}
          bookId={selectedBook.bookId}
        />
      )}
    </div>
  );
}

export default Board;
