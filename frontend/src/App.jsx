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
import Absences from './pages/Absences';
import Notes from './pages/Notes';
import Documents from './pages/Documents';
import Alerts from './pages/Alerts';
import Planning from './pages/Planning';
import Assistant from './pages/Assistant';
import Users from './pages/Users';
import Candidates from './pages/Candidates';
import Offers from './pages/partner/Offers';
import Projects from './pages/partner/Projects';
import Interventions from './pages/partner/Interventions';
import Sponsorship from './pages/partner/Sponsorship';
import PartnerDashboard from './pages/dashboards/PartnerDashboard';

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
                <Absences />
              </ProtectedRoute>
            }
          />

          <Route
            path="notes"
            element={
              <ProtectedRoute permissions={['notes.view', 'notes.viewOwn', 'notes.manage']}>
                <Notes />
              </ProtectedRoute>
            }
          />

          <Route
            path="documents"
            element={
              <ProtectedRoute permissions={['documents.manage', 'documents.viewOwn']}>
                <Documents />
              </ProtectedRoute>
            }
          />

          <Route
            path="alerts"
            element={
              <ProtectedRoute permissions={['alerts.view', 'alerts.viewOwn']}>
                <Alerts />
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
                <Planning />
              </ProtectedRoute>
            }
          />

          <Route
            path="assistant"
            element={
              <ProtectedRoute permissions={['assistant.use']}>
                <Assistant />
              </ProtectedRoute>
            }
          />

          <Route
            path="users"
            element={
              <ProtectedRoute permissions={['users.manage']}>
                <Users />
              </ProtectedRoute>
            }
          />

          <Route
            path="candidates"
            element={
              <ProtectedRoute permissions={['candidates.manage']}>
                <Candidates />
              </ProtectedRoute>
            }
          />

          {/* Partner Routes */}
          <Route
            path="partner/offers"
            element={
              <ProtectedRoute permissions={['partner.offers.manage']}>
                <Offers />
              </ProtectedRoute>
            }
          />
          <Route
            path="partner/projects"
            element={
              <ProtectedRoute permissions={['partner.projects.manage']}>
                <Projects />
              </ProtectedRoute>
            }
          />
          <Route
            path="partner/interventions"
            element={
              <ProtectedRoute permissions={['partner.interventions.manage']}>
                <Interventions />
              </ProtectedRoute>
            }
          />
          <Route
            path="partner/sponsorship"
            element={
              <ProtectedRoute permissions={['partner.sponsorship.manage']}>
                <Sponsorship />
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
