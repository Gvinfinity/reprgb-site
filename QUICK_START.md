# Quick Start Guide

## Getting Started in 5 Minutes

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Configure Environment
```bash
cp .env.example .env
```

Edit `.env` if needed:
```
REACT_APP_API_BASE_URL=http://localhost:3001/api
```

### Step 3: Start Development Server
```bash
npm start
```

The app will open at `http://localhost:3000`

---

## Without Backend API

If you don't have a backend API yet, you can:

1. **Use Mock Data**: Modify the services to return mock data instead of API calls
2. **Use JSON Server**: Quick mock REST API

### Option: JSON Server Setup

Install JSON Server:
```bash
npm install -g json-server
```

Create `db.json` in project root:
```json
{
  "persons": [
    {
      "id": "1",
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+1 555-0001",
      "department": "Engineering"
    },
    {
      "id": "2",
      "name": "Jane Smith",
      "email": "jane@example.com",
      "phone": "+1 555-0002",
      "department": "Marketing"
    }
  ],
  "cameras": [
    {
      "id": "1",
      "name": "Front Entrance",
      "streamUrl": "https://picsum.photos/800/600",
      "status": "online",
      "location": "Building A"
    }
  ]
}
```

Run JSON Server:
```bash
json-server --watch db.json --port 3001
```

API will be available at `http://localhost:3001`

---

## Project Structure Overview

```
src/
├── models/          # TypeScript interfaces
│   ├── Person.ts
│   └── Camera.ts
├── services/        # API calls
│   ├── api.ts
│   ├── personService.ts
│   ├── cameraService.ts
│   └── mockData.ts
├── pages/           # Page components
│   ├── HomePage.tsx
│   ├── CameraPage.tsx
│   └── PeoplePage.tsx
├── components/      # UI components
│   ├── CameraView.tsx
│   ├── PersonTable.tsx
│   └── PersonForm.tsx
├── hooks/           # Custom hooks
│   └── useApi.ts
└── styles/          # CSS files
    ├── App.css
    ├── HomePage.css
    ├── CameraPage.css
    └── ...
```

---

## Available Routes

- `/` - Home page with navigation
- `/cameras` - Camera monitoring interface
- `/people` - People management table

---

## Common Tasks

### Add a New Person
1. Go to `/people`
2. Click "Add Person" button
3. Fill in the form
4. Click "Create"

### View Camera Feed
1. Go to `/cameras`
2. Select a camera from the list
3. View the live stream

### Search People
1. Go to `/people`
2. Type in the search box
3. Results filter in real-time

---

## Troubleshooting

### Port 3000 is already in use
```bash
# Use a different port
PORT=3001 npm start
```

### API Connection Failed
- Check if backend is running
- Verify `.env` has correct API URL
- Check CORS settings on backend

### TypeScript Errors
```bash
# Restart TypeScript server
# In VS Code: Cmd+Shift+P -> "TypeScript: Restart TS Server"
```

---

## Next Steps

1. ✅ Set up backend API (see API_DOCUMENTATION.md)
2. ✅ Test CRUD operations
3. ✅ Configure camera streams
4. ✅ Add authentication (optional)
5. ✅ Deploy to production

---

## Resources

- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [React Router](https://reactrouter.com)
- [Axios Documentation](https://axios-http.com)
