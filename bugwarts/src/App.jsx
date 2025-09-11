import { useState } from 'react';
import { Route, BrowserRouter as Router, Routes } from "react-router-dom";

import reactLogo from './assets/react.svg';
import viteLogo from '/vite.svg';
import './App.css';
import HomePage from './pages/homePage';


function App() {


  return (
    <div>
      <Routes>
          <Route path="/" element={<HomePage />}/>
        
      </Routes>

    </div>
    
  );
}

export default App;


