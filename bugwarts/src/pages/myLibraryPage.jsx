import React, { useState } from 'react';
import MainLayout from '../components/mainLayout';
import './myLibraryPage.css';
import BookSection from '../components/BookSection';

export default function MyLibraryPage() {

  return (
    <MainLayout>
       <div className="library-container">


      <BookSection title="최근에 읽은 책" books={['책 1', '책 2', '책 3']} />
        <BookSection title="100%" books={['책 1', '책 2', '책 3']} />
        <BookSection title="50-99%" books={['책 1', '책 2', '책 3']} />
        <BookSection title="0-49%" books={['책 1', '책 2', '책 3']} />
       </div>
    </MainLayout>
  );
}
