import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import HomePage from './pages/HomePage';
import CameraPage from './pages/CameraPage';
import PeoplePage from './pages/PeoplePage';
import QuotesPage from './pages/QuotesPage';
import './styles/App.css';


function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/cameras" element={<CameraPage />} />
          <Route path="/people" element={<PeoplePage />} />
          <Route path="/quotes" element={<QuotesPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
