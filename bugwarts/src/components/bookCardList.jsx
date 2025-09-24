import React, { useState, useEffect } from 'react';
import BookCard from './bookCard';
import BookModal from './BookModal';
import { useUserStore } from "../stores/useUserStore"; 
// import "./bookCardList.css"; 

export default function BookGrid() {
  const [selectedBook, setSelectedBook] = useState(null); // 선택된 책
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { recommendBooksList, loadRecommendBooks, error } = useUserStore();

   useEffect(() => {
    loadRecommendBooks(0, 10); // 첫 페이지, 10개 불러오기
  }, [loadRecommendBooks]);

  const handleCardClick = (book) => {
    setSelectedBook(book);
    setIsModalOpen(true);
  };

  return (
    <>
    {/* <div className="Bookcardlist-container"> */}

      {recommendBooksList.map((book) => {
  console.log("📚 추천 도서 book:", book);
  return (
    <BookCard
  key={book.bookId}
  image={book.cover || "https://via.placeholder.com/150"} // 기본 이미지
  title={book.title || "제목 없음"}
  progress={book.totalPage > 0 ? Math.round((book.readPage / book.totalPage) * 100) : 0}
  onClick={() => handleCardClick(book)}
/>
    // <BookCard
    //   key={book.bookId}
    //   image={book.cover}
    //   title={book.title}
    //   progress={book.totalPage > 0 ? Math.round((book.readPage / book.totalPage) * 100) : 0}
    //   onClick={() => handleCardClick(book)}
    // />
  );
})}
        {/* {error && <div>{error}</div>}
        
        {recommendBooksList.map((book) => (
          
          <BookCard
            key={book.bookId}
            image={book.cover}
            title={book.title}
            progress={book.progress}
            onClick={() => handleCardClick(book)}
          />
        ))} */}
      {/* </div> */}

      {/* 선택된 책 모달 */}
      {selectedBook && (
        <BookModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={selectedBook.title}
          image={selectedBook.cover}
          progress={selectedBook.progress}
          // 필요한 값이 있으면 API 구조에 맞게 추가
          plot={selectedBook.plot}
          interactions={selectedBook.interactions}
          readingSentences={selectedBook.readingSentences}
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
