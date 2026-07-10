import { Users, CalendarOff, BookOpen, Clock, CheckCircle2, ChevronRight, ClipboardList, Calendar, Edit3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { MOCK_STUDENTS, MOCK_ABSENCES, TEACHERS, COURSE_ASSIGNMENTS, COURSE_SESSIONS } from '../../data/mockData';

const TeacherDashboard = () => {
  const { user } = useAuth();
  const teacher = TEACHERS.find(t => t.nom === user.nom && t.prenom === user.prenom) ?? TEACHERS[1];
  
  // Courses assigned to this teacher
  const myCourses = COURSE_ASSIGNMENTS.filter(c => c.teacherId === teacher.id);
  const myGroups = [...new Set(myCourses.map(c => c.group))];
  const students = MOCK_STUDENTS.filter(s => myGroups.includes(s.group));

  // Upcoming sessions for this teacher's courses
  const myCourseIds = myCourses.map(c => c.id);
  const mySessions = COURSE_SESSIONS
    .filter(s => myCourseIds.includes(s.courseId))
    .map(s => {
      const course = myCourses.find(c => c.id === s.courseId);
      return { ...s, matiere: course?.matiere, group: course?.group, type: course?.type };
    })
    .sort((a, b) => `${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`));

  // Absences stats per group
  const absStats = myGroups.map(group => {
    const groupStudentIds = MOCK_STUDENTS.filter(s => s.group === group).map(s => s.id);
    const totalAbs = groupStudentIds.reduce((sum, id) => {
      return sum + (MOCK_ABSENCES[id]?.length ?? 0);
    }, 0);
    const unjustified = groupStudentIds.reduce((sum, id) => {
      return sum + (MOCK_ABSENCES[id]?.filter(a => !a.justifie)?.length ?? 0);
    }, 0);
    return { group, totalAbs, unjustified };
  });

  return (
    <div className="min-h-full space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Espace Enseignant</h1>
          <p className="mt-2 text-slate-500 text-lg">{teacher.grade} {user.prenom} {user.nom} — {user.departement}</p>
        </div>
        <div className="flex gap-3">
          <Link to="/app/planning" className="rounded-full bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-slate-800 transition-colors">
            Mon Emploi du Temps
          </Link>
        </div>
      </div>

      {/* Quick Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link to="/app/notes" className="group rounded-2xl bg-linear-to-br from-emerald-500 to-emerald-700 p-6 text-white shadow-md hover:shadow-lg transition-all hover:scale-[1.02]">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2.5 bg-white/20 rounded-xl"><Edit3 size={22} /></div>
            <h3 className="text-lg font-bold">Saisie des Notes</h3>
          </div>
          <p className="text-sm text-emerald-100 mb-4">Remplir la feuille de notes par matière et par classe.</p>
          <div className="flex items-center gap-1 text-sm font-semibold text-emerald-100 group-hover:text-white">
            Ouvrir <ChevronRight size={16} />
          </div>
        </Link>

        <Link to="/app/absences" className="group rounded-2xl bg-linear-to-br from-blue-500 to-blue-700 p-6 text-white shadow-md hover:shadow-lg transition-all hover:scale-[1.02]">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2.5 bg-white/20 rounded-xl"><ClipboardList size={22} /></div>
            <h3 className="text-lg font-bold">Saisie des Absences</h3>
          </div>
          <p className="text-sm text-blue-100 mb-4">Marquer les présences par séance et par classe.</p>
          <div className="flex items-center gap-1 text-sm font-semibold text-blue-100 group-hover:text-white">
            Ouvrir <ChevronRight size={16} />
          </div>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Column 1: Prochaines Séances */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="flex items-center gap-2 mb-1">
            <Clock size={18} className="text-slate-400" />
            <h2 className="text-lg font-bold text-slate-800">Prochaines Séances</h2>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Matière</th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Groupe</th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Date</th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Horaire</th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Salle</th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {mySessions.map(session => (
                  <tr key={session.id} className="hover:bg-slate-50/50">
                    <td className="px-5 py-3 font-medium text-slate-900">{session.matiere}</td>
                    <td className="px-5 py-3">
                      <span className="inline-flex rounded-md bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">{session.group}</span>
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      {new Date(session.date).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}
                    </td>
                    <td className="px-5 py-3 text-slate-600">{session.start} – {session.end}</td>
                    <td className="px-5 py-3 text-slate-600">{session.room}</td>
                    <td className="px-5 py-3">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                        session.status === 'Validee' ? 'bg-emerald-50 text-emerald-700' :
                        session.status === 'Ouverte' ? 'bg-blue-50 text-blue-700' :
                        'bg-amber-50 text-amber-700'
                      }`}>{session.status}</span>
                    </td>
                  </tr>
                ))}
                {mySessions.length === 0 && (
                  <tr><td colSpan="6" className="px-5 py-8 text-center text-slate-500">Aucune séance programmée.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Column 2: Mes Groupes + Stats */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2 mb-1">
            <Users size={18} className="text-slate-400" />
            <h2 className="text-lg font-bold text-slate-800">Mes Groupes</h2>
          </div>
          
          {myGroups.map((group) => {
            const stats = absStats.find(a => a.group === group);
            const groupStudents = students.filter(s => s.group === group);
            return (
              <Link key={group} to={`/app/students?group=${group}`} className="rounded-2xl bg-white p-5 shadow-sm border border-slate-200 hover:shadow-md hover:border-blue-300 transition-all">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-blue-50 rounded-xl text-blue-600"><Users size={18}/></div>
                    <div>
                      <h3 className="font-bold text-slate-900">{group}</h3>
                      <p className="text-xs text-slate-500">{groupStudents.length} étudiants</p>
                    </div>
                  </div>
                  <ChevronRight className="text-slate-300" size={18} />
                </div>
                <div className="flex gap-3">
                  <div className="flex-1 rounded-lg bg-slate-50 px-3 py-2 text-center">
                    <p className="text-lg font-bold text-slate-800">{stats?.totalAbs ?? 0}</p>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wide">Absences</p>
                  </div>
                  <div className="flex-1 rounded-lg bg-rose-50 px-3 py-2 text-center">
                    <p className="text-lg font-bold text-rose-600">{stats?.unjustified ?? 0}</p>
                    <p className="text-[10px] text-rose-500 uppercase tracking-wide">Non justifiées</p>
                  </div>
                </div>
              </Link>
            );
          })}

          {/* Mes Matières */}
          <div className="mt-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
              <BookOpen size={16} className="text-slate-400" /> Mes Matières
            </h3>
            <div className="space-y-2">
              {myCourses.map(course => (
                <div key={course.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                  <div>
                    <p className="text-sm font-medium text-slate-800">{course.matiere}</p>
                    <p className="text-xs text-slate-500">{course.group} · {course.type}</p>
                  </div>
                  <span className="text-xs text-slate-400">{course.weeklyHours}h/sem</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default TeacherDashboard;
