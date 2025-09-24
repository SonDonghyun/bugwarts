import './HomeMyLibrary.css';
import YellowCircle from './YellowCircle.jsx';
import DottedCard from './dottedCard.jsx';
import '../font/merona.css';
import { useState, useEffect } from 'react';
import BookModal from './BookModal';
import booksData from '../components/mocks/book1.json';
import { useUserStore } from '../stores/useUserStore.js';

function HomeMyLibrary() {
  const [isModalOpen, setModalOpen] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);

  // Zustand store 불러오기
  const {recentBooks, loadRecentBooks, error } = useUserStore();
  useEffect(() => {
    loadRecentBooks(0,1);
  }, [loadRecentBooks]);

  const handleBookClick = (book) => {
    setSelectedBook(book);
    setModalOpen(true);
  };

  const recentBook = recentBooks && recentBooks.length > 0 ? recentBooks[0] : null;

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
              {recentBooks.length}권
            </div>
          </DottedCard>
        </div>
      </div>

      <div className="home-my-library-title">내가 읽은 책</div>

      <div className="home-my-library-right">
        {error ? (
          <p>{error}</p>
        ) : recentBook?(
        
        
        
        
        



        
        <div
          className="book-wrapper"
          onClick={() => handleBookClick(recentBook)}
        >
          <img
            src={recentBook.cover}
            alt={recentBook.title}
            className="book-cover"
          />
          <div className="book-spine"></div>
        </div>
        ) : (
          <p> 최근 읽은 책이 없습니다. </p>
        )}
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
