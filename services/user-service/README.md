# User Service

User management microservice for the CRM Education system.

## Overview

The User Service manages user accounts, including administrators, teachers (enseignants), and students. It provides CRUD operations for all user types and integrates with the authentication system.

## Features

- User CRUD operations (Create, Read, Update, Delete)
- Teacher (enseignant) management
- Student management
- Role-based access control
- Rate limiting for API protection
- Mock data mode for development

## Tech Stack

- **Node.js** with Express
- **Prisma ORM** (currently MongoDB, will migrate to PostgreSQL)
- **rate-limiter-flexible** for rate limiting

## Installation

```bash
cd apps/user-service
npm install
```

## Environment Variables

Create a `.env` file in the service directory:

```env
PORT=3002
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

### Users

#### GET `/users`
Get all users.

**Response:**
```json
[
  {
    "id": "1",
    "email": "admin@fsb.tn",
    "role": "admin",
    "nom": "Admin",
    "prenom": "User"
  }
]
```

#### GET `/users/:id`
Get a specific user by ID.

**Response:**
```json
{
  "id": "1",
  "email": "admin@fsb.tn",
  "role": "admin",
  "nom": "Admin",
  "prenom": "User"
}
```

#### POST `/users`
Create a new user.

**Request Body:**
```json
{
  "email": "new.user@fsb.tn",
  "password": "password123",
  "role": "enseignant",
  "nom": "Doe",
  "prenom": "John"
}
```

**Response:**
```json
{
  "id": "2",
  "email": "new.user@fsb.tn",
  "role": "enseignant",
  "nom": "Doe",
  "prenom": "John"
}
```

#### PUT `/users/:id`
Update a user.

**Request Body:**
```json
{
  "nom": "Updated",
  "prenom": "Name"
}
```

**Response:**
```json
{
  "id": "1",
  "email": "admin@fsb.tn",
  "role": "admin",
  "nom": "Updated",
  "prenom": "Name"
}
```

#### DELETE `/users/:id`
Delete a user.

**Response:**
```json
{
  "message": "User deleted successfully"
}
```

### Students

#### GET `/students`
Get all students.

**Response:**
```json
[
  {
    "id": "3",
    "email": "amira.trabelsi@fsb.tn",
    "role": "etudiant",
    "nom": "Trabelsi",
    "prenom": "Amira",
    "groupeId": "1"
  }
]
```

#### GET `/students/:id`
Get a specific student by ID.

#### POST `/students`
Create a new student.

**Request Body:**
```json
{
  "email": "student@fsb.tn",
  "password": "password123",
  "nom": "Student",
  "prenom": "Name",
  "groupeId": "1"
}
```

#### PUT `/students/:id`
Update a student.

#### DELETE `/students/:id`
Delete a student.

### Enseignants (Teachers)

#### GET `/enseignants`
Get all teachers.

**Response:**
```json
[
  {
    "id": "4",
    "email": "karim.benali@fsb.tn",
    "role": "enseignant",
    "nom": "Benali",
    "prenom": "Karim",
    "specialite": "Mathematiques"
  }
]
```

#### GET `/enseignants/:id`
Get a specific teacher by ID.

#### POST `/enseignants`
Create a new teacher.

**Request Body:**
```json
{
  "email": "teacher@fsb.tn",
  "password": "password123",
  "nom": "Teacher",
  "prenom": "Name",
  "specialite": "Physics"
}
```

#### PUT `/enseignants/:id`
Update a teacher.

#### DELETE `/enseignants/:id`
Delete a teacher.

## Mock Data

When using `USE_MOCK_DATA=true`, the service includes pre-populated data:

### Admin
- Email: `admin@fsb.tn`
- Password: `password123`

### Enseignant
- Email: `karim.benali@fsb.tn`
- Password: `password123`
- Name: Karim Benali
- Speciality: Mathematiques

### Student
- Email: `amira.trabelsi@fsb.tn`
- Password: `password123`
- Name: Amira Trabelsi
- Group: 1

## Data Model

### User
- `id`: Unique identifier
- `email`: Email address (unique)
- `password`: Hashed password
- `role`: User role (admin, enseignant, etudiant)
- `nom`: Last name
- `prenom`: First name

### Student (extends User)
- `groupeId`: Reference to group/class

### Enseignant (extends User)
- `specialite`: Teaching specialization

## Deployment Considerations

### Security
- Always hash passwords before storing
- Implement proper authentication middleware
- Use HTTPS in production
- Sanitize user inputs
- Implement proper CORS settings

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
- [ ] Update data relationships
- [ ] Remove MongoDB dependencies if no longer needed

## Troubleshooting

### Database Connection Issues
- Verify database is running
- Check connection string format
- Ensure Prisma client is generated
- Run migrations if schema changed

### Rate Limiting Issues
- Check rate limiter configuration in `src/middleware/rateLimiter.js`
- Adjust thresholds based on traffic patterns
- Consider implementing rate limit headers

## Testing

Test the service with curl:

```bash
# Get all users
curl http://localhost:3002/users

# Get all students
curl http://localhost:3002/students

# Get all enseignants
curl http://localhost:3002/enseignants

# Create a new student
curl -X POST http://localhost:3002/students \
  -H "Content-Type: application/json" \
  -d '{
    "email": "new.student@fsb.tn",
    "password": "password123",
    "nom": "New",
    "prenom": "Student",
    "groupeId": "1"
  }'
```

## Integration

The User Service integrates with:
- **Auth Service**: For authentication and authorization
- **Academic Service**: For student academic data
- **Notification Service**: For user notifications

## License

ISC
