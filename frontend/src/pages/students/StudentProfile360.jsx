import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, IdCard, Building2, GraduationCap, Calendar, FileText, Bell, AlertTriangle, CheckCircle } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import { getStudentById, MOCK_NOTES, MOCK_ABSENCES, MOCK_DOCUMENTS } from '../../data/mockData';

const StudentProfile360 = () => {
  const { id } = useParams();
  const student = getStudentById(id);

  if (!student) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-slate-500">
        <p className="text-lg font-semibold">Étudiant introuvable</p>
        <Link to="/app/students" className="mt-4 text-sm text-blue-600 hover:underline">Retour à la liste</Link>
      </div>
    );
  }

  const notes    = MOCK_NOTES[id]    ?? [];
  const absences = MOCK_ABSENCES[id] ?? [];
  const docs     = MOCK_DOCUMENTS[id] ?? [];

  const moyenneGen = notes.length
    ? (notes.reduce((acc, n) => acc + n.moyenne, 0) / notes.length).toFixed(2)
    : student.grade;

  const absNonJust = absences.filter(a => !a.justifie).length;
  const creditsVal  = notes.reduce((acc, n) => acc + (n.moyenne >= 10 ? n.credits : 0), 0);

  return (
    <div className="space-y-6">
      <Link to="/app/students" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-700">
        <ArrowLeft size={16} />
        Retour à la liste
      </Link>

      <PageHeader
        title="Dossier étudiant 360°"
        description="Vue complète : notes, absences, documents et alertes IA"
      />

      {/* Profile card */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <Avatar name={student.name} size="lg" />
            <div>
              <h2 className="text-xl font-semibold text-slate-900">{student.name}</h2>
              <p className="text-sm text-slate-500">CIN {student.cin} · {student.year}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Badge variant="brand">{student.group}</Badge>
                <Badge variant="neutral">{student.specialite} · {student.niveau}</Badge>
                <Badge variant={student.status === 'Actif' ? 'success' : 'danger'}>{student.status}</Badge>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <MiniStat label="Moyenne" value={`${moyenneGen}/20`} danger={parseFloat(moyenneGen) < 10} />
            <MiniStat label="Absences" value={absences.length} danger={absNonJust > 3} />
            <MiniStat label="Crédits" value={`${creditsVal}/30`} />
          </div>
        </div>
      </div>

      {/* Info + AI alert */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <IdCard size={18} className="text-slate-400" />
            <h3 className="text-sm font-semibold text-slate-900">Informations</h3>
          </div>
          <div className="space-y-3">
            {[
              { icon: Mail,      label: 'Email',        value: student.email },
              { icon: Phone,     label: 'Téléphone',    value: student.phone },
              { icon: Building2, label: 'Département',  value: student.departement },
              { icon: IdCard,    label: 'Spécialité',   value: `${student.specialite} — ${student.niveau}` },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-3">
                <Icon size={14} className="text-slate-400" />
                <div>
                  <p className="text-xs text-slate-500">{label}</p>
                  <p className="text-sm text-slate-800">{value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={`rounded-2xl border p-6 shadow-sm ${student.status === 'À risque' ? 'border-rose-200 bg-rose-50/50' : 'border-blue-200 bg-blue-50/50'}`}>
          <div className="mb-4 flex items-center gap-2">
            {student.status === 'À risque' ? <AlertTriangle size={18} className="text-rose-500" /> : <Bell size={18} className="text-blue-500" />}
            <h3 className="text-sm font-semibold text-slate-900">Résumé IA</h3>
          </div>
          {student.status === 'À risque' ? (
            <p className="text-sm text-rose-700">
              Risque académique détecté : moyenne de <strong>{moyenneGen}/20</strong> et <strong>{absNonJust} absence(s) non justifiée(s)</strong>.
              Recommandation : convocation et mise en place d'un suivi personnalisé.
            </p>
          ) : (
            <p className="text-sm text-blue-700">
              Profil académique satisfaisant : moyenne de <strong>{moyenneGen}/20</strong>.
              <strong> {creditsVal} crédits</strong> validés ce semestre. Aucune alerte particulière.
            </p>
          )}
        </div>
      </div>

      {/* Notes */}
      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm overflow-hidden">
        <div className="flex items-center gap-2 border-b border-slate-100 px-6 py-4">
          <GraduationCap size={18} className="text-slate-400" />
          <h3 className="text-sm font-semibold text-slate-900">Notes — Semestre en cours</h3>
        </div>
        {notes.length === 0 ? (
          <p className="px-6 py-8 text-sm text-slate-500">Aucune note disponible.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50">
              <tr>
                {['Matière', 'CC', 'TP', 'Examen', 'Moyenne', 'Crédits'].map(h => (
                  <th key={h} className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {notes.map(n => (
                <tr key={n.matiere} className="hover:bg-slate-50/50">
                  <td className="px-6 py-3 font-medium text-slate-800">{n.matiere}</td>
                  <td className="px-6 py-3 text-slate-600">{n.cc ?? '—'}</td>
                  <td className="px-6 py-3 text-slate-600">{n.tp ?? '—'}</td>
                  <td className="px-6 py-3 text-slate-600">{n.examen}</td>
                  <td className="px-6 py-3">
                    <span className={`font-semibold ${n.moyenne < 10 ? 'text-rose-600' : 'text-emerald-600'}`}>{n.moyenne}</span>
                  </td>
                  <td className="px-6 py-3 text-slate-600">{n.credits} ECTS</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Absences + Documents */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Absences */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Calendar size={18} className="text-slate-400" />
            <h3 className="text-sm font-semibold text-slate-900">Absences</h3>
          </div>
          {absences.length === 0 ? (
            <p className="text-sm text-slate-500">Aucune absence enregistrée.</p>
          ) : (
            <div className="space-y-2">
              {absences.map((a, i) => (
                <div key={i} className="flex items-center justify-between rounded-xl border border-slate-100 p-3">
                  <div>
                    <p className="text-sm font-medium text-slate-800">{a.matiere}</p>
                    <p className="text-xs text-slate-500">{new Date(a.date).toLocaleDateString('fr-FR')} · {a.type}</p>
                  </div>
                  <Badge variant={a.justifie ? 'success' : 'danger'}>{a.justifie ? 'Justifiée' : 'Non justifiée'}</Badge>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Documents */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <FileText size={18} className="text-slate-400" />
            <h3 className="text-sm font-semibold text-slate-900">Documents</h3>
          </div>
          {docs.length === 0 ? (
            <p className="text-sm text-slate-500">Aucun document enregistré.</p>
          ) : (
            <div className="space-y-2">
              {docs.map(doc => (
                <div key={doc.id} className="flex items-center justify-between rounded-xl border border-slate-100 p-3">
                  <div>
                    <p className="text-sm font-medium text-slate-800">{doc.nom}</p>
                    <p className="text-xs text-slate-500">{doc.type}{doc.date ? ` · ${new Date(doc.date).toLocaleDateString('fr-FR')}` : ''}</p>
                  </div>
                  <Badge variant={doc.statut === 'Disponible' ? 'success' : doc.statut === 'En attente' ? 'warning' : 'danger'}>
                    {doc.statut}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const MiniStat = ({ label, value, danger }) => (
  <div className={`rounded-xl p-3 text-center ${danger ? 'bg-rose-50' : 'bg-slate-50'}`}>
    <p className="text-xs text-slate-500">{label}</p>
    <p className={`text-lg font-semibold ${danger ? 'text-rose-600' : 'text-slate-900'}`}>{value}</p>
  </div>
);

export default StudentProfile360;
