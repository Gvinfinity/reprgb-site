# RGB Monitoring System - Architecture Guide

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                    React Application                     │
│                  (Model-View Pattern)                    │
└─────────────────────────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
        ▼                   ▼                   ▼
   ┌─────────┐        ┌─────────┐        ┌─────────┐
   │  Home   │        │ Cameras │        │ People  │
   │  Page   │        │  Page   │        │  Page   │
   └─────────┘        └─────────┘        └─────────┘
        │                   │                   │
        │              ┌────┴────┐         ┌────┴────┐
        │              ▼         ▼         ▼         ▼
        │         ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐
        │         │Camera  │ │Person  │ │Person  │ │useApi  │
        │         │View    │ │Table   │ │Form    │ │Hook    │
        │         └────────┘ └────────┘ └────────┘ └────────┘
        │              │         │         │
        └──────────────┴─────────┴─────────┘
                       │
                       ▼
              ┌─────────────────┐
              │  Service Layer  │
              ├─────────────────┤
              │ • personService │
              │ • cameraService │
              │ • api (axios)   │
              └─────────────────┘
                       │
                       ▼
              ┌─────────────────┐
              │   REST API      │
              │  (Backend)      │
              └─────────────────┘
```

---

## 📊 Data Flow

### Reading Data (GET)
```
User Action → Page Component → Service → API → Backend
                ↓
            Display Data
```

### Creating/Updating Data (POST/PUT/PATCH)
```
User Input → Form/Button → Page Handler → Service → API → Backend
                                                      ↓
                                                Update Database
                                                      ↓
                                                Reload Data
                                                      ↓
                                                Update UI
```

### Counter Operations (PATCH - People Page)
```
User Clicks +/- Button
    ↓
handleIncrement/Decrement(id)
    ↓
personService.increment/decrement()
    ↓
PATCH /api/persons/:id/[counter]/increment|decrement
    ↓
Backend updates counter value
    ↓
loadPeople() refreshes data
    ↓
Table displays new value
```

---

## 🔄 Routing Flow

```
Browser URL
    │
    ▼
