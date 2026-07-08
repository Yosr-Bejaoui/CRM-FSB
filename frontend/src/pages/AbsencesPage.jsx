import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  Filter,
  Save,
  Upload,
  Users,
  XCircle,
  FileText,
  Send,
  Bell,
} from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import Badge from '../components/ui/Badge';
import {
  COURSE_ASSIGNMENTS,
  COURSE_SESSIONS,
  MOCK_ABSENCES,
  MOCK_STUDENTS,
  SESSION_ATTENDANCE,
  TEACHERS,
} from '../data/mockData';
import { useAuth } from '../hooks/useAuth';
import { ROLES } from '../config/roles';
import {
  fetchAbsenceJustifications,
  addAbsenceJustification,
  getJustificationForAbsence,
} from '../data/studentRequestsStore';
import StudentNotFound from '../components/ui/StudentNotFound';

const SUBJECT_LIMIT = 20;
const SEMESTER_LIMIT = 10;

const getStudentNameParts = (name) => {
  const [prenom, ...rest] = name.split(' ');
  return { prenom, nom: rest.join(' ') };
};

const getCurrentStudent = (user) =>
  MOCK_STUDENTS.find((student) => student.id === String(user.id))
  ?? MOCK_STUDENTS.find((student) => student.email === user.email)
  ?? MOCK_STUDENTS.find((student) => {
    const parts = getStudentNameParts(student.name);
    return parts.prenom === user.prenom && parts.nom === user.nom;
  })
  ?? null;

const buildSessions = (attendanceOverrides) =>
  COURSE_SESSIONS.map((session) => {
    const course = COURSE_ASSIGNMENTS.find((item) => item.id === session.courseId);
    const teacher = TEACHERS.find((item) => item.id === course?.teacherId);
    const students = MOCK_STUDENTS.filter((student) => student.group === course?.group);

    return {
      ...session,
      course,
      teacher,
      students,
      attendance: attendanceOverrides[session.id] ?? SESSION_ATTENDANCE[session.id] ?? {},
    };
  }).filter((session) => session.course);

const getAbsenceRows = (sessions) =>
  sessions.flatMap((session) =>
    session.students
      .filter((student) => session.attendance[student.id] === 'absent')
      .map((student) => ({
        id: `${session.id}-${student.id}`,
        sessionId: session.id,
        studentId: student.id,
        studentName: student.name,
        group: session.course.group,
        matiere: session.course.matiere,
        teacherName: `${session.teacher?.prenom ?? ''} ${session.teacher?.nom ?? ''}`.trim(),
        date: session.date,
        hours: session.hours,
        semester: session.course.semester,
        totalHours: session.course.totalHours,
      })),
  );

const getRiskStats = (student, sessions) => {
  const studentCourses = COURSE_ASSIGNMENTS.filter((course) => course.group === student.group);
  const rows = getAbsenceRows(sessions).filter((row) => row.studentId === student.id);

  const bySubject = studentCourses.map((course) => {
    const missed = rows
      .filter((row) => row.matiere === course.matiere)
      .reduce((sum, row) => sum + row.hours, 0);
    const ratio = course.totalHours ? (missed / course.totalHours) * 100 : 0;

    return {
      ...course,
      missed,
      ratio,
      limitHours: (course.totalHours * SUBJECT_LIMIT) / 100,
      status: ratio >= SUBJECT_LIMIT ? 'danger' : ratio >= SUBJECT_LIMIT * 0.75 ? 'warning' : 'success',
    };
  });

  const totalMissed = rows.reduce((sum, row) => sum + row.hours, 0);
  const semesterHours = studentCourses.reduce((sum, course) => sum + course.totalHours, 0);
  const semesterRatio = semesterHours ? (totalMissed / semesterHours) * 100 : 0;

  return {
    bySubject,
    totalMissed,
    semesterHours,
    semesterRatio,
    semesterLimitHours: (semesterHours * SEMESTER_LIMIT) / 100,
    globalStatus: semesterRatio >= SEMESTER_LIMIT ? 'danger' : semesterRatio >= SEMESTER_LIMIT * 0.75 ? 'warning' : 'success',
  };
};

