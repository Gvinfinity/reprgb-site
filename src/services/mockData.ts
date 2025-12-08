import { Person } from '../models/Person';
import { Camera } from '../models/Camera';

// Mock data for development and testing
export const mockPeople: Person[] = [
  {
    id: '1',
    name: 'John Doe',
    email: 'john.doe@example.com',
    phone: '+1 (555) 123-4567',
    department: 'Engineering',
    createdAt: '2025-01-01T10:00:00Z',
    updatedAt: '2025-01-01T10:00:00Z',
  },
  {
    id: '2',
    name: 'Jane Smith',
    email: 'jane.smith@example.com',
    phone: '+1 (555) 234-5678',
    department: 'Marketing',
    createdAt: '2025-01-02T11:00:00Z',
    updatedAt: '2025-01-02T11:00:00Z',
  },
  {
    id: '3',
    name: 'Bob Johnson',
    email: 'bob.johnson@example.com',
    phone: '+1 (555) 345-6789',
    department: 'Sales',
    createdAt: '2025-01-03T12:00:00Z',
    updatedAt: '2025-01-03T12:00:00Z',
  },
  {
    id: '4',
    name: 'Alice Williams',
    email: 'alice.williams@example.com',
    phone: '+1 (555) 456-7890',
    department: 'Engineering',
    createdAt: '2025-01-04T13:00:00Z',
    updatedAt: '2025-01-04T13:00:00Z',
  },
  {
    id: '5',
    name: 'Charlie Brown',
    email: 'charlie.brown@example.com',
    phone: '+1 (555) 567-8901',
    department: 'Human Resources',
    createdAt: '2025-01-05T14:00:00Z',
    updatedAt: '2025-01-05T14:00:00Z',
  },
];

export const mockCameras: Camera[] = [
  {
    id: '1',
    name: 'Front Entrance',
    streamUrl: 'https://picsum.photos/800/600?random=1',
    status: 'online',
    location: 'Building A - Main Entrance',
    lastUpdate: new Date().toISOString(),
  },
  {
    id: '2',
    name: 'Parking Lot',
    streamUrl: 'https://picsum.photos/800/600?random=2',
    status: 'online',
    location: 'Parking Area - Level 1',
    lastUpdate: new Date().toISOString(),
  },
  {
    id: '3',
    name: 'Lobby',
    streamUrl: 'https://picsum.photos/800/600?random=3',
    status: 'online',
    location: 'Building A - Main Lobby',
    lastUpdate: new Date().toISOString(),
  },
  {
    id: '4',
    name: 'Back Entrance',
    streamUrl: 'https://picsum.photos/800/600?random=4',
    status: 'offline',
    location: 'Building B - Back Door',
    lastUpdate: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: '5',
    name: 'Server Room',
    streamUrl: 'https://picsum.photos/800/600?random=5',
    status: 'error',
    location: 'Building A - Floor 3',
    lastUpdate: new Date(Date.now() - 7200000).toISOString(),
  },
];
