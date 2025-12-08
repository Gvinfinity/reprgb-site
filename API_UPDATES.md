# Updated API Reference - People Management

## Changes Summary

The Person model has been completely refactored with new fields and functionality.

---

## New Person Model

```typescript
interface Person {
  id: string;
  name: string;
  color: string;              // HEX color code
  birthday: string;           // ISO 8601 datetime
  isHousemate: boolean;       // Whether person lives in the house
  sleepingMisses: number;     // Days slept outside of house
  classesMisses: number;      // Number of classes missed
  createdAt?: string;
  updatedAt?: string;
}
```

---

## API Endpoints

### Standard CRUD Operations

#### Get All People
```
GET /api/persons
Response: Person[]
```

#### Get Person by ID
```
GET /api/persons/:id
Response: Person
```

#### Create Person
```
POST /api/persons
Body: {
  name: string;
  color: string;           // e.g., "#FF5733"
  birthday: string;        // ISO 8601 date
  isHousemate: boolean;
  sleepingMisses?: number; // Optional, defaults to 0
  classesMisses?: number;  // Optional, defaults to 0
}
Response: Person
```

#### Update Person
```
PUT /api/persons/:id
Body: {
  name?: string;
  color?: string;
  birthday?: string;
  isHousemate?: boolean;
  sleepingMisses?: number;
  classesMisses?: number;
}
Response: Person
```

#### Delete Person
```
DELETE /api/persons/:id
Response: { message: "Person deleted successfully" }
```

#### Search People
```
GET /api/persons/search?q=query
Response: Person[]
```

---

### **NEW: Counter Operations**

#### Increment Sleeping Misses
```
PATCH /api/persons/:id/sleeping-misses/increment
Response: Person (with updated sleepingMisses)
```

#### Decrement Sleeping Misses
```
PATCH /api/persons/:id/sleeping-misses/decrement
Response: Person (with updated sleepingMisses)
```

#### Increment Classes Misses
```
PATCH /api/persons/:id/classes-misses/increment
Response: Person (with updated classesMisses)
```

#### Decrement Classes Misses
```
PATCH /api/persons/:id/classes-misses/decrement
Response: Person (with updated classesMisses)
```

---

## Example Requests

### Create a New Person
```bash
curl -X POST http://localhost:3001/api/persons \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "color": "#FF5733",
    "birthday": "2000-05-15T00:00:00Z",
    "isHousemate": true,
    "sleepingMisses": 0,
    "classesMisses": 0
  }'
```

### Increment Sleeping Misses
```bash
curl -X PATCH http://localhost:3001/api/persons/1/sleeping-misses/increment
```

### Decrement Classes Misses
```bash
curl -X PATCH http://localhost:3001/api/persons/1/classes-misses/decrement
```

---

## Frontend Features

### Table Columns
1. **Color** - Visual color indicator
2. **Name** - Person's full name
3. **Birthday** - Formatted date
4. **Housemate** - Yes/No badge
5. **Sleeping Misses** - Counter with +/- buttons
6. **Classes Misses** - Counter with +/- buttons
7. **Actions** - Edit and Delete buttons

### Counter Buttons
- **+ Button** (Green) - Increments the counter
- **− Button** (Red) - Decrements the counter (disabled at 0)
- Real-time updates to database via API
- Automatic refresh of table data

### Form Fields
- **Name** - Text input (required)
- **Color** - Color picker + text input (required)
- **Birthday** - Date picker (required)
- **Is Housemate** - Checkbox
- **Sleeping Misses** - Number input (edit mode only)
- **Classes Misses** - Number input (edit mode only)

---

## Database Schema

