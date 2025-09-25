import React, { useEffect } from 'react';
import MainLayout from '../components/mainLayout';
import BookSection from '../components/BookSection';
import { books } from '../components/mocks/books';
import { useUserStore } from '../stores/useUserStore';
import { useState } from 'react';
import './myLibraryPage.css';
import airplane from '../assets/airplane.png';

export default function MyLibraryPage() {
  // progress 기준으로 책 필터링
  const { myBooks, recentBooks, loadMyBook, loadRecentBooks, loadProgressBooks, progressBooks, } = useUserStore();

  const books100 = books.filter((book) => book.progress === 100);
  const books50to99 = books.filter(
    (book) => book.progress >= 50 && book.progress < 100,
  );
  const books0to49 = books.filter(
    (book) => book.progress >= 0 && book.progress < 50,
  );
  const [clicked, setClicked] = useState(false);

  const handleClick = () => {
    setClicked(true);
    // 0.6초 후 클래스 제거해서 다시 클릭 가능
    setTimeout(() => setClicked(false), 600);
  };

  useEffect(() => {
    loadMyBook();
    loadRecentBooks(0, 100);
     // 진행률별 책 불러오기
    loadProgressBooks("COMPLETE", 0, 10);     // 100%
    loadProgressBooks("IN_PROGRESS", 0, 10);  // 50~99%
    loadProgressBooks("NOT_STARTED", 0, 10);  // 0~49%
  }, [loadMyBook, loadRecentBooks, loadProgressBooks ]);

  return (
    <div>
      <div className="mylibrary-airplane">
        <img
          src={airplane}
          alt="airplane"
          className={clicked ? 'clicked' : ''}
          onClick={handleClick}
        />
      </div>
      <MainLayout>
        <div className="library-container">
          <BookSection title="최근에 읽은 책" books={recentBooks || []} />
          <BookSection
            title="100%"
            books={progressBooks.complete || []}
          />
          <BookSection
            title="50% ~ 99%"
            books={progressBooks.inProgress || []}/>
          <BookSection
            title="0% ~ 49%"
            books={progressBooks.notStarted || []}/>

          {/* <BookSection
            title="100%"
            books={myBooks.filter((book) => book.progress === 100)}
          />
          <BookSection
            title="50% ~ 99%"
            books={myBooks.filter((book) => book.progress >= 50 && book.progress < 100)}
          />
          <BookSection
            title="0% ~ 49%"
            books={myBooks.filter((book) => book.progress >= 0 && book.progress < 50)}
          />
           */}

          {/* 최근 읽은 책 */}
          {/* {recentBooks && recentBooks.length > 0 ? (
            <BookSection title="최근에 읽은 책" books={recentBooks} />
          ) : (
            <p>최근에 읽은 책이 없습니다.</p>
          )} */}

          {/* 내가 읽은 책 100%, 50~99%, 0~49% */}
          {/* {myBooks && myBooks.length > 0 ? (
            <>
              <BookSection
                title="100%"
                books={myBooks.filter((book) => book.progress === 100)}
              />
              <BookSection
                title="50% ~ 99%"
                books={myBooks.filter(
                  (book) => book.progress >= 50 && book.progress < 100
                )}
              />
              <BookSection
                title="0% ~ 49%"
                books={myBooks.filter(
                  (book) => book.progress >= 0 && book.progress < 50
                )}
              />
            </>
          ) : (
            <p>읽은 책이 없습니다.</p>
          )} */}
          {/* <BookSection title="최근에 읽은 책" books={recentBooks} />{' '}
          <BookSection title="100%" books={books100} />
          <BookSection title="50% ~ 99%" books={books50to99} />
          <BookSection title="0% ~ 49%" books={books0to49} /> */}
        </div>
      </MainLayout>
    </div>
  );
}