const ProgressBar = ({ value, limit = 100, variant = 'success' }) => {
  const percent = Math.min(100, value);
  const limitPosition = Math.min(100, limit);
  const color = variant === 'danger' ? 'bg-rose-500' : variant === 'warning' ? 'bg-amber-500' : 'bg-emerald-500';

  return (
    <div className="relative h-2 rounded-full bg-slate-100">
      <div className={`h-2 rounded-full ${color}`} style={{ width: `${percent}%` }} />
      <span className="absolute -top-0.75 h-4 w-px bg-slate-500" style={{ left: `${limitPosition}%` }} />
    </div>
  );
};

const StatCard = ({ label, value, icon: Icon, tone = 'slate' }) => {
  const tones = {
    slate: 'border-slate-200 bg-white text-slate-700',
    blue: 'border-blue-100 bg-blue-50 text-blue-700',
    amber: 'border-amber-100 bg-amber-50 text-amber-700',
    rose: 'border-rose-100 bg-rose-50 text-rose-700',
  };

  return (
    <div className={`rounded-xl border p-4 shadow-sm ${tones[tone]}`}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium">{label}</p>
        <Icon size={18} />
      </div>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
    </div>
  );
};

const TeacherAttendance = ({ sessions, onSaveAttendance }) => {
  const { user } = useAuth();
  const teacher = TEACHERS.find((item) => item.nom === user.nom && item.prenom === user.prenom) ?? TEACHERS[1];
  const teacherSessions = sessions.filter((session) => session.course.teacherId === teacher.id);
  const groupedSessions = teacherSessions.reduce((acc, session) => {
    const group = session.course.group;
    if (!acc[group]) acc[group] = [];
    acc[group].push(session);
    return acc;
  }, {});
  const [selectedSessionId, setSelectedSessionId] = useState(teacherSessions[0]?.id ?? '');
  const selectedSession = teacherSessions.find((session) => session.id === selectedSessionId);
  const [draftAttendance, setDraftAttendance] = useState({});

  const activeAttendance = {
    ...(selectedSession?.attendance ?? {}),
    ...(draftAttendance[selectedSessionId] ?? {}),
  };

  const setStatus = (studentId, status) => {
    setDraftAttendance((current) => ({
      ...current,
      [selectedSessionId]: {
        ...(current[selectedSessionId] ?? {}),
        [studentId]: status,
      },
    }));
  };

  const saveSession = () => {
    onSaveAttendance(selectedSessionId, activeAttendance);
    setDraftAttendance((current) => ({ ...current, [selectedSessionId]: {} }));
  };

  if (!selectedSession) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
        Aucune seance affectee a cet enseignant.
      </div>
    );
  }

  const absentCount = selectedSession.students.filter((student) => activeAttendance[student.id] === 'absent').length;

  return (
    <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
      <div className="space-y-3">
        {Object.entries(groupedSessions).map(([group, sessionsForGroup]) => (
          <div key={group} className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="px-1 text-xs font-semibold uppercase tracking-wider text-slate-500">{group}</p>
            <div className="space-y-2">
              {sessionsForGroup.map((session) => (
                <button
                  key={session.id}
                  type="button"
                  onClick={() => setSelectedSessionId(session.id)}
                  className={`w-full rounded-xl border p-4 text-left transition ${
                    selectedSessionId === session.id
                      ? 'border-blue-200 bg-blue-50 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-900">{session.course.matiere}</p>
                      <p className="mt-1 text-sm text-slate-500">{session.course.group} - {session.room}</p>
                    </div>
                    <Badge variant={session.status === 'Validee' ? 'success' : 'warning'}>{session.status}</Badge>
                  </div>
                  <p className="mt-3 text-sm text-slate-600">
                    {new Date(session.date).toLocaleDateString('fr-FR')} - {session.start} a {session.end}
                  </p>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5">
          <div>
            <p className="text-sm font-medium text-blue-700">Saisie par seance</p>
            <h2 className="mt-1 text-lg font-semibold text-slate-900">{selectedSession.course.matiere}</h2>
            <p className="text-sm text-slate-500">
              {selectedSession.course.group} - {selectedSession.hours}h - seuil matiere {SUBJECT_LIMIT}%
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant={absentCount > 0 ? 'warning' : 'success'}>{absentCount} absent(s)</Badge>
            <button
              type="button"
              onClick={saveSession}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
            >
              <Save size={16} />
              Enregistrer
            </button>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {selectedSession.students.map((student) => {
            const status = activeAttendance[student.id] ?? 'present';
            return (
              <div key={student.id} className="grid gap-4 p-4 sm:grid-cols-[1fr_auto] sm:items-center">
                <div>
                  <p className="font-medium text-slate-900">{student.name}</p>
                  <p className="text-sm text-slate-500">{student.email}</p>
                </div>
                <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
                  <button
                    type="button"
                    onClick={() => setStatus(student.id, 'present')}
                    className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium ${
                      status === 'present' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'
                    }`}
                  >
                    <CheckCircle2 size={15} />
                    Present
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatus(student.id, 'absent')}
                    className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium ${
                      status === 'absent' ? 'bg-white text-rose-700 shadow-sm' : 'text-slate-500'
                    }`}
                  >
                    <XCircle size={15} />
                    Absent
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const AdminAbsenceView = ({ sessions }) => {
  const groups = [...new Set(MOCK_STUDENTS.map((student) => student.group))].sort();
  const [selectedGroup, setSelectedGroup] = useState(groups[0] ?? 'GL-31');
  const [selectedSubject, setSelectedSubject] = useState('all');
  const groupStudents = MOCK_STUDENTS.filter((student) => student.group === selectedGroup);
  const groupCourses = COURSE_ASSIGNMENTS.filter((course) => course.group === selectedGroup);
  const subjects = [...new Set(groupCourses.map((course) => course.matiere))];
  const absenceRows = getAbsenceRows(sessions).filter((row) =>
    row.group === selectedGroup && (selectedSubject === 'all' || row.matiere === selectedSubject)
  );

  const riskRows = groupStudents.map((student) => ({
    student,
    stats: getRiskStats(student, sessions),
  }));

  const dangerCount = riskRows.filter((row) =>
    row.stats.globalStatus === 'danger' || row.stats.bySubject.some((subject) => subject.status === 'danger')
  ).length;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-4 lg:grid-cols-[1fr_1fr_auto]">
          <label className="space-y-1">
            <span className="text-xs font-semibold uppercase text-slate-500">Classe</span>
            <select
              value={selectedGroup}
              onChange={(event) => {
                setSelectedGroup(event.target.value);
                setSelectedSubject('all');
              }}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-400"
            >
              {groups.map((group) => <option key={group} value={group}>{group}</option>)}
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-xs font-semibold uppercase text-slate-500">Matiere</span>
            <select
              value={selectedSubject}
              onChange={(event) => setSelectedSubject(event.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-400"
            >
              <option value="all">Toutes les matieres</option>
              {subjects.map((subject) => <option key={subject} value={subject}>{subject}</option>)}
            </select>
          </label>
          <div className="flex items-end">
            <div className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-600">
              <Filter size={16} />
              {absenceRows.length} absence(s)
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Etudiants classe" value={groupStudents.length} icon={Users} />
        <StatCard label="Absences filtrees" value={`${absenceRows.reduce((sum, row) => sum + row.hours, 0)}h`} icon={CalendarDays} tone="amber" />
        <StatCard label="Seuil depasse" value={dangerCount} icon={AlertTriangle} tone={dangerCount ? 'rose' : 'blue'} />
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-5 py-3 text-xs font-semibold uppercase text-slate-500">Etudiant</th>
              <th className="px-5 py-3 text-xs font-semibold uppercase text-slate-500">Total semestre</th>
              <th className="px-5 py-3 text-xs font-semibold uppercase text-slate-500">Matiere critique</th>
              <th className="px-5 py-3 text-xs font-semibold uppercase text-slate-500">Statut</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {riskRows.map(({ student, stats }) => {
              const criticalSubject = [...stats.bySubject].sort((a, b) => b.ratio - a.ratio)[0];
              const danger = stats.globalStatus === 'danger' || criticalSubject?.status === 'danger';
              return (
                <tr key={student.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-4">
                    <p className="font-medium text-slate-900">{student.name}</p>
                    <p className="text-xs text-slate-500">{student.email}</p>
                  </td>
                  <td className="px-5 py-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs text-slate-500">
                        <span>{stats.totalMissed}h / {stats.semesterHours}h</span>
                        <span>{stats.semesterRatio.toFixed(1)}%</span>
                      </div>
                      <ProgressBar value={stats.semesterRatio} limit={SEMESTER_LIMIT} variant={stats.globalStatus} />
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-medium text-slate-700">{criticalSubject?.matiere ?? '-'}</p>
                    <p className="text-xs text-slate-500">
                      {(criticalSubject?.missed ?? 0)}h / {(criticalSubject?.totalHours ?? 0)}h - {(criticalSubject?.ratio ?? 0).toFixed(1)}%
                    </p>
                  </td>
                  <td className="px-5 py-4">
                    <Badge variant={danger ? 'danger' : stats.globalStatus === 'warning' ? 'warning' : 'success'}>
                      {danger ? 'A convoquer' : stats.globalStatus === 'warning' ? 'A surveiller' : 'OK'}
                    </Badge>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const StudentAbsenceView = ({ sessions }) => {
  const { user } = useAuth();
  const student = getCurrentStudent(user);
  const [justifications, setJustifications] = useState([]);

  useEffect(() => {
    if (!student?.id) return;
    fetchAbsenceJustifications(student.id).then(setJustifications);
  }, [student?.id]);

  if (!student) return <StudentNotFound />;

  // Sessions for student's group, grouped by subject
  const myGroupSessions = sessions.filter(s => s.course?.group === student.group);
  const bySubject = {};
  myGroupSessions.forEach(s => {
    const mat = s.course.matiere;
    if (!bySubject[mat]) bySubject[mat] = [];
    bySubject[mat].push(s);
  });

  const stats = getRiskStats(student, sessions);
  const isAtRisk = stats.globalStatus === 'danger' || stats.globalStatus === 'warning';

  return (
    <div className="space-y-6">
      {isAtRisk && (
        <div className={`rounded-xl border p-4 ${stats.globalStatus === 'danger' ? 'border-rose-200 bg-rose-50' : 'border-amber-200 bg-amber-50'}`}>
          <div className="flex items-start gap-3">
            <Bell className={`mt-0.5 ${stats.globalStatus === 'danger' ? 'text-rose-600' : 'text-amber-600'}`} size={20} />
            <div>
              <p className={`font-semibold ${stats.globalStatus === 'danger' ? 'text-rose-900' : 'text-amber-900'}`}>
                {stats.globalStatus === 'danger' ? "Alerte critique — Risque d'élimination" : 'Alerte — Proche du seuil limite'}
              </p>
              <p className={`mt-1 text-sm ${stats.globalStatus === 'danger' ? 'text-rose-700' : 'text-amber-700'}`}>
                {stats.globalStatus === 'danger'
                  ? `Vous avez dépassé le seuil autorisé (${SEMESTER_LIMIT}%). Contactez le service scolarité.`
                  : `Vous êtes à ${stats.semesterRatio.toFixed(1)}% du seuil (${SEMESTER_LIMIT}%). Veillez à justifier vos absences.`}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Total absences semestre" value={`${stats.totalMissed}h`} icon={CalendarDays} tone={stats.globalStatus === 'danger' ? 'rose' : 'blue'} />
        <StatCard label="Seuil autorisé" value={`${stats.semesterLimitHours.toFixed(1)}h`} icon={Eye} />
        <StatCard label="Taux global" value={`${stats.semesterRatio.toFixed(1)}%`} icon={AlertTriangle} tone={stats.globalStatus === 'danger' ? 'rose' : 'amber'} />
      </div>

      {/* Excel-like matrix per subject */}
      <div className="space-y-5">
        {Object.entries(bySubject).map(([matiere, subjectSessions]) => {
          const subjectStat = stats.bySubject.find(s => s.matiere === matiere);
          const absCount = subjectSessions.filter(s => s.attendance[student.id] === 'absent').length;

          return (
            <div key={matiere} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              {/* Subject header bar */}
              <div className={`flex items-center justify-between px-5 py-3 border-b ${
                subjectStat?.status === 'danger' ? 'bg-rose-50 border-rose-200' :
                subjectStat?.status === 'warning' ? 'bg-amber-50 border-amber-200' :
                'bg-slate-50 border-slate-200'
              }`}>
                <div>
                  <h3 className="font-bold text-slate-900">{matiere}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {subjectSessions.length} séance(s) · {absCount} absence(s) · Volume: {subjectStat?.totalHours ?? 0}h
                  </p>
                </div>
                <div className="flex min-w-30 items-center gap-3">
                  <span className={`text-sm font-bold ${
                    subjectStat?.status === 'danger' ? 'text-rose-600' :
                    subjectStat?.status === 'warning' ? 'text-amber-600' : 'text-emerald-600'
                  }`}>{(subjectStat?.ratio ?? 0).toFixed(1)}%</span>
                  <div className="flex-1"><ProgressBar value={subjectStat?.ratio ?? 0} limit={SUBJECT_LIMIT} variant={subjectStat?.status ?? 'success'} /></div>
                </div>
              </div>

              {/* Session matrix */}
              <div className="overflow-x-auto">
                <table className="w-full text-center text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50">
                      <th className="sticky left-0 z-10 min-w-20 border-r border-slate-200 bg-slate-50 px-4 py-2 text-left font-semibold uppercase text-slate-500">—</th>
                      {subjectSessions.map((s, i) => (
                        <th key={s.id} className="min-w-13 px-3 py-2 font-semibold text-slate-600">
                          <div>S{i + 1}</div>
                          <div className="text-[10px] font-normal text-slate-400">
                            {new Date(s.date).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })}
                          </div>
                        </th>
                      ))}
                      <th className="min-w-15 px-3 py-2 font-semibold text-slate-500">
                        <div>Abs</div>
                        <div className="text-[10px] font-normal text-slate-400">{subjectSessions.length}</div>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="bg-blue-50/30">
                      <td className="sticky left-0 z-10 bg-blue-50 px-4 py-3 text-left font-semibold text-slate-800 border-r border-slate-200 text-xs">
                        {student.name}
                      </td>
                      {subjectSessions.map(s => {
                        const isAbsent = s.attendance[student.id] === 'absent';
                        const absRow = getAbsenceRows([s]).find(r => r.studentId === student.id);
                        const hasJustif = absRow && justifications.some(j =>
                          j.absenceId === absRow.id || (j.date === absRow.date && j.matiere === absRow.matiere)
                        );
                        return (
                          <td key={s.id} className="px-1 py-2">
                            {isAbsent ? (
                              <div className="flex flex-col items-center gap-0.5">
                                <span className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                                  hasJustif ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'
                                }`}>
                                  {hasJustif ? '!' : 'A'}
                                </span>
                                {!hasJustif && absRow && (
                                  <label className="cursor-pointer text-[9px] text-slate-400 hover:text-blue-600">
                                    <Upload size={9} className="inline" />
                                    <input type="file" className="hidden" accept=".pdf,.jpg,.jpeg,.png"
                                      onChange={async (e) => {
                                        const file = e.target.files?.[0];
                                        if (!file) return;
                                        const entry = await addAbsenceJustification({
                                          studentId: student.id, absenceId: absRow.id,
                                          date: absRow.date, matiere: absRow.matiere,
                                          fileName: file.name, uploadedAt: new Date().toISOString(), status: 'En attente',
                                        });
                                        setJustifications(prev => [entry, ...prev.filter(j => j.absenceId !== absRow.id)]);
                                        e.target.value = '';
                                      }}
                                    />
                                  </label>
                                )}
                              </div>
                            ) : (
                              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-emerald-50 text-xs font-bold text-emerald-700">P</span>
                            )}
                          </td>
                        );
                      })}
                      <td className="px-2 py-3 font-bold text-rose-600">{absCount}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="flex gap-4 border-t border-slate-100 bg-slate-50 px-4 py-1.5 text-[10px] text-slate-400">
                <span><span className="mr-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-700">P</span>Présent</span>
                <span><span className="mr-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-rose-100 font-bold text-rose-700">A</span>Absent</span>
                <span><span className="mr-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-amber-100 font-bold text-amber-700">!</span>Justifié (en attente)</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const AbsencesPage = () => {
  const { role } = useAuth();
  const [attendanceOverrides, setAttendanceOverrides] = useState({});
  const sessions = useMemo(() => buildSessions(attendanceOverrides), [attendanceOverrides]);

  const saveAttendance = (sessionId, attendance) => {
    setAttendanceOverrides((current) => ({
      ...current,
      [sessionId]: attendance,
    }));
  };

  const isTeacher = role === 'ENSEIGNANT';
  const isStudent = role === 'ETUDIANT';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Absences"
        description="Saisie par seance, suivi par classe et controle des seuils horaires."
        actions={
          <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 shadow-sm">
            <ClipboardCheck size={16} />
            20% matiere / 10% semestre
          </div>
        }
      />

      {isTeacher && <TeacherAttendance sessions={sessions} onSaveAttendance={saveAttendance} />}
      {isStudent && <StudentAbsenceView sessions={sessions} />}
      {!isTeacher && !isStudent && <AdminAbsenceView sessions={sessions} />}
    </div>
  );
};

export default AbsencesPage;
