import { Route, BrowserRouter as Router, Routes } from 'react-router-dom';

import './App.css';
import HomePage from './pages/homePage';
import LoginPage from './pages/loginPage';
import MyLibraryPage from './pages/myLibraryPage';
import SearchPage from './pages/searchPage';
import ReadPage from './pages/readPage';
import MouseEffect from './components/MouseEffect';
import AccessPage from './pages/accessPage';

function App() {
  return (
    <div className="app-container">
      {/* <MouseEffect /> */}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="mylibrary" element={<MyLibraryPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="search" element={<SearchPage />} />
        <Route path="/read" element={<ReadPage />} />
        <Route path="/access" element={<AccessPage />} />
      </Routes>
    </div>
  );
}

export default App;
