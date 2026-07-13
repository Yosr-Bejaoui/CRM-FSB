import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Dashboard from './pages/Dashboard';
import StudentList from './pages/students/StudentList';
import StudentProfile360 from './pages/students/StudentProfile360';
import MyProfile from './pages/students/MyProfile';
import Analytics from './pages/Analytics';
import ComingSoon from './pages/ComingSoon';
import Login from './pages/Login';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public route: Login is the entry point */}
        <Route path="/login" element={<Login />} />
        
        {/* Protected routes: require authentication via Layout */}
        <Route path="/" element={<Layout />}>
          <Route
            index
            element={
              <ProtectedRoute permissions={['dashboard.view']}>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="mon-dossier"
            element={
              <ProtectedRoute permissions={['profile.viewOwn']}>
                <MyProfile />
              </ProtectedRoute>
            }
          />

          <Route
            path="students"
            element={
              <ProtectedRoute permissions={['students.list', 'students.listGroups', 'students.listDepartment']}>
                <StudentList />
              </ProtectedRoute>
            }
          />
          <Route
            path="students/:id"
            element={
              <ProtectedRoute permissions={['students.view360']}>
                <StudentProfile360 />
              </ProtectedRoute>
            }
          />

          <Route
            path="absences"
            element={
              <ProtectedRoute permissions={['absences.view', 'absences.viewOwn', 'absences.manage']}>
                <ComingSoon title="Absences" />
              </ProtectedRoute>
            }
          />

          <Route
            path="notes"
            element={
              <ProtectedRoute permissions={['notes.view', 'notes.viewOwn', 'notes.manage']}>
                <ComingSoon title="Notes" />
              </ProtectedRoute>
            }
          />

          <Route
            path="documents"
            element={
              <ProtectedRoute permissions={['documents.manage', 'documents.viewOwn']}>
                <ComingSoon title="Documents" />
              </ProtectedRoute>
            }
          />

          <Route
            path="alerts"
            element={
              <ProtectedRoute permissions={['alerts.view', 'alerts.viewOwn']}>
                <ComingSoon title="Alertes" />
              </ProtectedRoute>
            }
          />

          <Route
            path="analytics"
            element={
              <ProtectedRoute permissions={['analytics.department', 'analytics.direction']}>
                <Analytics />
              </ProtectedRoute>
            }
          />

          <Route
            path="planning"
            element={
              <ProtectedRoute permissions={['planning.view']}>
                <ComingSoon title="Emploi du temps" />
              </ProtectedRoute>
            }
          />

          <Route
            path="assistant"
            element={
              <ProtectedRoute permissions={['assistant.use']}>
                <ComingSoon title="Assistant IA" />
              </ProtectedRoute>
            }
          />

          <Route
            path="users"
            element={
              <ProtectedRoute permissions={['users.manage']}>
                <ComingSoon title="Utilisateurs" />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<ComingSoon title="Page introuvable" />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
