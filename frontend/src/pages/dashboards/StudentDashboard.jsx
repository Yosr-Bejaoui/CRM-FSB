import { Calendar, CalendarOff, GraduationCap, Bell, FileText, Bot } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import Badge from '../../components/ui/Badge';

const StudentDashboard = () => {
  const { user } = useAuth();

  const displayName = user?.prenom || 'Étudiant';
  const niveau = user?.niveau || 'L3';
  const specialite = user?.specialite || 'GL';
  const groupe = user?.groupe || 'GL-31';
  const annee = user?.anneeUniversitaire || '2025-2026';

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Bonjour, ${displayName}`}
        description={`${niveau} · ${specialite} · Groupe ${groupe} · ${annee}`}
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Moyenne générale" value="14.8" subtitle="/ 20" icon={GraduationCap} iconBg="bg-emerald-50" iconColor="text-emerald-600" />
        <StatCard title="Absences" value="3" subtitle="Ce semestre" icon={CalendarOff} iconBg="bg-amber-50" iconColor="text-amber-600" />
        <StatCard title="Crédits validés" value="24" subtitle="/ 30 ECTS" icon={FileText} iconBg="bg-blue-50" iconColor="text-blue-600" />
        <StatCard title="Notifications" value="2" subtitle="Non lues" icon={Bell} iconBg="bg-rose-50" iconColor="text-rose-600" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Prochaines séances</h2>
            <Link to="/planning" className="text-sm font-medium text-blue-600 hover:text-blue-700">Voir l'emploi du temps</Link>
          </div>
          <div className="space-y-3">
            {[
              { course: 'Base de données', type: 'Cours', time: 'Lun 08:30', room: 'Amphi A' },
              { course: 'Java avancé', type: 'TD', time: 'Mar 10:00', room: 'Salle B12' },
              { course: 'Réseaux', type: 'TP', time: 'Mer 14:00', room: 'Labo Info' },
            ].map((session) => (
              <div key={session.course} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50">
                  <Calendar size={18} className="text-blue-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-800">{session.course}</p>
                  <p className="text-xs text-slate-500">{session.time} · {session.room}</p>
                </div>
                <Badge variant="brand">{session.type}</Badge>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Alertes & rappels</h2>
            <Link to="/alerts" className="text-sm font-medium text-blue-600 hover:text-blue-700">Tout voir</Link>
          </div>
          <div className="space-y-3">
            <div className="rounded-xl border border-amber-100 bg-amber-50/50 p-3">
              <p className="text-sm font-medium text-amber-800">Session de rattrapage</p>
              <p className="mt-1 text-xs text-amber-600">Inscriptions ouvertes jusqu'au 15 juin</p>
            </div>
            <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-3">
              <p className="text-sm font-medium text-blue-800">Document manquant</p>
              <p className="mt-1 text-xs text-blue-600">Attestation d'inscription à téléverser</p>
            </div>
          </div>

          <Link
            to="/assistant"
            className="mt-4 flex items-center gap-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 p-4 text-white transition-opacity hover:opacity-90"
          >
            <Bot size={20} />
            <div>
              <p className="text-sm font-medium">Assistant IA</p>
              <p className="text-xs text-blue-100">Posez vos questions administratives</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
