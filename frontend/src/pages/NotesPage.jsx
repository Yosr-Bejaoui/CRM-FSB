import { useState, useEffect, useMemo } from 'react';
import { GraduationCap, Save, CheckCircle } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import Badge from '../components/ui/Badge';
import { MOCK_STUDENTS, MOCK_NOTES, TEACHERS, COURSE_ASSIGNMENTS } from '../data/mockData';
import { useAuth } from '../hooks/useAuth';
import { useApi } from '../hooks/useApi';
import { ROLES } from '../config/roles';

const TeacherNotesView = () => {
  const { user } = useAuth();
  const teacher = TEACHERS.find(t => t.nom === user.nom && t.prenom === user.prenom) ?? TEACHERS[1];
  
  // Find courses assigned to this teacher
  const myCourses = COURSE_ASSIGNMENTS.filter(c => c.teacherId === teacher.id);
  const [selectedCourseId, setSelectedCourseId] = useState(myCourses[0]?.id ?? '');
  
  const selectedCourse = myCourses.find(c => c.id === selectedCourseId);
  const studentsInGroup = MOCK_STUDENTS.filter(s => s.group === selectedCourse?.group);

  const [draftNotes, setDraftNotes] = useState({});
  const [saved, setSaved] = useState(false);

  // Initialize draft notes from MOCK_NOTES if they exist
  useEffect(() => {
    if (!selectedCourse) return;
    const initialNotes = {};
    studentsInGroup.forEach(student => {
      const studentNotes = MOCK_NOTES[student.id] || [];
      const noteForThisSubject = studentNotes.find(n => n.matiere === selectedCourse.matiere);
      initialNotes[student.id] = {
        cc: noteForThisSubject?.cc ?? '',
        tp: noteForThisSubject?.tp ?? '',
        examen: noteForThisSubject?.examen ?? ''
      };
    });
    setDraftNotes(initialNotes);
    setSaved(false);
  }, [selectedCourseId, studentsInGroup, selectedCourse]);

  const handleNoteChange = (studentId, field, value) => {
    setDraftNotes(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [field]: value
      }
    }));
    setSaved(false);
  };

  const calculateMoyenne = (studentId) => {
    const notes = draftNotes[studentId];
    if (!notes) return '—';
    const cc = parseFloat(notes.cc) || 0;
    const tp = parseFloat(notes.tp) || 0;
    const ex = parseFloat(notes.examen) || 0;
    
    // Example formula: 20% CC, 20% TP, 60% Examen
    let result = 0;
    if (notes.tp !== '') {
      result = (cc * 0.2) + (tp * 0.2) + (ex * 0.6);
    } else {
      result = (cc * 0.3) + (ex * 0.7); // if no TP
    }
    return result.toFixed(2);
  };

  const handleSave = () => {
    // In a real app, send to API. For mock, just show success.
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Saisie des Notes"
        description="Remplissez la feuille de notes par classe et par matière."
        actions={
          <button 
            onClick={handleSave}
            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-emerald-700"
          >
            {saved ? <CheckCircle size={16} /> : <Save size={16} />}
            {saved ? 'Enregistré' : 'Enregistrer'}
          </button>
        }
      />

      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:flex-row md:items-center">
        <label className="text-sm font-medium text-slate-700">Matière / Classe :</label>
        <select
          value={selectedCourseId}
          onChange={(e) => setSelectedCourseId(e.target.value)}
          className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm outline-none focus:border-blue-500"
        >
          {myCourses.map(c => (
            <option key={c.id} value={c.id}>{c.matiere} — {c.group}</option>
          ))}
        </select>
        {selectedCourse && (
          <div className="rounded-lg bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-700">
            {studentsInGroup.length} étudiants
          </div>
        )}
      </div>

      {selectedCourse ? (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Étudiant</th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 w-32">Contr. Continu</th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 w-32">Travaux Prat.</th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 w-32">Examen</th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 w-24">Moyenne</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {studentsInGroup.map(student => (
                <tr key={student.id} className="hover:bg-slate-50/50">
                  <td className="px-5 py-3">
                    <p className="font-medium text-slate-900">{student.name}</p>
                    <p className="text-xs text-slate-500">{student.cin}</p>
                  </td>
                  <td className="px-5 py-3">
                    <input
                      type="number"
                      min="0" max="20" step="0.25"
                      value={draftNotes[student.id]?.cc ?? ''}
                      onChange={(e) => handleNoteChange(student.id, 'cc', e.target.value)}
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm outline-none focus:border-blue-500"
                    />
                  </td>
                  <td className="px-5 py-3">
                    <input
                      type="number"
                      min="0" max="20" step="0.25"
                      value={draftNotes[student.id]?.tp ?? ''}
                      onChange={(e) => handleNoteChange(student.id, 'tp', e.target.value)}
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm outline-none focus:border-blue-500"
                    />
                  </td>
                  <td className="px-5 py-3">
                    <input
                      type="number"
                      min="0" max="20" step="0.25"
                      value={draftNotes[student.id]?.examen ?? ''}
                      onChange={(e) => handleNoteChange(student.id, 'examen', e.target.value)}
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm outline-none focus:border-blue-500"
                    />
                  </td>
                  <td className="px-5 py-3">
                    <span className="font-bold text-slate-700">{calculateMoyenne(student.id)}</span>
                  </td>
                </tr>
              ))}
              {studentsInGroup.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-5 py-8 text-center text-slate-500">Aucun étudiant dans ce groupe.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white py-12 text-center text-slate-500">
          Aucune matière ne vous est affectée.
        </div>
      )}
    </div>
  );
};

