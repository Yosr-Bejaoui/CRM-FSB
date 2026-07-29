import { Construction } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';

const MODULE_INFO = {
  Absences: 'Module 2 — Gestion des absences (cours, TD, TP) et statistiques de présence',
  Notes: 'Module 2 — Historique académique, notes, sessions et rattrapages',
  Documents: 'Module 2 — Attestations, relevés, conventions et documents PFE',
  Alertes: 'Module 7 — Notifications et alertes automatiques',
  'Emploi du temps': 'Module 4 — Planning, salles et détection de conflits',
  'Assistant IA': 'Module 9 — Chatbot universitaire intelligent (RAG)',
  Utilisateurs: 'Module 1 — Gestion des comptes, rôles et permissions',
};

const ComingSoon = ({ title = 'Module' }) => (
  <div className="flex min-h-[60vh] flex-col items-center justify-center">
    <div className="w-full max-w-lg rounded-2xl border border-slate-200/80 bg-white p-10 text-center shadow-sm">
      <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100">
        <Construction className="text-slate-400" size={28} />
      </div>
      <PageHeader
        title={title}
        description={MODULE_INFO[title] || 'Ce module est en cours de développement.'}
      />
      <p className="mt-4 text-xs text-slate-400">Disponible dans une prochaine version</p>
    </div>
  </div>
);

export default ComingSoon;
