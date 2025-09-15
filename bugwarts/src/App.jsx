import { Route, BrowserRouter as Router, Routes } from 'react-router-dom';

import './App.css';
import HomePage from './pages/homePage';
import LoginPage from './pages/loginPage';
import MyLibraryPage from './pages/myLibraryPage';

function App() {
  return (
    <div className="app-container">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="mylibrary" element={<MyLibraryPage />} />
        <Route path="login" element={<LoginPage />} />
      </Routes>
    </div>
  );
}

export default App;