### SQL Example
```sql
CREATE TABLE persons (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  color VARCHAR(7) NOT NULL,  -- HEX color code
  birthday DATETIME NOT NULL,
  is_housemate BOOLEAN NOT NULL DEFAULT FALSE,
  sleeping_misses INT NOT NULL DEFAULT 0,
  classes_misses INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### MongoDB Example
```javascript
{
  _id: ObjectId,
  id: String,
  name: String,
  color: String,
  birthday: Date,
  isHousemate: Boolean,
  sleepingMisses: Number,
  classesMisses: Number,
  createdAt: Date,
  updatedAt: Date
}
```

---

## Backend Implementation Notes

### Counter Increment Logic
```javascript
// Example Node.js/Express
router.patch('/:id/sleeping-misses/increment', async (req, res) => {
  const person = await Person.findById(req.params.id);
  person.sleepingMisses += 1;
  await person.save();
  res.json(person);
});
```

### Counter Decrement Logic
```javascript
router.patch('/:id/sleeping-misses/decrement', async (req, res) => {
  const person = await Person.findById(req.params.id);
  if (person.sleepingMisses > 0) {
    person.sleepingMisses -= 1;
    await person.save();
  }
  res.json(person);
});
```

---

## JSON Server Setup (For Testing)

The `db.json` has been updated with the new structure. To test:

```bash
json-server --watch db.json --port 3001
```

**Note:** JSON Server doesn't support custom PATCH routes out of the box. For full counter functionality, you'll need to:

1. Use a custom backend implementation, OR
2. Use JSON Server with middleware to handle increment/decrement routes, OR
3. Use standard PUT requests to update the entire person object

### JSON Server Middleware Example
```javascript
// server.js
const jsonServer = require('json-server');
const server = jsonServer.create();
const router = jsonServer.router('db.json');
const middlewares = jsonServer.defaults();

server.use(middlewares);
server.use(jsonServer.bodyParser);

// Custom routes for incrementing/decrementing
server.patch('/api/persons/:id/sleeping-misses/increment', (req, res) => {
  const db = router.db;
  const person = db.get('persons').find({ id: req.params.id }).value();
  
  if (person) {
    person.sleepingMisses += 1;
    db.get('persons').find({ id: req.params.id }).assign(person).write();
    res.json(person);
  } else {
    res.status(404).json({ error: 'Person not found' });
  }
});

// Add similar routes for other operations...

server.use('/api', router);
server.listen(3001, () => {
  console.log('JSON Server is running on port 3001');
});
```

---

## Migration Guide

### From Old Schema to New

**Removed Fields:**
- `email`
- `phone`
- `department`

**Added Fields:**
- `color` (required)
- `birthday` (required)
- `isHousemate` (required)
- `sleepingMisses` (default: 0)
- `classesMisses` (default: 0)

### Data Migration Script Example
```javascript
// Migrate existing data
const migratePersons = async () => {
  const oldPersons = await OldPersonModel.find();
  
  for (const oldPerson of oldPersons) {
    await NewPersonModel.create({
      id: oldPerson.id,
      name: oldPerson.name,
      color: '#667eea', // Default color
      birthday: new Date('2000-01-01'), // Default date
      isHousemate: false, // Default value
      sleepingMisses: 0,
      classesMisses: 0,
    });
  }
};
```

---

## Testing Checklist

- [ ] Create a new person with all required fields
- [ ] Edit an existing person
- [ ] Delete a person
- [ ] Search for people
- [ ] Increment sleeping misses counter
- [ ] Decrement sleeping misses counter
- [ ] Increment classes misses counter
- [ ] Decrement classes misses counter
- [ ] Verify color picker works
- [ ] Verify date picker works
- [ ] Verify housemate checkbox works
- [ ] Verify counters can't go below 0

---

## UI Features

### Color Visualization
- Color indicator shown in table (40x40px rounded square)
- Color picker in form
- Text input for manual HEX entry
- Hover effect on color indicator

### Counter Controls
- Green + button for increment
- Red − button for decrement
- Decrement disabled when value is 0
- Smooth animations on button clicks
- Immediate visual feedback

### Responsive Design
- Table scrolls horizontally on mobile
- All buttons remain accessible
- Form adapts to screen size

---

## Next Steps

1. **Backend Implementation** - Implement the new API endpoints
2. **Testing** - Test with real backend
3. **Validation** - Add validation rules for new fields
4. **Analytics** - Consider adding charts/statistics for misses data
5. **Notifications** - Add alerts when counters reach certain thresholds

---

*Last Updated: December 2025*