const StudentNotesView = () => {
  const { role, user } = useAuth();
  const [selectedStudentId, setSelectedStudentId] = useState('1');
  const [selectedSemester, setSelectedSemester] = useState('S2');

  let students = MOCK_STUDENTS;
  if (role === ROLES.ETUDIANT) {
    students = MOCK_STUDENTS.filter(
      (s) => s.id === String(user.id) || s.name === `${user.prenom} ${user.nom}`
    );
  }

  const currentStudent = students.find((s) => s.id === selectedStudentId) ?? students[0];
  const [apiNotes, setApiNotes] = useState([]);
  const api = useApi();

  useEffect(() => {
    if (!currentStudent) return;
    const fetchNotes = async () => {
      try {
        const res = await api.get(`/api/notes?studentId=${currentStudent.id}`);
        if (Array.isArray(res) && res.length > 0) {
          setApiNotes(res);
        } else {
          setApiNotes(MOCK_NOTES[currentStudent.id] ?? []);
        }
      } catch {
        setApiNotes(MOCK_NOTES[currentStudent.id] ?? []);
      }
    };
    fetchNotes();
  }, [currentStudent?.id]);

  const availableSemesters = useMemo(() => {
    const semestres = [...new Set(apiNotes.map((n) => n.semestre ?? 'S2'))].sort().reverse();
    return semestres.length ? semestres : ['S2'];
  }, [apiNotes]);

  useEffect(() => {
    if (!availableSemesters.includes(selectedSemester)) {
      setSelectedSemester(availableSemesters[0]);
    }
  }, [availableSemesters, selectedSemester]);

  const notes = apiNotes.filter((n) => (n.semestre ?? 'S2') === selectedSemester);

  const moyenneGen = notes.length
    ? (notes.reduce((acc, n) => acc + n.moyenne, 0) / notes.length).toFixed(2)
    : '—';

  const creditsValides = notes.reduce((acc, n) => acc + (n.moyenne >= 10 ? n.credits : 0), 0);
  const totalCredits = notes.reduce((acc, n) => acc + n.credits, 0);
  const semestreValide = parseFloat(moyenneGen) >= 10 && creditsValides >= totalCredits * 0.8;
  const compensable = parseFloat(moyenneGen) >= 8 && parseFloat(moyenneGen) < 10 && creditsValides >= totalCredits * 0.7;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notes & Résultats"
        description="Historique académique, moyennes et crédits"
      />

      <div className="flex flex-wrap items-center gap-4">
        {role !== ROLES.ETUDIANT && (
          <>
            <label className="text-sm font-medium text-slate-700">Étudiant :</label>
            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm outline-none focus:border-blue-500"
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>{s.name} — {s.group}</option>
              ))}
            </select>
          </>
        )}
        <label className="text-sm font-medium text-slate-700">Semestre :</label>
        <select
          value={selectedSemester}
          onChange={(e) => setSelectedSemester(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm outline-none focus:border-blue-500"
        >
          {availableSemesters.map((sem) => (
            <option key={sem} value={sem}>{sem}</option>
          ))}
        </select>
      </div>

      {currentStudent && (
        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50">
            <GraduationCap size={22} className="text-blue-600" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-slate-800">{currentStudent.name}</p>
            <p className="text-sm text-slate-500">{currentStudent.group} · {currentStudent.specialite} {currentStudent.niveau}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-500">Moyenne {selectedSemester}</p>
            <p className={`text-2xl font-bold ${parseFloat(moyenneGen) < 10 ? 'text-rose-600' : 'text-emerald-600'}`}>{moyenneGen}<span className="text-sm text-slate-400">/20</span></p>
            <Badge variant={semestreValide ? 'success' : compensable ? 'warning' : 'danger'} className="mt-1">
              {semestreValide ? 'Validé' : compensable ? 'Compensable' : 'Non validé'}
            </Badge>
          </div>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Crédits ECTS</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{creditsValides}/{totalCredits}</p>
          <p className="text-xs text-slate-500">{totalCredits > 0 ? ((creditsValides / totalCredits) * 100).toFixed(0) : 0}% acquis</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Statut semestre</p>
          <p className="mt-1 text-lg font-bold text-slate-900">{semestreValide ? 'Validé' : compensable ? 'Compensable' : 'En attente'}</p>
          <p className="text-xs text-slate-500">{selectedSemester}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Session de contrôle</p>
          <p className="mt-1 text-lg font-bold text-slate-900">{!semestreValide && parseFloat(moyenneGen) >= 8 ? 'Éligible' : 'Non éligible'}</p>
          <p className="text-xs text-slate-500">Rattrapage</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="text-sm font-semibold text-slate-900">Relevé de notes — {selectedSemester}</h2>
        </div>
        {notes.length === 0 ? (
          <p className="px-6 py-12 text-center text-slate-500">Aucune note disponible pour ce semestre.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50">
              <tr>
                {['Matière', 'Contrôle continu', 'TP', 'Examen final', 'Moyenne', 'Crédits', 'Résultat'].map((h) => (
                  <th key={h} className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {notes.map((n) => (
                <tr key={`${n.matiere}-${n.semestre}`} className="hover:bg-slate-50/50">
                  <td className="px-6 py-4 font-medium text-slate-800">{n.matiere}</td>
                  <td className="px-6 py-4 text-slate-600">{n.cc ?? '—'}</td>
                  <td className="px-6 py-4 text-slate-600">{n.tp ?? '—'}</td>
                  <td className="px-6 py-4 text-slate-600">{n.examen}</td>
                  <td className="px-6 py-4">
                    <span className={`font-bold ${n.moyenne < 10 ? 'text-rose-600' : 'text-emerald-600'}`}>{n.moyenne}</span>
                    <span className="text-slate-400">/20</span>
                  </td>
                  <td className="px-6 py-4 text-slate-600">{n.credits} ECTS</td>
                  <td className="px-6 py-4">
                    {n.moyenne >= 10
                      ? <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">Validé</span>
                      : <span className="inline-flex rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700">Rattrapage</span>
                    }
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t border-slate-200 bg-slate-50">
              <tr>
                <td colSpan="4" className="px-6 py-3 text-sm font-medium text-slate-700">Total</td>
                <td className="px-6 py-3 font-bold text-slate-800">{moyenneGen}/20</td>
                <td className="px-6 py-3 text-sm font-medium text-slate-700">
                  {notes.reduce((acc, n) => acc + (n.moyenne >= 10 ? n.credits : 0), 0)} ECTS validés
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        )}
      </div>
    </div>
  );
};

const NotesPage = () => {
  const { role } = useAuth();
  if (role === ROLES.ENSEIGNANT) return <TeacherNotesView />;
  return <StudentNotesView />;
};

export default NotesPage;
