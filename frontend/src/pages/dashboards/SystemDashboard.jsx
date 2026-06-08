import AdministrationDashboard from './AdministrationDashboard';

const SystemDashboard = () => (
  <div className="space-y-4">
    <div className="rounded-xl border border-violet-200 bg-violet-50 px-4 py-3 text-sm text-violet-800">
      Mode administrateur système — accès complet à tous les modules et utilisateurs.
    </div>
    <AdministrationDashboard />
  </div>
);

export default SystemDashboard;
