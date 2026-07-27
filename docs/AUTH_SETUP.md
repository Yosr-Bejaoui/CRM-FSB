# Real Database Authentication - Implementation Guide

## 🎯 Overview

Your CRM has been successfully updated to use **real database authentication** instead of mock demo users. The system now:
- Queries User and Student tables for login credentials
- Uses bcrypt for secure password hashing
- Generates JWT tokens for session management
- Removes hardcoded credentials

---

## 📋 What Changed

### Backend Changes

1. **New User Model** (`src/models/User.model.js`)
   - Added `motDePasse` field with bcrypt hashing
   - Supports roles: ADMIN, ENSEIGNANT, AGENT_ADMINISTRATIF, CHEF_DEPARTEMENT, DIRECTION
   - Pre-save hook automatically hashes passwords
   - `comparePassword()` method for verification

2. **Updated Student Model** (`src/models/Student.model.js`)
   - Added `motDePasse` field for student logins
   - Pre-save hook automatically hashes passwords
   - Added `comparePassword()` method

3. **New Auth Service** (`src/auth/authService.js`)
   - `login(email, password)` - Queries User table first, then Student table
   - `verifyToken(token)` - Validates JWT tokens
   - `getUserById(id, userType)` - Retrieves user data
   - `forgotPassword(email)` - Password reset handling

4. **Updated Auth Routes** (`src/routes/auth.routes.js`)
   - Replaced demoAuth with real authService
   - Response format: `{ status, message, data: { token, user } }`

5. **Updated Server** (`src/server.js`)
   - Imported User model before Student (schema registration order)

### Frontend Changes

1. **Updated Auth Client** (`frontend/src/auth/auth.js`)
   - Removed `role` parameter from login (detected from database)
   - Handles new response format with `data` wrapper

2. **Updated Login Page** (`frontend/src/pages/Login.jsx`)
   - Removed role parameter from login call

3. **Updated Auth Context** (`frontend/src/context/AuthContext.jsx`)
   - Removed mock user fallback - now requires real login
   - Added `logout()` function
   - User starts as `null` until authenticated

### Dependencies Added

```json
"bcrypt": "^5.1.1",
"jsonwebtoken": "^9.1.2"
```

---

## 🚀 Getting Started

### Step 1: Install Dependencies

```bash
npm install
```

### Step 2: Seed Test Users

Run the seed script to create test users in the database:

```bash
npm run seed:auth
```

This creates:
- **Admin**: admin@fsb.edu.tn / password123
- **Teacher**: karim.benali@fsb.edu.tn / password123
- **Admin Staff**: salma.trabelsi@fsb.edu.tn / password123
- **Student**: alice.dupont@fsb.edu.tn / password123

### Step 3: Start Backend

```bash
npm run dev
```

Server runs on `http://localhost:5000`

### Step 4: Start Frontend (in another terminal)

```bash
cd frontend
npm run dev
```

App runs on `http://localhost:5173`

---

## 🔐 How Authentication Works

### Login Flow

1. **Frontend** sends email + password to `POST /api/auth/login`
2. **Backend** queries:
   - User table (staff/admin/teachers)
   - If not found, Student table
3. **Password Verification**: Uses bcrypt to compare passwords
4. **Token Generation**: Creates JWT valid for 8 hours
5. **Response**: Returns token + user data
6. **Frontend** stores in localStorage for persistence

### Protected Routes

All app routes (except /login) require authentication:
- If `user === null` → redirect to /login
- If `user.token` exists → app loads normally

---

## 🧪 Testing

### Test Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@fsb.edu.tn | password123 |
| Teacher | karim.benali@fsb.edu.tn | password123 |
| Admin Staff | salma.trabelsi@fsb.edu.tn | password123 |
| Student | alice.dupont@fsb.edu.tn | password123 |

### Manual Testing Steps

1. Navigate to `http://localhost:5173/login`
2. Enter email and password from table above
3. Click "Se Connecter"
4. Should redirect to dashboard
5. Logout by clicking profile menu → Logout
6. Should redirect to login

---

## 📁 File Structure

