# Academic Service

Academic data management microservice for the CRM Education system.

## Overview

The Academic Service manages all academic-related data including courses (cours), grades (notes), and attendance records (absences). It provides comprehensive CRUD operations for academic entities and integrates with student and teacher data.

## Features

- Course (cours) management
- Grade (notes) tracking and management
- Attendance (absences) recording and tracking
- Academic performance monitoring
- Mock data mode for development

## Tech Stack

- **Node.js** with Express
- **Prisma ORM** (currently MongoDB, will migrate to PostgreSQL)
- **CORS** for cross-origin requests

## Installation

```bash
cd apps/academic-service
npm install
```

## Environment Variables

Create a `.env` file in the service directory:

```env
PORT=3003
DATABASE_URL="mongodb://localhost:27017/crm-education"
USE_MOCK_DATA=true  # Set to false for real database
```

## Database Setup

### PostgreSQL (Recommended for Production)

1. Update `DATABASE_URL` in `.env`:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/crm_education"
```

2. Update Prisma schema provider in `prisma/schema.prisma`:
```prisma
provider = "postgresql"
```

3. Generate Prisma client:
```bash
npx prisma generate
```

4. Run migrations:
```bash
npx prisma migrate dev --name init
```

### MongoDB (Current)

```bash
npx prisma generate
npx prisma migrate dev
```

### Mock Data Mode

For development without a database:
```env
USE_MOCK_DATA=true
```

## Running the Service

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

## API Endpoints

### Courses (Cours)

#### GET `/cours`
Get all courses.

**Response:**
```json
[
  {
    "id": "1",
    "nom": "Mathematiques",
    "code": "MATH101",
    "enseignantId": "4",
    "groupeId": "1",
    "coefficient": 3
  }
]
```

#### GET `/cours/:id`
Get a specific course by ID.

**Response:**
```json
{
  "id": "1",
  "nom": "Mathematiques",
  "code": "MATH101",
  "enseignantId": "4",
  "groupeId": "1",
  "coefficient": 3
}
```

#### POST `/cours`
Create a new course.

**Request Body:**
```json
{
  "nom": "Physics",
  "code": "PHYS101",
  "enseignantId": "4",
  "groupeId": "1",
  "coefficient": 4
}
```

**Response:**
```json
{
  "id": "2",
  "nom": "Physics",
  "code": "PHYS101",
  "enseignantId": "4",
  "groupeId": "1",
  "coefficient": 4
}
```

#### PUT `/cours/:id`
Update a course.

**Request Body:**
```json
{
  "nom": "Advanced Physics",
  "coefficient": 5
}
```

**Response:**
```json
{
  "id": "1",
  "nom": "Advanced Physics",
  "code": "MATH101",
  "enseignantId": "4",
  "groupeId": "1",
  "coefficient": 5
}
```

#### DELETE `/cours/:id`
Delete a course.

**Response:**
```json
{
  "message": "Course deleted successfully"
}
```

### Grades (Notes)

#### GET `/notes`
Get all grades.

**Response:**
```json
[
  {
    "id": "1",
    "etudiantId": "3",
    "coursId": "1",
    "valeur": 15.5,
    "type": "examen",
    "date": "2024-01-15"
  }
]
```

#### GET `/notes/:id`
Get a specific grade by ID.

#### GET `/notes/etudiant/:etudiantId`
Get all grades for a specific student.

**Response:**
```json
[
  {
    "id": "1",
    "etudiantId": "3",
    "coursId": "1",
    "valeur": 15.5,
    "type": "examen",
    "date": "2024-01-15"
  },
  {
    "id": "2",
    "etudiantId": "3",
    "coursId": "2",
    "valeur": 12.0,
    "type": "devoir",
    "date": "2024-01-20"
  }
]
```

#### GET `/notes/cours/:coursId`
Get all grades for a specific course.

#### POST `/notes`
Create a new grade.

**Request Body:**
```json
{
  "etudiantId": "3",
  "coursId": "1",
  "valeur": 16.0,
  "type": "examen",
  "date": "2024-02-01"
}
```

**Response:**
```json
{
  "id": "3",
  "etudiantId": "3",
  "coursId": "1",
  "valeur": 16.0,
  "type": "examen",
  "date": "2024-02-01"
}
```

#### PUT `/notes/:id`
Update a grade.

**Request Body:**
```json
{
  "valeur": 17.5
}
```

#### DELETE `/notes/:id`
Delete a grade.

### Attendance (Absences)

#### GET `/absences`
Get all attendance records.

**Response:**
```json
[
  {
    "id": "1",
    "etudiantId": "3",
    "coursId": "1",
    "date": "2024-01-15",
    "justifie": false,
    "motif": null
  }
]
```

#### GET `/absences/:id`
Get a specific attendance record by ID.

#### GET `/absences/etudiant/:etudiantId`
Get all attendance records for a specific student.

**Response:**
```json
[
  {
    "id": "1",
    "etudiantId": "3",
    "coursId": "1",
    "date": "2024-01-15",
    "justifie": false,
    "motif": null
  },
  {
    "id": "2",
    "etudiantId": "3",
    "coursId": "2",
    "date": "2024-01-20",
    "justifie": true,
    "motif": "Medical"
  }
]
```

#### GET `/absences/cours/:coursId`
Get all attendance records for a specific course.

#### POST `/absences`
Record a new absence.

**Request Body:**
```json
{
  "etudiantId": "3",
  "coursId": "1",
  "date": "2024-02-01",
  "justifie": false
}
```

**Response:**
```json
{
  "id": "3",
  "etudiantId": "3",
  "coursId": "1",
  "date": "2024-02-01",
  "justifie": false,
  "motif": null
}
```

#### PUT `/absences/:id`
Update an attendance record.

**Request Body:**
```json
{
  "justifie": true,
  "motif": "Medical certificate"
}
```

#### DELETE `/absences/:id`
Delete an attendance record.

## Data Model

### Course (Cours)
- `id`: Unique identifier
- `nom`: Course name
- `code`: Course code
- `enseignantId`: Reference to teacher
- `groupeId`: Reference to student group
- `coefficient`: Course weight for GPA calculation

### Grade (Notes)
- `id`: Unique identifier
- `etudiantId`: Reference to student
- `coursId`: Reference to course
- `valeur`: Grade value (0-20)
- `type`: Grade type (examen, devoir, tp, etc.)
- `date`: Date of grade

### Attendance (Absences)
- `id`: Unique identifier
- `etudiantId`: Reference to student
- `coursId`: Reference to course
- `date`: Date of absence
- `justifie`: Whether absence is justified
- `motif`: Reason for absence (if justified)

## Mock Data

When using `USE_MOCK_DATA=true`, the service includes pre-populated academic data for testing.

## Integration

The Academic Service integrates with:
- **User Service**: For student and teacher information
- **Risk Agent Service**: For student risk analysis based on grades and attendance
- **Copilote Service**: For AI-powered academic insights

## Deployment Considerations

### Performance
- Implement database indexing on frequently queried fields
- Consider caching for frequently accessed data
- Optimize queries for large datasets

### Data Integrity
- Implement validation for grade values (0-20 range)
- Ensure date formats are consistent
- Validate references to students and teachers exist

### Git Best Practices
- Never commit `.env` files
- Add `.env` to `.gitignore`
- Use `.env.example` as a template
- Keep production secrets in CI/CD environment variables

### PostgreSQL Migration Checklist
- [ ] Update `DATABASE_URL` to PostgreSQL connection string
- [ ] Change Prisma provider to `postgresql`
- [ ] Run `npx prisma generate`
- [ ] Run `npx prisma migrate dev`
- [ ] Test all CRUD operations
- [ ] Verify data relationships and foreign keys
- [ ] Update queries for PostgreSQL syntax
- [ ] Remove MongoDB dependencies if no longer needed

## Troubleshooting

### Database Connection Issues
- Verify database is running
- Check connection string format
- Ensure Prisma client is generated
- Run migrations if schema changed

### Data Validation Issues
- Check grade values are within valid range
- Verify date formats are correct
- Ensure student/teacher references exist

## Testing

Test the service with curl:

```bash
# Get all courses
curl http://localhost:3003/cours

# Get student grades
curl http://localhost:3003/notes/etudiant/3

# Get student attendance
curl http://localhost:3003/absences/etudiant/3

# Create a new grade
curl -X POST http://localhost:3003/notes \
  -H "Content-Type: application/json" \
  -d '{
    "etudiantId": "3",
    "coursId": "1",
    "valeur": 18.0,
    "type": "examen",
    "date": "2024-02-01"
  }'

# Record an absence
curl -X POST http://localhost:3003/absences \
  -H "Content-Type: application/json" \
  -d '{
    "etudiantId": "3",
    "coursId": "1",
    "date": "2024-02-01",
    "justifie": false
  }'
```

## License

ISC
