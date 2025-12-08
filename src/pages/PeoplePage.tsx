import React, { useState, useEffect } from 'react';
import { personService } from '../services/personService';
import { Person, CreatePersonDto } from '../models/Person';
import PersonTable from '../components/PersonTable';
import PersonForm from '../components/PersonForm';
import '../styles/PeoplePage.css';

const PeoplePage: React.FC = () => {
  const [people, setPeople] = useState<Person[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingPerson, setEditingPerson] = useState<Person | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadPeople();
  }, []);

  const loadPeople = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await personService.getAll();
      setPeople(data);
    } catch (err) {
      setError('Failed to load people data. Please check your connection.');
      console.error('Error loading people:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (data: CreatePersonDto) => {
    try {
      await personService.create(data);
      await loadPeople();
      setShowForm(false);
    } catch (err) {
      console.error('Error creating person:', err);
      alert('Failed to create person');
    }
  };

  const handleUpdate = async (id: string, data: CreatePersonDto) => {
    try {
      await personService.update(id, data);
      await loadPeople();
      setEditingPerson(null);
      setShowForm(false);
    } catch (err) {
      console.error('Error updating person:', err);
      alert('Failed to update person');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this person?')) {
      try {
        await personService.delete(id);
        await loadPeople();
      } catch (err) {
        console.error('Error deleting person:', err);
        alert('Failed to delete person');
      }
    }
  };

  const handleEdit = (person: Person) => {
    setEditingPerson(person);
    setShowForm(true);
  };

  const handleIncrementSleeping = async (id: string) => {
    try {
      await personService.incrementSleepingMisses(id);
      await loadPeople();
    } catch (err) {
      console.error('Error incrementing sleeping misses:', err);
      alert('Failed to update sleeping misses');
    }
  };

  const handleDecrementSleeping = async (id: string) => {
    try {
      await personService.decrementSleepingMisses(id);
      await loadPeople();
    } catch (err) {
      console.error('Error decrementing sleeping misses:', err);
      alert('Failed to update sleeping misses');
    }
  };

  const handleIncrementClasses = async (id: string) => {
    try {
      await personService.incrementClassesMisses(id);
      await loadPeople();
    } catch (err) {
      console.error('Error incrementing classes misses:', err);
      alert('Failed to update classes misses');
    }
  };

  const handleDecrementClasses = async (id: string) => {
    try {
      await personService.decrementClassesMisses(id);
      await loadPeople();
    } catch (err) {
      console.error('Error decrementing classes misses:', err);
      alert('Failed to update classes misses');
    }
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (query.trim() === '') {
      loadPeople();
    } else {
      try {
        const results = await personService.search(query);
        setPeople(results);
      } catch (err) {
        console.error('Error searching people:', err);
      }
    }
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setEditingPerson(null);
  };

  if (loading) {
    return (
      <div className="people-page">
        <div className="loading">Loading people data...</div>
      </div>
    );
  }

  return (
    <div className="people-page">
      <header className="people-header">
        <h1>People Management</h1>
        <div className="header-actions">
          <input
            type="text"
            placeholder="Search people..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="search-input"
          />
          <button onClick={() => setShowForm(true)} className="add-btn">
            ➕ Add Person
          </button>
        </div>
      </header>

      {error && (
        <div className="error-message">
          <p>{error}</p>
          <button onClick={loadPeople}>Retry</button>
        </div>
      )}

      {showForm && (
        <div className="form-modal">
          <div className="form-container">
            <PersonForm
              person={editingPerson}
              onSubmit={editingPerson ? 
                (data: CreatePersonDto) => handleUpdate(editingPerson.id, data) : 
                handleCreate
              }
              onCancel={handleCancelForm}
            />
          </div>
        </div>
      )}

      <div className="people-content">
        <PersonTable
          people={people}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onIncrementSleeping={handleIncrementSleeping}
          onDecrementSleeping={handleDecrementSleeping}
          onIncrementClasses={handleIncrementClasses}
          onDecrementClasses={handleDecrementClasses}
        />
      </div>
    </div>
  );
};

export default PeoplePage;
