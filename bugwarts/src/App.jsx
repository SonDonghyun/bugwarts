import { Route, BrowserRouter as Router, Routes } from 'react-router-dom';

import './App.css';
import HomePage from './pages/homePage';
import LoginPage from './pages/loginPage';
import MyLibraryPage from './pages/myLibraryPage';
import SearchPage from './pages/searchPage';

function App() {
  return (
    <div className="app-container">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="mylibrary" element={<MyLibraryPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="search" element={<SearchPage />} />
      </Routes>
    </div>
  );
}

export default App;