┌─────────────────────────────────────┐
│     React Router (App.tsx)          │
├─────────────────────────────────────┤
│  /          → HomePage              │
│  /cameras   → CameraPage            │
│  /people    → PeoplePage            │
│  /*         → Redirect to /         │
└─────────────────────────────────────┘
```

---

## 📁 File Structure & Relationships

```
src/
│
├── App.tsx ★ [Entry Point]
│   └── Configures routes
│
├── models/ ★ [Data Structures]
│   ├── Person.ts
│   │   └── Defines: Person (with color, birthday, isHousemate, counters)
│   │              CreatePersonDto, UpdatePersonDto
│   └── Camera.ts
│       └── Defines: Camera, CameraStream
│
├── services/ ★ [Business Logic]
│   ├── api.ts
│   │   └── Axios configuration + interceptors
│   ├── personService.ts
│   │   └── CRUD + Counter operations for people
│   │       • getAll() • getById() • create()
│   │       • update() • delete() • search()
│   │       • incrementSleepingMisses() • decrementSleepingMisses()
│   │       • incrementClassesMisses() • decrementClassesMisses()
│   ├── cameraService.ts
│   │   └── Camera operations
│   │       • getAll() • getById() • getStream()
│   └── mockData.ts
│       └── Development data with updated Person model
│
├── pages/ ★ [Route Components]
│   ├── HomePage.tsx
│   │   └── Landing page with navigation
│   ├── CameraPage.tsx
│   │   └── Uses: CameraView, cameraService
│   └── PeoplePage.tsx
│       └── Uses: PersonTable, PersonForm, personService
│
├── components/ ★ [Reusable UI]
│   ├── CameraView.tsx
│   │   └── Displays single camera stream
│   ├── PersonTable.tsx
│   │   └── Table with edit/delete actions
│   └── PersonForm.tsx
│       └── Create/edit form with validation
│
├── hooks/ ★ [Custom Hooks]
│   └── useApi.ts
│       └── Generic API hook (currently used by PeoplePage only)
│
└── styles/ ★ [Styling]
    ├── App.css (Global)
    ├── HomePage.css
    ├── CameraPage.css
    ├── CameraView.css
    ├── PeoplePage.css
    ├── PersonTable.css
    └── PersonForm.css
```

---

## 🔗 Component Dependencies

### HomePage
```
HomePage.tsx
├── Imports: React, React Router Link
├── Styles: HomePage.css
└── Routes to: /cameras, /people
```

### CameraPage
```
CameraPage.tsx
├── Imports: React, cameraService, Camera model
├── Uses: CameraView component
├── State: cameras[], selectedCamera, loading, error
├── Styles: CameraPage.css
└── Functions: loadCameras(), handleCameraSelect()
```

### CameraView
```
CameraView.tsx
├── Imports: React, cameraService, Camera model
├── Props: camera (Camera object)
├── State: streamUrl, isLoading, error
├── Styles: CameraView.css
└── Functions: loadStream()
```

### PeoplePage
```
PeoplePage.tsx
├── Imports: React, personService, Person model
├── Uses: PersonTable, PersonForm components
├── State: people[], loading, error, showForm, editingPerson, searchQuery
├── Styles: PeoplePage.css
├── Functions: 
│   ├── loadPeople() - Fetch all people
│   ├── handleCreate() - Create new person
│   ├── handleUpdate() - Update person details
│   ├── handleDelete() - Delete person with confirmation
│   ├── handleEdit() - Open edit form
│   ├── handleSearch() - Filter people by query
│   ├── handleIncrementSleeping() - Increment sleep misses counter
│   ├── handleDecrementSleeping() - Decrement sleep misses counter
│   ├── handleIncrementClasses() - Increment class misses counter
│   └── handleDecrementClasses() - Decrement class misses counter
└── Note: Uses personService directly (no custom hook used here)
```

### PersonTable
```
PersonTable.tsx
├── Imports: React, Person model
├── Props: people[], onEdit(), onDelete(), 
│         onIncrementSleeping(), onDecrementSleeping(),
│         onIncrementClasses(), onDecrementClasses()
├── Styles: PersonTable.css
├── Displays: Table with:
│   ├── Color indicator (visual badge)
│   ├── Name, Birthday, Housemate status
│   ├── Counter controls (+/- buttons)
│   └── Edit/Delete actions
└── Features: formatDate(), counter buttons with disabled state
```

### PersonForm
```
PersonForm.tsx
├── Imports: React, Person model, CreatePersonDto
├── Props: person?, onSubmit(), onCancel()
├── State: formData
│   ├── name (required)
│   ├── color (required, HEX)
│   ├── birthday (required, date)
│   ├── isHousemate (boolean)
│   ├── sleepingMisses (number, edit only)
│   └── classesMisses (number, edit only)
├── Styles: PersonForm.css
├── Features:
│   ├── Color picker with text input
│   ├── Date picker for birthday
│   ├── Checkbox for housemate
│   └── Number inputs for counters (edit mode)
└── Functions: handleChange(), handleSubmit()
```

---

## 🎨 Styling Architecture

```
Global Styles (App.css)
    │
    ├─ Reset & Base Styles
    │
    └─ Component-Specific Styles
        ├─ HomePage.css
        │   └─ .home-page, .nav-card, .card-icon
        │
        ├─ CameraPage.css
        │   └─ .camera-page, .camera-list, .camera-viewer
        │
        ├─ CameraView.css
        │   └─ .camera-view, .stream-container, .control-btn
        │
        ├─ PeoplePage.css
        │   └─ .people-page, .header-actions, .form-modal
        │
        ├─ PersonTable.css
        │   └─ .person-table, .actions-cell, .edit-btn
        │
        └─ PersonForm.css
            └─ .person-form, .form-group, .form-actions
```

---

## 🔐 API Service Architecture

```
HTTP Request Flow:

Component
    ↓ calls
Service Function (e.g., personService.getAll())
    ↓ uses
api.ts (Axios instance)
    ↓ sends HTTP request
Backend API
    ↓ returns response
api.ts (interceptors process)
    ↓ returns data
Service Function
    ↓ returns
Component (updates state)
```

### Example: Creating a Person

```typescript
// 1. User fills form in PersonForm component
const formData = { name: "John", email: "john@example.com" };

// 2. Component calls service
await personService.create(formData);

// 3. Service makes API call
// POST http://localhost:3001/api/persons
// Body: { name: "John", email: "john@example.com" }

// 4. Backend processes and returns new person
// Response: { id: "123", name: "John", ... }

// 5. Service returns person object to component

// 6. Component updates state and re-renders
```

---

## 🎯 State Management

### Page-Level State
Each page manages its own state:

**CameraPage:**
- `cameras: Camera[]` - List of all cameras
- `selectedCamera: Camera | null` - Currently viewed camera
- `loading: boolean` - Loading state
- `error: string | null` - Error message

**PeoplePage:**
- `people: Person[]` - List of all people
- `loading: boolean` - Loading state
- `error: string | null` - Error message
- `showForm: boolean` - Form visibility
- `editingPerson: Person | null` - Person being edited
- `searchQuery: string` - Search input

### Component-Level State
**PersonForm:**
- `formData: CreatePersonDto` - Form input values
  - `name: string` - Person's name
  - `color: string` - HEX color code
  - `birthday: string` - Date string
  - `isHousemate: boolean` - Housemate status
  - `sleepingMisses: number` - Days slept outside
  - `classesMisses: number` - Classes missed

**CameraView:**
- `streamUrl: string | null` - Current stream URL
- `isLoading: boolean` - Stream loading state
- `error: string | null` - Stream error

---

## 🔄 Lifecycle & Effects

### CameraPage Lifecycle
```typescript
1. Component Mounts
   └─> useEffect() runs
       └─> loadCameras()
           └─> cameraService.getAll()
               └─> Update state with cameras
               └─> Set first camera as selected

2. User Selects Camera
   └─> handleCameraSelect(camera)
       └─> Update selectedCamera state
           └─> CameraView re-renders with new camera

3. User Clicks Refresh
   └─> loadCameras() again
       └─> Fetch fresh camera data
```

### PeoplePage Lifecycle
```typescript
1. Component Mounts
   └─> useEffect() runs
       └─> loadPeople()
           └─> personService.getAll()
               └─> Update people state

2. User Searches
   └─> handleSearch(query)
       └─> personService.search(query)
           └─> Update people with filtered results

3. User Creates Person
   └─> Click "Add Person"
       └─> Show PersonForm
           └─> User submits
               └─> handleCreate(data)
                   └─> personService.create(data)
                       └─> loadPeople() to refresh
                           └─> Hide form

4. User Increments Counter (Sleeping/Classes Misses)
   └─> Click + button
       └─> handleIncrementSleeping/Classes(id)
           └─> personService.incrementSleepingMisses/ClassesMisses(id)
               └─> PATCH /api/persons/:id/sleeping-misses/increment
                   └─> loadPeople() to refresh
                       └─> Counter updates in UI

5. User Decrements Counter
   └─> Click - button (if value > 0)
       └─> handleDecrementSleeping/Classes(id)
           └─> personService.decrementSleepingMisses/ClassesMisses(id)
               └─> PATCH /api/persons/:id/sleeping-misses/decrement
                   └─> loadPeople() to refresh
                       └─> Counter updates in UI
```

---

## 🎨 UI/UX Patterns

### Card Navigation (HomePage)
```
┌─────────────────────────────────────────┐
│            🎯 System Title              │
│         Descriptive Subtitle            │
└─────────────────────────────────────────┘
        ┌─────────────┐  ┌─────────────┐
        │   📹 Icon   │  │   👥 Icon   │
        │   Cameras   │  │   People    │
        │ Description │  │ Description │
        └─────────────┘  └─────────────┘
```

### Sidebar + Content (CameraPage)
```
┌─────────────────────────────────────────┐
│  Header with Refresh Button             │
├───────────┬─────────────────────────────┤
│  Camera   │                             │
│  List     │    Camera Stream Viewer     │
│  - Cam 1  │                             │
│  - Cam 2  │       [Live Feed]           │
│  - Cam 3  │                             │
│           │    [Control Buttons]        │
└───────────┴─────────────────────────────┘
```

### Header + Table + Modal (PeoplePage)
```
┌────────────────────────────────────────────────────────────┐
│  Search [_______]  [+ Add Person]                          │
├────────────────────────────────────────────────────────────┤
│  Color | Name | Birthday | House | Sleeping | Classes |   │
│  ────  | ──── | ────────  | mate | Misses   | Misses  |   │
│   🟥   | John | May 2000 |  ✓   |  3 [-][+]| 5 [-][+]| ✏🗑│
│  ────────────────────────────────────────────────────────  │
└────────────────────────────────────────────────────────────┘
     ┌─────────────────────┐
     │   Person Form       │
     │  - Name             │
     │  - Color Picker     │
     │  - Birthday         │
     │  - Is Housemate ☑   │
     │   [Cancel] [Save]   │
     └─────────────────────┘
```

---

## 🚀 Performance Considerations

1. **Lazy Loading**: Components load as needed
2. **Effect Dependencies**: useEffect runs only when needed
3. **Memo Optimization**: Can add React.memo to PersonTable to prevent unnecessary re-renders
4. **API Caching**: Can implement in services (especially for counter operations)
5. **Debouncing**: Should add to search functionality
6. **Optimistic Updates**: Counter buttons could update UI before API response
7. **Batch Updates**: Consider batching multiple counter operations

## 🎣 Custom Hooks

### useApi Hook
```typescript
// Currently available but NOT used in the application
// Located in: src/hooks/useApi.ts
// 
// Generic hook for API calls with loading/error states
// Could be used to refactor PeoplePage handlers in the future
//
// Usage Example (not implemented):
// const { data, loading, error, execute } = useApi<Person[]>();
// await execute(() => personService.getAll());
```

**Note:** The application currently uses direct service calls in components rather than the useApi hook. This is a design choice for simplicity and direct control over state management.

---

## 🛠️ Extension Points

### Add Authentication
```
1. Create AuthContext
2. Add login/logout services
3. Protect routes
4. Add auth token to API requests
```

### Add WebSocket for Real-time Updates
```
1. Create WebSocket service
2. Subscribe to camera/person events
3. Update state on events
4. Show real-time notifications
```

### Add File Upload
```
1. Create FileUpload component
2. Add file input to PersonForm
3. Update personService with multipart support
4. Store file URL in person model
```

---

This architecture provides a solid foundation that's:
- ✅ Scalable
- ✅ Maintainable
- ✅ Type-safe
- ✅ Well-structured
- ✅ Easy to extend
