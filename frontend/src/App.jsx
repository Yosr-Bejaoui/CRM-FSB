import { BrowserRouter, Routes, Route } from 'react-router-dom';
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
import AssistantPage from './pages/AssistantPage';
import PlanningDashboard from './pages/Module4/PlanningDashboard';
import AbsencesPage from './pages/AbsencesPage';
import NotesPage from './pages/NotesPage';
import DocumentsPage from './pages/DocumentsPage';
import AlertesPage from './pages/AlertesPage';
import ReclamationsPage from './pages/ReclamationsPage';
import StagesPage from './pages/StagesPage';
import Seances from './pages/Module4/Seances';
import EnseignantsList from './pages/EnseignantsList';
import { NotificationsProvider } from './contexts/NotificationsContext';

function App() {
  return (
    <BrowserRouter>
      <NotificationsProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/app" element={<Layout />}>
            <Route index element={<ProtectedRoute permissions={['dashboard.view']}><Dashboard /></ProtectedRoute>} />
            <Route path="dashboard" element={<ProtectedRoute permissions={['dashboard.view']}><Dashboard /></ProtectedRoute>} />
            <Route path="mon-dossier" element={<ProtectedRoute permissions={['profile.viewOwn']}><MyProfile /></ProtectedRoute>} />
            <Route path="mon-compte" element={<ProtectedRoute permissions={['account.editOwn']}><MonCompte /></ProtectedRoute>} />
            <Route path="students" element={<ProtectedRoute permissions={['students.list', 'students.listGroups', 'students.listDepartment']}><StudentList /></ProtectedRoute>} />
            <Route path="enseignants" element={<ProtectedRoute permissions={['enseignants.manage', 'enseignants.view']}><EnseignantsList /></ProtectedRoute>} />
            <Route path="students/:id" element={<ProtectedRoute permissions={['students.view360']}><StudentProfile360 /></ProtectedRoute>} />
            <Route path="absences" element={<ProtectedRoute permissions={['absences.view', 'absences.viewOwn', 'absences.manage']}><AbsencesPage /></ProtectedRoute>} />
            <Route path="notes" element={<ProtectedRoute permissions={['notes.view', 'notes.viewOwn', 'notes.manage']}><NotesPage /></ProtectedRoute>} />
            <Route path="documents" element={<ProtectedRoute permissions={['documents.manage', 'documents.viewOwn']}><DocumentsPage /></ProtectedRoute>} />
            <Route path="reclamations" element={<ProtectedRoute permissions={['reclamations.manageOwn']}><ReclamationsPage /></ProtectedRoute>} />
            <Route path="stages" element={<ProtectedRoute permissions={['stages.viewOwn']}><StagesPage /></ProtectedRoute>} />
            <Route path="alerts" element={<ProtectedRoute permissions={['alerts.view', 'alerts.viewOwn']}><AlertesPage /></ProtectedRoute>} />
            <Route path="analytics" element={<ProtectedRoute permissions={['analytics.department', 'analytics.direction']}><Analytics /></ProtectedRoute>} />
            <Route path="planning" element={<ProtectedRoute permissions={['planning.view']}><PlanningDashboard /></ProtectedRoute>} />
            <Route path="seances" element={<ProtectedRoute permissions={['seances.manage']}><Seances /></ProtectedRoute>} />
            <Route path="assistant" element={<ProtectedRoute permissions={['assistant.use']}><AssistantPage /></ProtectedRoute>} />
            <Route path="users" element={<ProtectedRoute permissions={['users.manage']}><ComingSoon title="Utilisateurs" /></ProtectedRoute>} />
            <Route path="settings" element={<ComingSoon title="Paramètres" />} />
            <Route path="help" element={<ComingSoon title="Aide" />} />
            <Route path="*" element={<ComingSoon title="Page introuvable" />} />
          </Route>
        </Routes>
      </NotificationsProvider>
    </BrowserRouter>
  );
}

export default App;
