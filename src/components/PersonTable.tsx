import React from 'react';
import { Person } from '../models/Person';
import '../styles/PersonTable.css';

interface PersonTableProps {
  people: Person[];
  onEdit: (person: Person) => void;
  onDelete: (id: string) => void;
}

const PersonTable: React.FC<PersonTableProps> = ({ people, onEdit, onDelete }) => {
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
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Department</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {people.map((person) => (
            <tr key={person.id}>
              <td className="name-cell">{person.name}</td>
              <td>{person.email}</td>
              <td>{person.phone || '-'}</td>
              <td>{person.department || '-'}</td>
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
