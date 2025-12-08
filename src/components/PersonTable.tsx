import React from 'react';
import { Person } from '../models/Person';
import '../styles/PersonTable.css';

interface PersonTableProps {
  people: Person[];
  onEdit: (person: Person) => void;
  onDelete: (id: string) => void;
  onIncrementSleeping: (id: string) => void;
  onDecrementSleeping: (id: string) => void;
  onIncrementClasses: (id: string) => void;
  onDecrementClasses: (id: string) => void;
}

const PersonTable: React.FC<PersonTableProps> = ({ 
  people, 
  onEdit, 
  onDelete,
  onIncrementSleeping,
  onDecrementSleeping,
  onIncrementClasses,
  onDecrementClasses
}) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  if (people.length === 0) {
    return (
      <div className="empty-state">
        <p>No people found. Add someone to get started!</p>
      </div>
    );
  }

  return (
    <div className="person-table-container">
      <table className="person-table">
        <thead>
          <tr>
            <th>Color</th>
            <th>Name</th>
            <th>Birthday</th>
            <th>Housemate</th>
            <th>Sleeping Misses</th>
            <th>Classes Misses</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {people.map((person) => (
            <tr key={person.id}>
              <td className="color-cell">
                <div 
                  className="color-indicator" 
                  style={{ backgroundColor: person.color }}
                  title={person.color}
                />
              </td>
              <td className="name-cell">{person.name}</td>
              <td>{formatDate(person.birthday)}</td>
              <td className="housemate-cell">
                <span className={`badge ${person.isHousemate ? 'badge-yes' : 'badge-no'}`}>
                  {person.isHousemate ? '✓ Yes' : '✗ No'}
                </span>
              </td>
              <td className="counter-cell">
                <div className="counter-controls">
                  <button 
                    onClick={() => onDecrementSleeping(person.id)}
                    className="counter-btn decrement-btn"
                    title="Decrease"
                    disabled={person.sleepingMisses === 0}
                  >
                    −
                  </button>
                  <span className="counter-value">{person.sleepingMisses}</span>
                  <button 
                    onClick={() => onIncrementSleeping(person.id)}
                    className="counter-btn increment-btn"
                    title="Increase"
                  >
                    +
                  </button>
                </div>
              </td>
              <td className="counter-cell">
                <div className="counter-controls">
                  <button 
                    onClick={() => onDecrementClasses(person.id)}
                    className="counter-btn decrement-btn"
                    title="Decrease"
                    disabled={person.classesMisses === 0}
                  >
                    −
                  </button>
                  <span className="counter-value">{person.classesMisses}</span>
                  <button 
                    onClick={() => onIncrementClasses(person.id)}
                    className="counter-btn increment-btn"
                    title="Increase"
                  >
                    +
                  </button>
                </div>
              </td>
              <td className="actions-cell">
                <button
                  onClick={() => onEdit(person)}
                  className="edit-btn"
                  title="Edit"
                >
                  ✏️
                </button>
                <button
                  onClick={() => onDelete(person.id)}
                  className="delete-btn"
                  title="Delete"
                >
                  🗑️
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PersonTable;
