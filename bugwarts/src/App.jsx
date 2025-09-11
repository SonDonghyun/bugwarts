import { Route, BrowserRouter as Router, Routes } from 'react-router-dom';

import './App.css';
import HomePage from './pages/homePage';
import MyLibraryPage from './pages/myLibraryPage';

function App() {
  return (
    <div className="app-container">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="mylibrary" element={<MyLibraryPage />} />
      </Routes>
    </div>
  );
}

export default App;
