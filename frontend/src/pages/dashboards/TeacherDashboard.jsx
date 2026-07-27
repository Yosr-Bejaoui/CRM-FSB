import { Users, CalendarOff, GraduationCap, Calendar, Clock, MapPin, ChevronRight, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import Badge from '../../components/ui/Badge';

const TeacherDashboard = () => {
  const { user } = useAuth();

  const weeklySchedule = [
    { day: 'Lundi', sessions: [
      { time: '08:30 - 10:00', module: 'Base de données', type: 'Cours', room: 'Amphi A', group: 'GL-31' },
      { time: '10:15 - 12:15', module: 'Java avancé', type: 'TD', room: 'Salle B12', group: 'GL-32' },
      { time: '14:00 - 16:00', module: 'Réseaux', type: 'TP', room: 'Labo Info', group: 'GL-33' },
    ]},
    { day: 'Mardi', sessions: [
      { time: '08:30 - 10:00', module: 'Web Development', type: 'Cours', room: 'Amphi B', group: 'GL-31' },
      { time: '14:00 - 16:00', module: 'Base de données', type: 'TP', room: 'Labo Info', group: 'GL-32' },
    ]},
    { day: 'Mercredi', sessions: [
      { time: '10:15 - 12:15', module: 'Java avancé', type: 'TD', room: 'Salle B12', group: 'GL-31' },
      { time: '14:00 - 16:00', module: 'Réseaux', type: 'Cours', room: 'Amphi A', group: 'GL-33' },
    ]},
    { day: 'Jeudi', sessions: [
      { time: '08:30 - 10:00', module: 'Base de données', type: 'Cours', room: 'Amphi A', group: 'GL-32' },
      { time: '10:15 - 12:15', module: 'Web Development', type: 'TP', room: 'Labo Info', group: 'GL-31' },
    ]},
    { day: 'Vendredi', sessions: [
      { time: '14:00 - 16:00', module: 'Java avancé', type: 'Cours', room: 'Amphi B', group: 'GL-33' },
    ]},
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Bonjour, Dr. ${user?.nom || 'Enseignant'}`}
        description={`${user?.grade || 'Professeur'} · Département ${user?.departement || 'Informatique'}`}
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Groupes assignés" value="3" icon={Users} iconBg="bg-blue-50" iconColor="text-blue-600" />
        <StatCard title="Séances cette semaine" value="8" icon={Calendar} iconBg="bg-violet-50" iconColor="text-violet-600" />
        <StatCard title="Absences à valider" value="5" change="urgent" trend="up" icon={CalendarOff} iconBg="bg-amber-50" iconColor="text-amber-600" />
        <StatCard title="Notes à saisir" value="2" icon={GraduationCap} iconBg="bg-emerald-50" iconColor="text-emerald-600" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Actions rapides</h2>
          </div>
          <div className="space-y-3">
            <Link
              to="/notes"
              className="flex items-center justify-between rounded-xl border border-slate-200 p-4 hover:bg-blue-50 hover:border-blue-200 transition-colors group"
            >
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-emerald-50 p-2">
                  <GraduationCap size={20} className="text-emerald-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-900">Saisir les notes</p>
                  <p className="text-xs text-slate-500">Gestion par groupe</p>
                </div>
              </div>
              <ArrowRight size={16} className="text-slate-400 group-hover:text-blue-600" />
            </Link>
            <Link
              to="/absences"
              className="flex items-center justify-between rounded-xl border border-slate-200 p-4 hover:bg-amber-50 hover:border-amber-200 transition-colors group"
            >
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-amber-50 p-2">
                  <CalendarOff size={20} className="text-amber-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-900">Gérer les absences</p>
                  <p className="text-xs text-slate-500">Suivi par groupe</p>
                </div>
              </div>
              <ArrowRight size={16} className="text-slate-400 group-hover:text-amber-600" />
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-6 py-4">
            <h2 className="text-base font-semibold text-slate-900">Mon emploi du temps</h2>
          </div>
          <div className="p-4 space-y-3">
            {[
              { time: '08:30 - 10:00', module: 'Base de données', type: 'Cours', room: 'Amphi A', group: 'GL-31' },
              { time: '10:15 - 12:15', module: 'Java avancé', type: 'TD', room: 'Salle B12', group: 'GL-32' },
            ].map((session) => (
              <div key={session.time} className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                <div className="flex items-center gap-2 text-slate-600">
                  <Clock size={16} />
                  <span className="text-sm font-medium">{session.time.split(' - ')[0]}</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-800">{session.module}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <MapPin size={12} />
                      {session.room}
                    </span>
                    <Badge variant="brand">{session.type}</Badge>
                    <Badge variant="neutral">Groupe {session.group}</Badge>
                  </div>
                </div>
              </div>
            ))}
            <Link to="/planning" className="block text-center text-sm font-medium text-blue-600 hover:text-blue-700 mt-2">
              Voir l'emploi du temps complet
            </Link>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900">Emploi du temps hebdomadaire</h2>
        </div>
        <div className="p-6 space-y-4">
          {weeklySchedule.map((day) => (
            <div key={day.day} className="border border-slate-200 rounded-xl overflow-hidden">
              <div className="bg-slate-50 px-4 py-2 border-b border-slate-200">
                <h3 className="font-medium text-slate-900">{day.day}</h3>
              </div>
              <div className="divide-y divide-slate-100">
                {day.sessions.map((session, idx) => (
                  <div key={idx} className="flex items-center gap-4 p-4 hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-2 text-slate-600">
                      <Clock size={16} />
                      <span className="text-sm font-medium">{session.time}</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-900">{session.module}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs text-slate-500 flex items-center gap-1">
                          <MapPin size={12} />
                          {session.room}
                        </span>
                        <Badge variant="brand">{session.type}</Badge>
                        <Badge variant="neutral">Groupe {session.group}</Badge>
                      </div>
                    </div>
                    <ChevronRight size={16} className="text-slate-400" />
                  </div>
                ))}
                {day.sessions.length === 0 && (
                  <div className="p-4 text-center text-sm text-slate-500">Aucune séance prévue</div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
