# RGB Monitoring System

A comprehensive monitoring system for real-time camera surveillance and people management built with React and TypeScript.

## Features

- 🏠 **Home Page**: Central hub with navigation to main features
- 📹 **Camera Monitoring**: Real-time camera feed viewing and management
- 👥 **People Management**: Full CRUD operations for managing people records
- 🎨 **Modern UI**: Clean, responsive design with smooth user experience
- 🏗️ **Model-View Architecture**: Clean separation of concerns
- 🔄 **REST API Integration**: Complete CRUD operations via REST API

## Project Structure

```
src/
├── models/           # Data models (Person, Camera)
├── services/         # API services and HTTP client
├── pages/            # Page components (Home, Camera, People)
├── components/       # Reusable UI components
├── hooks/            # Custom React hooks (if needed)
├── styles/           # CSS styling files
└── assets/           # Static assets (images, etc.)
```

## Architecture

This project follows a **Model-View** pattern:

- **Models** (`src/models/`): Define the data structures and interfaces
- **Services** (`src/services/`): Handle all API communication and business logic
- **Views** (`src/pages/` & `src/components/`): UI components that display data and handle user interactions

## Setup

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Backend API server (see API Configuration)

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd reprgb-site
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and set your API endpoint:
   ```
   REACT_APP_API_BASE_URL=http://your-api-url/api
   ```

4. Start the development server:
   ```bash
   npm start
   ```

The application will open at `http://localhost:3000`

## Available Scripts

- `npm start` - Runs the app in development mode
- `npm build` - Builds the app for production
- `npm test` - Runs the test suite
- `npm eject` - Ejects from Create React App (one-way operation)

## API Integration

### Backend Requirements

The application expects a REST API with the following endpoints:

#### People Management
- `GET /api/persons` - Get all people
- `GET /api/persons/:id` - Get person by ID
- `POST /api/persons` - Create new person
- `PUT /api/persons/:id` - Update person
- `DELETE /api/persons/:id` - Delete person
- `GET /api/persons/search?q=query` - Search people

#### Camera Management
- `GET /api/cameras` - Get all cameras
- `GET /api/cameras/:id` - Get camera by ID
- `GET /api/cameras/:id/stream` - Get camera stream URL
- `PATCH /api/cameras/:id/status` - Update camera status

### Example API Response Formats

**Person Object:**
```json
{
  "id": "1",
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+1 (555) 123-4567",
  "department": "Engineering",
  "createdAt": "2025-01-01T00:00:00Z",
  "updatedAt": "2025-01-01T00:00:00Z"
}
```

**Camera Object:**
```json
{
  "id": "1",
  "name": "Front Entrance",
  "streamUrl": "http://camera-url/stream",
  "status": "online",
  "location": "Building A - Main Entrance",
  "lastUpdate": "2025-01-01T00:00:00Z"
}
```

## Pages

### Home Page (`/`)
Central navigation hub with cards linking to:
- Camera monitoring system
- People management interface

### Camera Page (`/cameras`)
- List of available cameras
- Real-time camera feed viewer
- Camera status indicators
- Stream controls (refresh, snapshot, settings)

### People Page (`/people`)
- Searchable table of people
- Add new person functionality
- Edit existing records
- Delete people with confirmation
- Full CRUD operations

## Routing Structure

The application uses different routes for different functionalities:

- **Main site**: `main.com` → Home page
- **Cameras**: `main.com/cameras` → Camera monitoring
- **People**: `main.com/people` → People management

For subdomain routing (like `cameras.main.com`), you would need to configure:
1. Server-level routing (nginx, Apache, etc.)
2. Update the routing configuration in the app

## Development

### Adding New Features

1. **Models**: Define your data structure in `src/models/`
2. **Services**: Create API service in `src/services/`
3. **Components**: Build UI components in `src/components/`
4. **Pages**: Create page layout in `src/pages/`
5. **Styles**: Add CSS in `src/styles/`
6. **Routes**: Update `App.tsx` with new routes

### Code Style

- TypeScript for type safety
- Functional components with hooks
- CSS modules for styling
- Async/await for API calls
- Error handling in all API calls

## Deployment

### Build for Production

```bash
npm run build
```

This creates an optimized production build in the `build/` folder.

### Deployment Options

- **Netlify**: Connect your Git repository
- **Vercel**: Import your project
- **AWS S3 + CloudFront**: Static hosting
- **Nginx/Apache**: Serve the build folder

## Future Enhancements

- [ ] Authentication and authorization
- [ ] Real-time camera stream updates via WebSocket
- [ ] Export people data to CSV/Excel
- [ ] Camera recording playback
- [ ] Mobile responsive optimization
- [ ] Dark mode support
- [ ] Advanced search and filtering
- [ ] User preferences and settings
- [ ] Notification system for camera alerts

## Technologies Used

- **React 19** - UI library
- **TypeScript** - Type safety
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **CSS3** - Styling

## License

See LICENSE file for details.

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request
