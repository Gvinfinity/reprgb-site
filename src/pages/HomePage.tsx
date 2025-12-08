import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/HomePage.css';

const HomePage: React.FC = () => {
  return (
    <div className="home-page">
      <header className="home-header">
        <h1>RGB Monitoring System</h1>
        <p>Real-time camera monitoring and people management</p>
      </header>

      <div className="home-content">
        <div className="navigation-cards">
          <Link to="/cameras" className="nav-card cameras-card">
            <div className="card-icon">📹</div>
            <h2>Camera View</h2>
            <p>Monitor real-time camera feeds</p>
          </Link>

          <Link to="/people" className="nav-card people-card">
            <div className="card-icon">👥</div>
            <h2>People Management</h2>
            <p>View and manage people information</p>
          </Link>
        </div>

        <div className="home-info">
          <div className="info-section">
            <h3>About This System</h3>
            <p>
              This monitoring system provides real-time camera surveillance and 
              comprehensive people management capabilities. Navigate to the camera 
              view to see live feeds or manage people records in the database.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
