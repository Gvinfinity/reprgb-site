import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/NavigationBar.css';

const NavigationBar: React.FC = () => {
  return (
    <nav className="navigation-bar">
      <div className="nav-container">
        <Link to="/" className="nav-logo">
          <span className="logo-text">REP RGB</span>
        </Link>
        
        <div className="nav-links">
          <Link to="/cameras" className="nav-link">
            <span className="nav-icon">📹</span>
            Câmeras
          </Link>
          <Link to="/people" className="nav-link">
            <span className="nav-icon">👥</span>
            Tabela
          </Link>
          <Link to="/graphs" className="nav-link">
            <span className="nav-icon">📊</span>
            Grafo
            </Link>
          <Link to="/quotes" className="nav-link">
            <span className="nav-icon">💬</span>
            Abaquotes
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default NavigationBar;
