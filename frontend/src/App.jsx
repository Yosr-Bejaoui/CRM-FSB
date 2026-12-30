import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import StudentList from './pages/students/StudentList';
import StudentProfile360 from './pages/students/StudentProfile360';
import MyProfile from './pages/students/MyProfile';
import MonCompte from './pages/students/MonCompte';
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
import EnseignantsList from './pages/EnseignantsList';
import ReclamationsPage from './pages/ReclamationsPage';
import StagesPage from './pages/StagesPage';
import Seances from './pages/Module4/Seances';
import RoomManagement from './pages/Module4/RoomManagement';
import PlanningDashboard from './pages/Module4/PlanningDashboard';
import Offers from './pages/partner/Offers';
import Projects from './pages/partner/Projects';
import Interventions from './pages/partner/Interventions';
import Sponsorship from './pages/partner/Sponsorship';
import PartnerDashboard from './pages/dashboards/PartnerDashboard';
import Settings from './pages/Settings';
import Help from './pages/Help';
import FormBuilder from './pages/FormBuilder';
import PollBuilder from './pages/PollBuilder';
import FormResponse from './pages/FormResponse';
import PollResponse from './pages/PollResponse';
import PlanningSection from './pages/PlanningSection';
import CandidatesManagement from './pages/CandidatesManagement';

const HomeRoute = () => {
  const { user, booting, role } = useAuth();
  if (booting) return null;
  if (user) {
    return <Navigate to={role === 'PARTENAIRE' ? '/app/partner/offers' : '/app'} replace />;
  }
  return <LandingPage />;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomeRoute />} />
        <Route path="/accueil" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />

        <Route element={<Layout />}>
          <Route
            path="dashboard"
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
            path="candidates-management"
            element={
              <ProtectedRoute permissions={['candidates.manage']}>
                <CandidatesManagement />
              </ProtectedRoute>
            }
          />

          <Route
            path="planning-section"
            element={
              <ProtectedRoute permissions={['planning.view', 'planning.manage']}>
                <PlanningSection />
              </ProtectedRoute>
            }
          />

          <Route
            path="enseignants"
            element={
              <ProtectedRoute permissions={['students.list', 'students.listGroups', 'students.listDepartment']}>
                <EnseignantsList />
              </ProtectedRoute>
            }
          />

          <Route
            path="reclamations"
            element={
              <ProtectedRoute permissions={['documents.viewOwn', 'documents.manage']}>
                <ReclamationsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="stages"
            element={
              <ProtectedRoute permissions={['dashboard.view']}>
                <StagesPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="seances"
            element={
              <ProtectedRoute permissions={['planning.view']}>
                <Seances />
              </ProtectedRoute>
            }
          />

          <Route
            path="salles"
            element={
              <ProtectedRoute permissions={['planning.view']}>
                <RoomManagement />
              </ProtectedRoute>
            }
          />

          <Route
            path="mon-compte"
            element={
              <ProtectedRoute permissions={['profile.viewOwn']}>
                <MonCompte />
              </ProtectedRoute>
            }
          />

          <Route
            path="settings"
            element={
              <ProtectedRoute permissions={['dashboard.view']}>
                <Settings />
              </ProtectedRoute>
            }
          />

          <Route
            path="help"
            element={
              <ProtectedRoute permissions={['dashboard.view']}>
                <Help />
              </ProtectedRoute>
            }
          />

          <Route
            path="forms"
            element={
              <ProtectedRoute permissions={['forms.manage']}>
                <FormBuilder />
              </ProtectedRoute>
            }
          />
          <Route
            path="polls"
            element={
              <ProtectedRoute permissions={['polls.manage']}>
                <PollBuilder />
              </ProtectedRoute>
            }
          />
          <Route
            path="forms-fill"
            element={
              <ProtectedRoute permissions={['forms.view']}>
                <FormResponse />
              </ProtectedRoute>
            }
          />
          <Route
            path="polls-vote"
            element={
              <ProtectedRoute permissions={['polls.view']}>
                <PollResponse />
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

        {/* /app routes — Sidebar links use /app prefix */}
        <Route path="/app" element={<Layout />}>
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
            path="candidates-management"
            element={
              <ProtectedRoute permissions={['candidates.manage']}>
                <CandidatesManagement />
              </ProtectedRoute>
            }
          />

          <Route
            path="planning-section"
            element={
              <ProtectedRoute permissions={['planning.view', 'planning.manage']}>
                <PlanningSection />
              </ProtectedRoute>
            }
          />

          <Route
            path="enseignants"
            element={
              <ProtectedRoute permissions={['students.list', 'students.listGroups', 'students.listDepartment']}>
                <EnseignantsList />
              </ProtectedRoute>
            }
          />

          <Route
            path="reclamations"
            element={
              <ProtectedRoute permissions={['documents.viewOwn', 'documents.manage']}>
                <ReclamationsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="stages"
            element={
              <ProtectedRoute permissions={['dashboard.view']}>
                <StagesPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="seances"
            element={
              <ProtectedRoute permissions={['planning.view']}>
                <Seances />
              </ProtectedRoute>
            }
          />

          <Route
            path="salles"
            element={
              <ProtectedRoute permissions={['planning.view']}>
                <RoomManagement />
              </ProtectedRoute>
            }
          />

          <Route
            path="mon-compte"
            element={
              <ProtectedRoute permissions={['profile.viewOwn']}>
                <MonCompte />
              </ProtectedRoute>
            }
          />

          <Route
            path="settings"
            element={
              <ProtectedRoute permissions={['dashboard.view']}>
                <Settings />
              </ProtectedRoute>
            }
          />

          <Route
            path="help"
            element={
              <ProtectedRoute permissions={['dashboard.view']}>
                <Help />
              </ProtectedRoute>
            }
          />

          <Route
            path="forms"
            element={
              <ProtectedRoute permissions={['forms.manage']}>
                <FormBuilder />
              </ProtectedRoute>
            }
          />
          <Route
            path="polls"
            element={
              <ProtectedRoute permissions={['polls.manage']}>
                <PollBuilder />
              </ProtectedRoute>
            }
          />
          <Route
            path="forms-fill"
            element={
              <ProtectedRoute permissions={['forms.view']}>
                <FormResponse />
              </ProtectedRoute>
            }
          />
          <Route
            path="polls-vote"
            element={
              <ProtectedRoute permissions={['polls.view']}>
                <PollResponse />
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
