# CRM for Education - Frontend

React + Vite frontend for the Education CRM system.

## Development Setup

```bash
npm install
npm run dev
```

## Transition from Mock Data to MongoDB

This guide explains how to replace mock data with real data from your MongoDB backend.

### 1. Backend API Setup

Ensure your backend is running and accessible. The backend should be running on:
- Default: `http://localhost:5000/api`
- Configurable via environment variable

### 2. Environment Configuration

Create a `.env` file in the frontend root directory:

```env
VITE_API_URL=http://localhost:5000/api
```

For production:
```env
VITE_API_URL=https://your-production-api.com/api
```

### 3. API Client

The API client is already configured in `src/api/client.js`:

```javascript
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export async function apiGet(path) {
  const response = await fetch(`${API_URL}${path}`);
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.message || 'La requête a échoué');
  }
  return payload.data ?? payload;
}

export async function apiPost(path, body) {
  const response = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.message || 'La requête a échoué');
  }
  return payload.data ?? payload;
}
```

### 4. Replacing Mock Data - Step by Step

#### Example: AdministrationDashboard

**Before (Mock Data):**
```javascript
const MOCK_STUDENTS = [
  { id: 1, name: 'Alice Dupont', cin: '12345678' },
  { id: 2, name: 'Bernard Dubois', cin: '23456789' },
];

const AdministrationDashboard = () => {
  const [students, setStudents] = useState(MOCK_STUDENTS);
  // ...
};
```

**After (MongoDB Data):**
```javascript
import { apiGet } from '../../api/client';

const AdministrationDashboard = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadStudents = async () => {
      try {
        setLoading(true);
        const data = await apiGet('/students');
        setStudents(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message || 'Impossible de charger les données');
      } finally {
        setLoading(false);
      }
    };

    loadStudents();
  }, []);

  if (error) {
    return <div className="text-rose-600">{error}</div>;
  }

  if (loading) {
    return <div>Chargement...</div>;
  }

  // Use students data...
};
```

#### Example: Notes Page

**Before (Mock Data):**
```javascript
const MOCK_NOTES = [
  { id: 1, studentName: 'Alice Dupont', course: 'Base de données', moyenne: 15.2 },
];

const Notes = () => {
  const [notes, setNotes] = useState(MOCK_NOTES);
  // ...
};
```

**After (MongoDB Data):**
```javascript
import { apiGet, apiPost } from '../api/client';

const Notes = () => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadNotes = async () => {
      try {
        setLoading(true);
        const data = await apiGet('/notes');
        setNotes(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Error loading notes:', err);
      } finally {
        setLoading(false);
      }
    };

    loadNotes();
  }, []);

  const handleSaveGrade = async (studentId, grade) => {
    try {
      await apiPost('/notes', { studentId, grade });
      // Refresh notes after save
      const data = await apiGet('/notes');
      setNotes(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error saving grade:', err);
    }
  };
};
```

### 5. Common API Endpoints

Based on the backend structure, typical endpoints would be:

```javascript
// Students
GET    /api/students           - Get all students
GET    /api/students/:id       - Get specific student
POST   /api/students           - Create student
PUT    /api/students/:id       - Update student
DELETE /api/students/:id       - Delete student

// Notes
GET    /api/notes              - Get all notes
GET    /api/notes/:studentId   - Get notes for student
POST   /api/notes              - Create/update note

// Absences
GET    /api/absences          - Get all absences
POST   /api/absences          - Record absence
PUT    /api/absences/:id      - Update absence status

// Departments
GET    /api/departments       - Get all departments
GET    /api/departments/:id   - Get specific department

// Risk Analysis
POST   /api/risk-analysis     - Trigger risk analysis
GET    /api/risk-report      - Get risk report
```

### 6. Data Transformation

Sometimes MongoDB data structure differs from mock data. Add transformation logic:

```javascript
useEffect(() => {
  const loadStudents = async () => {
    try {
      setLoading(true);
      const data = await apiGet('/students');
      
      // Transform MongoDB data to match component expectations
      const transformed = data.map(student => ({
        id: student._id,
        name: `${student.prenom} ${student.nom}`,
        cin: student.CIN,
        group: student.groupeId?.nom || 'Non assigné',
        // Add other transformations as needed
      }));
      
      setStudents(transformed);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  loadStudents();
}, []);
```

### 7. Error Handling

Always implement proper error handling:

```javascript
const [error, setError] = useState(null);

try {
  const data = await apiGet('/endpoint');
  // Process data
} catch (err) {
  setError(err.message || 'Une erreur est survenue');
  // Optionally show user-friendly error message
}

// In JSX
{error && (
  <div className="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-xl">
    {error}
  </div>
)}
```

### 8. Loading States

Show loading indicators during API calls:

```javascript
{loading && (
  <div className="flex items-center justify-center p-8">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    <span className="ml-3 text-slate-600">Chargement...</span>
  </div>
)}
```

### 9. Testing the Connection

Test your API connection:

```javascript
// In a component or console
import { apiGet } from './api/client';

const testConnection = async () => {
  try {
    const students = await apiGet('/students');
    console.log('Connected! Students:', students);
  } catch (err) {
    console.error('Connection failed:', err);
  }
};

testConnection();
```

### 10. Files to Update

Key files that need mock data replacement:

- `src/pages/dashboards/AdministrationDashboard.jsx` - Student data
- `src/pages/dashboards/DepartmentDashboard.jsx` - Department data
- `src/pages/Notes.jsx` - Grades and notes
- `src/pages/Absences.jsx` - Attendance records
- `src/pages/dashboards/DirectionDashboard.jsx` - Department statistics
- Any other components with hardcoded data arrays

### 11. Backend CORS Configuration

Ensure your backend has CORS configured to allow requests from your frontend:

```javascript
// In backend (Express example)
const cors = require('cors');
app.use(cors({
  origin: 'http://localhost:5173', // Vite dev server
  credentials: true
}));
```

## Troubleshooting

**CORS Errors:**
- Check backend CORS configuration
- Verify API URL in `.env` file

**Connection Refused:**
- Ensure backend is running
- Check port number in API URL

**Data Structure Mismatches:**
- Add data transformation logic
- Log API responses to understand structure
- Update component to match API response format

**Authentication Issues:**
- Add authentication headers to API calls if needed
- Implement token storage and refresh logic



