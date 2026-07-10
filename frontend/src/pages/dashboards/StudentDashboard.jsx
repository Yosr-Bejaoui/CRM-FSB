import { useEffect, useMemo, useState } from 'react';
import { Calendar, Bell, ChevronRight, Award, Clock, CalendarOff, FileText, MessageSquareWarning, BriefcaseBusiness } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useStudent } from '../../hooks/useStudent';
import { MOCK_NOTES, FSB_CAMPUS_ROOMS, MOCK_SCHEDULES } from '../../data/mockData';
import { useApi } from '../../hooks/useApi';
import { useNotifications } from '../../contexts/NotificationsContext';
import { filterAlertsForUser } from '../../utils/alertFilters';

const isSameDay = (d1, d2) =>
  d1.getFullYear() === d2.getFullYear() &&
  d1.getMonth() === d2.getMonth() &&
  d1.getDate() === d2.getDate();

const formatDuration = (startTime, endTime) => {
  const start = new Date(startTime);
  const end = new Date(endTime);
  const minutes = Math.max(0, Math.round((end - start) / (1000 * 60)));
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h > 0 && m > 0) return `${h}h${String(m).padStart(2, '0')}`;
  if (h > 0) return `${h}h`;
  return `${m} min`;
};

const StudentDashboard = () => {
  const { user, role } = useAuth();
  const { student } = useStudent();
  const api = useApi();
  const { alerts } = useNotifications();
  const myAlerts = filterAlertsForUser(alerts, role, user).slice(0, 3);
  const [todaySessions, setTodaySessions] = useState([]);
  const [planningLoading, setPlanningLoading] = useState(true);
  const studentId = student?.id;
  const notes = MOCK_NOTES[studentId] ?? [];

  const roomsById = useMemo(
    () => new Map(FSB_CAMPUS_ROOMS.map((room) => [room.id, room.name])),
    []
  );

  useEffect(() => {
    const fetchTodaySessions = async () => {
      if (!student?.group) {
        setTodaySessions([]);
        setPlanningLoading(false);
        return;
      }

      setPlanningLoading(true);
      try {
        let payload = [];
        try {
          payload = await api.get('/api/schedules');
        } catch {
          payload = MOCK_SCHEDULES;
        }
        const rows = Array.isArray(payload) ? payload : [];
        const now = new Date();

        const mapped = rows
          .filter((s) => s.group === student.group && s.startTime && s.endTime)
          .map((s) => {
            const roomName = s.room?.name || roomsById.get(s.roomId) || 'N/A';
            return {
              id: s._id || `${s.title}-${s.startTime}`,
              course: s.title,
              type: s.type,
              time: new Date(s.startTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
              duration: formatDuration(s.startTime, s.endTime),
              room: roomName,
              startTime: s.startTime,
            };
          })
          .filter((s) => isSameDay(new Date(s.startTime), now))
          .sort((a, b) => new Date(a.startTime) - new Date(b.startTime));

        setTodaySessions(mapped);
      } catch {
        setTodaySessions([]);
      } finally {
        setPlanningLoading(false);
      }
    };

    fetchTodaySessions();
  }, [roomsById, student?.group]);

  const moyenneGen = notes.length ? (notes.reduce((acc, n) => acc + n.moyenne, 0) / notes.length).toFixed(1) : '0';
  const creditsVal = notes.reduce((acc, n) => acc + (n.moyenne >= 10 ? n.credits : 0), 0);
  const totalCredits = notes.reduce((acc, n) => acc + n.credits, 0);
  const now = new Date();
  const nextSession = todaySessions.find((s) => new Date(s.startTime) > now);
  
  return (
    <div className="min-h-full space-y-8 pb-12 bg-slate-50">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">Espace étudiant</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">Bonjour, {user.prenom}</h1>
          <p className="mt-2 text-slate-500">
            {student?.niveau} · {student?.specialite} (Gr. {student?.group}) · {user.anneeUniversitaire}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Moyenne</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{moyenneGen}/20</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Crédits</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{creditsVal}/{totalCredits || 30}</p>
          </div>
          <div className="col-span-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm md:col-span-1">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Aujourd'hui</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{todaySessions.length}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-8">
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
                  <Calendar className="text-blue-600" /> Mon planning du jour
                </h2>
                <p className="mt-1 text-sm text-slate-500">Consulte les séances prévues pour aujourd'hui.</p>
              </div>
              <Link to="/app/planning" className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700">
                Voir la semaine <ChevronRight size={16} />
              </Link>
            </div>

            <div className="mb-6 rounded-2xl border border-blue-100 bg-blue-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">Prochaine séance</p>
              {nextSession ? (
                <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-blue-900">
                  <span className="font-semibold">{nextSession.course}</span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-xs font-medium text-blue-700">{nextSession.time}</span>
                  <span className="text-blue-700">{nextSession.room}</span>
                </div>
              ) : (
                <p className="mt-2 text-sm text-blue-800">Aucune autre séance prévue pour aujourd'hui.</p>
              )}
            </div>

            <div className="space-y-4">
              {planningLoading ? (
                <p className="text-sm text-slate-500">Chargement de vos séances du jour...</p>
              ) : todaySessions.length === 0 ? (
                <p className="text-sm text-slate-500">Aucune séance planifiée pour aujourd'hui.</p>
              ) : (
                todaySessions.map((session) => (
                  <div key={session.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-5 transition-shadow hover:shadow-sm">
                    <div className="mb-2 flex flex-wrap items-start justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-700">
                        <Clock size={12} /> {session.time} ({session.duration})
                      </span>
                      <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-500">{session.type}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900">{session.course}</h3>
                    <p className="mt-1 text-sm text-slate-500">{session.room}</p>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5">
              <h2 className="text-xl font-bold text-slate-900">Mes services rapides</h2>
              <p className="mt-1 text-sm text-slate-500">Acces direct aux actions les plus frequentes.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { label: 'Verifier mes absences', path: '/app/absences', icon: CalendarOff, tone: 'text-rose-600 bg-rose-50' },
                { label: 'Demander un document', path: '/app/documents', icon: FileText, tone: 'text-blue-600 bg-blue-50' },
                { label: 'Faire une réclamation', path: '/app/reclamations', icon: MessageSquareWarning, tone: 'text-amber-600 bg-amber-50' },
                { label: 'Consulter les stages', path: '/app/stages', icon: BriefcaseBusiness, tone: 'text-emerald-600 bg-emerald-50' },
              ].map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className="flex items-center gap-3 rounded-2xl border border-slate-200 p-4 text-sm font-semibold text-slate-800 transition hover:border-blue-200 hover:bg-slate-50"
                >
                  <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.tone}`}>
                    <item.icon size={18} />
                  </span>
                  <span className="flex-1">{item.label}</span>
                  <ChevronRight size={16} className="text-slate-400" />
                </Link>
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-8">
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
                <Bell className="text-rose-600" /> Notifications
              </h2>
              <Link to="/app/alerts" className="text-sm font-semibold text-blue-600 hover:text-blue-700">
                Voir tout
              </Link>
            </div>
            <div className="space-y-3">
              {myAlerts.length === 0 ? (
                <p className="text-sm text-slate-500">Aucune notification pour le moment.</p>
              ) : (
                myAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className={`rounded-2xl border p-4 ${
                      alert.type === 'danger'
                        ? 'border-rose-100 bg-rose-50'
                        : alert.type === 'warning'
                          ? 'border-amber-100 bg-amber-50'
                          : 'border-blue-100 bg-blue-50'
                    }`}
                  >
                    <h3 className="font-semibold text-slate-900">{alert.title}</h3>
                    <p className="mt-1 text-sm text-slate-700">{alert.message}</p>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-slate-900">
              <Award className="text-yellow-600" /> Mes performances
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {notes.slice(0, 4).map((note) => (
                <div key={note.matiere} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs text-slate-500 truncate">{note.matiere}</p>
                  <div className="mt-2 flex items-end gap-1">
                    <span className={`text-2xl font-bold ${note.moyenne >= 10 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {note.moyenne}
                    </span>
                    <span className="mb-1 text-xs text-slate-500">/20</span>
                  </div>
                </div>
              ))}
            </div>
            <Link to="/app/notes" className="mt-5 block rounded-xl bg-slate-900 px-4 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-slate-800">
              Voir le bulletin complet
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