```
backend/
├── src/
│   ├── models/
│   │   ├── User.model.js          ← NEW: Staff/Admin users
│   │   ├── Student.model.js       ← UPDATED: Added password field
│   │   └── ...
│   ├── auth/
│   │   ├── authService.js         ← NEW: Real DB queries
│   │   ├── demoAuth.js            ← DEPRECATED: Don't use
│   │   └── ...
│   ├── routes/
│   │   └── auth.routes.js         ← UPDATED: Uses authService
│   └── server.js                  ← UPDATED: Import User model
├── package.json                   ← UPDATED: Added bcrypt, jwt
└── ...

frontend/
├── src/
│   ├── auth/
│   │   └── auth.js                ← UPDATED: No role param
│   ├── context/
│   │   └── AuthContext.jsx        ← UPDATED: No mock fallback
│   ├── pages/
│   │   └── Login.jsx              ← UPDATED: No role param
│   └── ...

scripts/
├── seedAuth.js                    ← NEW: Create test users
└── seed.js
```

---

## ⚙️ Configuration

### JWT Secret

Default: `'default-secret'`

Set environment variable for production:
```
JWT_SECRET=your-secret-key
```

### Database URI

Default: `mongodb://localhost:27017/crm`

Configure in `backend/.env`:
```
MONGO_URI=mongodb://localhost:27017/crm
JWT_SECRET=your-secret-key
```

---

## 🔧 Adding More Users

### Via Database (Recommended)

Use MongoDB Compass or mongosh:

```javascript
// Add a new teacher
db.users.insertOne({
  nom: "Ahmed",
  prenom: "Hassan",
  email: "ahmed.hassan@fsb.edu.tn",
  motDePasse: "hashed-password",  // Set to plaintext, will be hashed on first save
  role: "ENSEIGNANT",
  isActive: true
})

// Add a new student
db.students.insertOne({
  nom: "Fatima",
  prenom: "Ben",
  email: "fatima.ben@fsb.edu.tn",
  motDePasse: "plaintext-password",  // Will be hashed automatically
  CIN: "87654321",
  anneeUniversitaire: "2024-2025",
  role: "ETUDIANT",
  isActive: true
})
```

### Via API (Create New Endpoint)

Create an admin endpoint to add users:

```javascript
// POST /api/admin/users
// Body: { nom, prenom, email, motDePasse, role }
```

---

## 🛑 Troubleshooting

### "Login fails with 'Utilisateur introuvable'"
- Verify user exists in User or Student table
- Check email is exactly correct (case-sensitive)
- Run `npm run seed:auth` to create test users

### "Mot de passe incorrect"
- Verify password is exactly `password123` for test users
- For custom users, ensure password was hashed during creation

### "Token invalide ou expiré"
- Clear browser localStorage and try login again
- Restart backend server
- Check JWT_SECRET is consistent between sessions

### "Schema hasn't been registered"
- Verify User model is imported BEFORE Student in server.js
- Restart backend

---

## 🔐 Security Checklist

- [ ] Change default JWT_SECRET in production
- [ ] Use HTTPS in production
- [ ] Implement password reset email flow
- [ ] Add rate limiting to auth endpoints
- [ ] Implement account lockout after failed attempts
- [ ] Add CORS configuration for production domains
- [ ] Store tokens in httpOnly cookies (optional, more secure)
- [ ] Add password strength validation

---

## 📚 API Reference

### POST /api/auth/login

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (Success):**
```json
{
  "status": 200,
  "message": "Connexion réussie",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "nom": "Admin",
      "prenom": "Système",
      "email": "admin@fsb.edu.tn",
      "role": "ADMIN",
      "userType": "User"
    }
  }
}
```

**Response (Error):**
```json
{
  "status": 401,
  "message": "Mot de passe incorrect"
}
```

### POST /api/auth/forgot-password

**Request:**
```json
{
  "email": "user@example.com"
}
```

**Response:**
```json
{
  "status": 200,
  "message": "Un code de réinitialisation a été envoyé à votre adresse e-mail.",
  "data": { ... }
}
```

---

## 🎉 Next Steps

1. ✅ Test login with provided credentials
2. ✅ Verify all dashboard data loads correctly
3. ✅ Test logout functionality
4. ✅ Implement password reset email flow
5. ✅ Add password strength validation
6. ✅ Set production JWT_SECRET
7. ✅ Deploy to production

---

## 📝 Notes

- **Demo mode disabled**: No more `switchRole()` functionality
- **Logout function added**: Clear localStorage and reset user state
- **Sessions persist**: User stays logged in after page refresh
- **Multiple tables**: System checks User first, then Student
- **Passwords hashed**: Bcrypt with salt=10 cost factor

---

For questions or issues, refer to the backend/frontend logs or check database directly with MongoDB Compass.
