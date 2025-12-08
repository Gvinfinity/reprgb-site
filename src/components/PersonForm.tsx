import React, { useState, useEffect } from 'react';
import { Person, CreatePersonDto } from '../models/Person';
import '../styles/PersonForm.css';

interface PersonFormProps {
  person?: Person | null;
  onSubmit: (data: CreatePersonDto) => void;
  onCancel: () => void;
}

const PersonForm: React.FC<PersonFormProps> = ({ person, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState<CreatePersonDto>({
    name: '',
    color: '#667eea',
    birthday: '',
    isHousemate: false,
    sleepingMisses: 0,
    classesMisses: 0,
  });

  useEffect(() => {
    if (person) {
      // Convert ISO date to YYYY-MM-DD format for input
      const birthdayDate = new Date(person.birthday);
      const formattedBirthday = birthdayDate.toISOString().split('T')[0];
      
      setFormData({
        name: person.name,
        color: person.color,
        birthday: formattedBirthday,
        isHousemate: person.isHousemate,
        sleepingMisses: person.sleepingMisses,
        classesMisses: person.classesMisses,
      });
    }
  }, [person]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Convert date to ISO format for API
    const submitData = {
      ...formData,
      birthday: new Date(formData.birthday).toISOString(),
    };
    onSubmit(submitData);
  };

  return (
    <div className="person-form">
      <h2>{person ? 'Edit Person' : 'Add New Person'}</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name">Name *</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            placeholder="Enter full name"
          />
        </div>

        <div className="form-group">
          <label htmlFor="color">Color *</label>
          <div className="color-input-group">
            <input
              type="color"
              id="color"
              name="color"
              value={formData.color}
              onChange={handleChange}
              required
            />
            <input
              type="text"
              value={formData.color}
              onChange={(e) => setFormData(prev => ({ ...prev, color: e.target.value }))}
              placeholder="#667eea"
              className="color-text-input"
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="birthday">Birthday *</label>
          <input
            type="date"
            id="birthday"
            name="birthday"
            value={formData.birthday}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group checkbox-group">
          <label htmlFor="isHousemate" className="checkbox-label">
            <input
              type="checkbox"
              id="isHousemate"
              name="isHousemate"
              checked={formData.isHousemate}
              onChange={handleChange}
            />
            <span>Is Housemate</span>
          </label>
        </div>

        {person && (
          <>
            <div className="form-group">
              <label htmlFor="sleepingMisses">Sleeping Misses</label>
              <input
                type="number"
                id="sleepingMisses"
                name="sleepingMisses"
                value={formData.sleepingMisses}
                onChange={handleChange}
                min="0"
                placeholder="0"
              />
            </div>

            <div className="form-group">
              <label htmlFor="classesMisses">Classes Misses</label>
              <input
                type="number"
                id="classesMisses"
                name="classesMisses"
                value={formData.classesMisses}
                onChange={handleChange}
                min="0"
                placeholder="0"
              />
            </div>
          </>
        )}

        <div className="form-actions">
          <button type="button" onClick={onCancel} className="cancel-btn">
            Cancel
          </button>
          <button type="submit" className="submit-btn">
            {person ? 'Update' : 'Create'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PersonForm;
