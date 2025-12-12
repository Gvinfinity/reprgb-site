import { useEffect, useState } from 'react';
import NavigationBar from '../components/NavigationBar';
import { cameraService } from '../services/cameraService';
import { personService } from '../services/personService';
import { leaderboardService } from '../services/leaderboardService';
import { quoteService } from '../services/quoteService';
import { Camera } from '../models/Camera';
import { Person } from '../models/Person';
import { Leaderboard } from '../models/Leaderboard';
import { Quote } from '../models/Quote';
import '../styles/HomePage.css';

const HomePage: React.FC = () => {
  const [randomCamera, setRandomCamera] = useState<Camera | null>(null);
  const [randomQuote, setRandomQuote] = useState<Quote | null>(null);
  const [people, setPeople] = useState<Person[]>([]);
  const [leaderboards, setLeaderboards] = useState<Leaderboard[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHomeData();
  }, []);

  const loadHomeData = async () => {
    try {
      setLoading(true);
      
      // Load all data in parallel
      const [camerasData, quotesData, peopleData, leaderboardData] = await Promise.all([
        cameraService.getAll().catch(() => []),
        quoteService.getAll().catch(() => []),
        personService.getAll().catch(() => []),
        leaderboardService.getAll().catch(() => []),
      ]);

      // Get random camera
      if (camerasData.length > 0) {
        const randomIndex = Math.floor(Math.random() * camerasData.length);
        setRandomCamera(camerasData[randomIndex]);
      }

      // Get random quote
      if (quotesData.length > 0) {
        const randomIndex = Math.floor(Math.random() * quotesData.length);
        setRandomQuote(quotesData[randomIndex]);
      }

      // Set people data
      setPeople(Array.isArray(peopleData) ? peopleData : []);
      setLeaderboards(Array.isArray(leaderboardData) ? leaderboardData : []);
    } catch (error) {
      console.error('Error loading home data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCurrentSemesterLeaderboard = (personId: string): Leaderboard | null => {
    const personLeaderboards = leaderboards.filter(lb => lb.personId === personId);
    if (personLeaderboards.length === 0) return null;
    
    // Sort by semester date descending and get the most recent one
    return personLeaderboards.sort((a, b) => 
      new Date(b.semester).getTime() - new Date(a.semester).getTime()
    )[0];
  };

  return (
    <>
      <NavigationBar />
      <div className="home-page">
        <header className="home-header">
          <h1>Bem vindo ao site da RGB!</h1>
          <p>Se você está aqui e não é da casa como krls vc chegou aqui</p>
        </header>

        <div className="home-content">
          {loading ? (
            <div className="loading-message">Carregando... se demorar dms quebrou</div>
          ) : (
            <div className="preview-grid">
              {/* Left Column - Camera and Quote */}
              <div className="left-column">
                {/* Camera Preview */}
                <div className="preview-card camera-preview">
                  <div className="preview-header">
                    <h2>📹 Alguma Câmera</h2>
                  </div>
                  {randomCamera ? (
                    <div className="preview-content">
                      <div className="camera-display">
                        <div className="camera-name">{randomCamera.name}</div>
                        {randomCamera.location && (
                          <div className="camera-location">📍 {randomCamera.location}</div>
                        )}
                        <div className={`camera-status status-${randomCamera.status}`}>
                          {randomCamera.status}
                        </div>
                        <div className="camera-stream-placeholder">
                          <span>🎥</span>
                          <p>Streaming</p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="no-data">As câmeras quebraram</div>
                  )}
                </div>

                {/* Quote Preview */}
                <div className="preview-card quote-preview">
                  <div className="preview-header">
                    <h2>💬 Quote Diário</h2>
                  </div>
                  {randomQuote ? (
                    <div className="preview-content">
                      <div className="quote-display">
                        <blockquote className="quote-text">"{randomQuote.text}"</blockquote>
                        <div className="quote-author">— {randomQuote.author}</div>
                        {randomQuote.date && (
                          <div className="quote-date">{new Date(randomQuote.date).toLocaleDateString()}</div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="no-data">Deletaram os abaquotes</div>
                  )}
                </div>
              </div>

              {/* Right Column - People Summary Table */}
              <div className="right-column">
                <div className="preview-card people-preview">
                  <div className="preview-header">
                    <h2>👥 Tabelinha de pessoas</h2>
                  </div>
                  {people.length > 0 ? (
                    <div className="preview-content">
                      <table className="people-summary-table">
                        <thead>
                          <tr>
                            <th>Quem?</th>
                            <th>Faltas</th>
                            <th>Dormidas fora</th>
                          </tr>
                        </thead>
                        <tbody>
                          {people.map((person) => {
                            const currentLeaderboard = getCurrentSemesterLeaderboard(person.id);
                            return (
                              <tr key={person.id}>
                                <td className="person-name">
                                  <span 
                                    className="color-dot" 
                                    style={{ backgroundColor: person.color }}
                                  ></span>
                                  {person.name}
                                </td>
                                <td className="counter-value">{currentLeaderboard?.classMisses.length || 0}</td>
                                <td className="counter-value">{currentLeaderboard?.sleepingMisses.length || 0}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="no-data">O semestre não começou</div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default HomePage;
