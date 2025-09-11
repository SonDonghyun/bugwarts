import { Route, BrowserRouter as Router, Routes } from 'react-router-dom';

import './App.css';
import HomePage from './pages/homePage';

function App() {
  return (
    <div className="app-container">
      <Routes>
        <Route path="/" element={<HomePage />} />
      </Routes>
    </div>
  );
}

export default App;
