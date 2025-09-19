import './HomeMyLibrary.css';
import YellowCircle from './YellowCircle.jsx';
import DottedCard from './dottedCard.jsx';
import '../font/merona.css';
import { useState } from 'react';
import BookModal from './BookModal';
import booksData from '../components/mocks/book1.json';

function HomeMyLibrary() {
  const [isModalOpen, setModalOpen] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);

  const handleBookClick = (book) => {
    setSelectedBook(book);
    setModalOpen(true);
  };

  return (
    <div className="home-my-library-container">
      <div className="home-my-library-left">
        <div className="home-my-library-cir">
          <YellowCircle />
        </div>
        <div className="home-my-library-book">
          <DottedCard
            width={'70%'}
            height={'95%'}
            bgColor={'#ffffffff'}
            borderColor={'#000000ff'}
          >
            <div className="home-my-library-bookCnt">
              {booksData.totalPages}권
            </div>
          </DottedCard>
        </div>
      </div>

      <div className="home-my-library-title">내가 읽은 책</div>

      <div className="home-my-library-right">
        <div
          className="book-wrapper"
          onClick={() => handleBookClick(booksData)}
        >
          <img
            src={booksData.cover}
            alt={booksData.title}
            className="book-cover"
          />
          <div className="book-spine"></div>
        </div>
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

export default HomeMyLibrary;
