import React from 'react';
import BookCard from './bookCard';

const books = [
  {
    id: 1,
    title: '얼렁뚱땅 피자 배달',
    image: 'src/assets/bookImg2.png',
    progress: 40,
  },
  { id: 2, title: '모모와 토토 생일파티', image: 'party.png', progress: 75 },
  { id: 3, title: '청개구리의 보물 찾기', image: 'frog.png', progress: 20 },
  { id: 4, title: '새로운 책', image: 'newbook.png', progress: 0 },
  { id: 5, title: '새로운 책', image: 'newbook.png', progress: 0 },
  { id: 6, title: '얼렁뚱땅 피자 배달', image: 'pizza.png', progress: 40 },
  { id: 7, title: '모모와 토토 생일파티', image: 'party.png', progress: 75 },
  { id: 8, title: '청개구리의 보물 찾기', image: 'frog.png', progress: 20 },
  { id: 9, title: '새로운 책', image: 'newbook.png', progress: 0 },
  { id: 10, title: '새로운 책', image: 'newbook.png', progress: 0 },
];

export default function BookGrid() {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(5, 1fr)',
        gap: '20px',
        padding: '0',
      }}
    >
      {books.map((book) => (
        <BookCard
          key={book.id}
          image={book.image}
          title={book.title}
          progress={book.progress}
        />
      ))}
    </div>
  );
}
