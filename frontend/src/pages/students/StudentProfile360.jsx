import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, IdCard, Building2, GraduationCap, Calendar, FileText, Bell } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';

const StudentProfile360 = () => {
  const { id } = useParams();

  const student = {
    id,
    name: 'Charlie Bernard',
    email: 'charlie.bernard@fsb.edu.tn',
    phone: '+216 96 345 678',
    cin: '34567890',
    departement: 'Informatique',
    specialite: 'GL',
    niveau: 'L3',
    groupe: 'GL-31',
    anneeUniversitaire: '2025-2026',
    status: 'À risque',
    moyenne: '9.5',
    absences: 5,
    credits: 18,
  };

  return (
    <div className="space-y-6">
      <Link to="/students" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-700">
        <ArrowLeft size={16} />
        Retour à la liste
      </Link>

      <PageHeader
        title="Dossier étudiant 360°"
        description="Vue complète : notes, absences, historique, interactions et alertes IA"
      />

      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <Avatar name={student.name} size="lg" />
            <div>
              <h2 className="text-xl font-semibold text-slate-900">{student.name}</h2>
              <p className="text-sm text-slate-500">CIN {student.cin} · {student.anneeUniversitaire}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Badge variant="brand">{student.groupe}</Badge>
                <Badge variant="neutral">{student.specialite} · {student.niveau}</Badge>
                <Badge variant="danger">{student.status}</Badge>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <MiniStat label="Moyenne" value={`${student.moyenne}/20`} />
            <MiniStat label="Absences" value={student.absences} />
            <MiniStat label="Crédits" value={`${student.credits}/30`} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <SectionCard title="Informations" icon={IdCard} items={[
          { label: 'Email', value: student.email, icon: Mail },
          { label: 'Téléphone', value: student.phone, icon: Phone },
          { label: 'Département', value: student.departement, icon: Building2 },
        ]} />
        <SectionCard title="Résumé IA" icon={Bell} highlight>
          L'étudiant présente un risque académique : moyenne inférieure à 10 et 5 absences non justifiées ce semestre. Recommandation : convocation et suivi personnalisé.
        </SectionCard>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <TabPreview title="Notes" icon={GraduationCap} items={['Base de données: 8.5', 'Java: 10.0', 'Réseaux: 9.5']} />
        <TabPreview title="Absences" icon={Calendar} items={['Cours BD — 12/03', 'TD Java — 05/03', 'TP Réseaux — 28/02']} />
        <TabPreview title="Documents" icon={FileText} items={['Attestation — OK', 'Relevé S1 — OK', 'Convention stage — Manquant']} />
      </div>
    </div>
  );
};

const MiniStat = ({ label, value }) => (
  <div className="rounded-xl bg-slate-50 p-3 text-center">
    <p className="text-xs text-slate-500">{label}</p>
    <p className="text-lg font-semibold text-slate-900">{value}</p>
  </div>
);

const SectionCard = ({ title, icon: Icon, items, highlight, children }) => (
  <div className={`rounded-2xl border p-6 shadow-sm ${highlight ? 'border-blue-200 bg-blue-50/50' : 'border-slate-200/80 bg-white'}`}>
    <div className="mb-4 flex items-center gap-2">
      <Icon size={18} className="text-slate-400" />
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
    </div>
    {items ? (
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.label} className="flex items-center gap-3">
            <item.icon size={14} className="text-slate-400" />
            <div>
              <p className="text-xs text-slate-500">{item.label}</p>
              <p className="text-sm text-slate-800">{item.value}</p>
            </div>
          </div>
        ))}
      </div>
    ) : (
      <p className="text-sm text-slate-600">{children}</p>
    )}
  </div>
);

const TabPreview = ({ title, icon: Icon, items }) => (
  <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
    <div className="mb-3 flex items-center gap-2">
      <Icon size={16} className="text-slate-400" />
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
    </div>
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item} className="text-sm text-slate-600">{item}</li>
      ))}
    </ul>
  </div>
);

export default StudentProfile360;
