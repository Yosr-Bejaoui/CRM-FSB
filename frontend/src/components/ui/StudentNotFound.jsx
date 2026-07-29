import { AlertCircle } from 'lucide-react';

const StudentNotFound = ({ title = 'Dossier introuvable' }) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-amber-200 bg-amber-50 px-6 py-16 text-center">
    <AlertCircle size={40} className="text-amber-500" />
    <h2 className="mt-4 text-lg font-semibold text-slate-900">{title}</h2>
    <p className="mt-2 max-w-md text-sm text-slate-600">
      Votre profil étudiant n&apos;a pas été trouvé. Contactez le service scolarité pour vérifier votre inscription.
    </p>
  </div>
);

export default StudentNotFound;
