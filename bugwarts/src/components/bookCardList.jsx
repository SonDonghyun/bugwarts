import React, { useState, useEffect } from 'react';
import BookCard from './bookCard';
import BookModal from './BookModal';
import { useUserStore } from "../stores/useUserStore"; 


export default function BookGrid({ books }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { recommendBooksList, loadRecommendBooks, error } = useUserStore();
  const [selectedBook, setSelectedBook] = useState(null);
  
  const {
    keyword,
    minpage,
    maxpage,
    protagonist,
    fetchBookSearch,
  } = useUserStore();
  
  useEffect(() => {
    if(books == null) {
      loadRecommendBooks(0, 100); // 첫 페이지, 10개 불러오기
    } else {
      fetchBookSearch({ keyword, minpage, maxpage, protagonist })
    }
  }, [loadRecommendBooks, fetchBookSearch, books]);


  const handleCardClick = (book) => {
    setSelectedBook(book); // store에 선택한 책 ID 저장
    setIsModalOpen(true);
  };

  return (
    <>

      

        {error && <div>{error}</div>}
        
        {recommendBooksList.map((book) => (
          
          <BookCard
            key={book.bookId}
            image={book.cover}
            title={book.title}
            progress={book.totalPage > 0 ? Math.round((book.readPage / book.totalPage) * 100) : 0}
            onClick={() => handleCardClick(book)}
          />
        ))}


      {/* 선택된 책 모달 */}
      {selectedBook && (
        <BookModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          bookId={selectedBook.bookId}
        />
      )}
      {/* <div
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
            onClick={() => handleCardClick(book)} 
          />
        ))}
      </div>

<<<<<<< bugwarts/src/components/bookCardList.jsx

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
      )} */}

    </>
  );
}
