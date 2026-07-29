import { useAuth } from '../hooks/useAuth';
import { ROLES } from '../config/roles';
import StudentDashboard from './dashboards/StudentDashboard';
import TeacherDashboard from './dashboards/TeacherDashboard';
import AdministrationDashboard from './dashboards/AdministrationDashboard';
import DepartmentDashboard from './dashboards/DepartmentDashboard';
import DirectionDashboard from './dashboards/DirectionDashboard';
import SystemDashboard from './dashboards/SystemDashboard';
import CandidateDashboard from './dashboards/CandidateDashboard';
import PartnerDashboard from './dashboards/PartnerDashboard';

const dashboards = {
  [ROLES.ETUDIANT]: StudentDashboard,
  [ROLES.ENSEIGNANT]: TeacherDashboard,
  [ROLES.AGENT_ADMINISTRATIF]: AdministrationDashboard,
  [ROLES.CHEF_DEPARTEMENT]: DepartmentDashboard,
  [ROLES.DIRECTION]: DirectionDashboard,
  [ROLES.ADMIN]: SystemDashboard,
  [ROLES.CANDIDAT]: CandidateDashboard,
  [ROLES.PARTENAIRE]: PartnerDashboard,
};

const Dashboard = () => {
  const { role } = useAuth();
  const Component = dashboards[role] ?? AdministrationDashboard;
  return <Component />;
};

export default Dashboard;
