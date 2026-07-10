import { Link } from 'react-router-dom';
import { Mail, Phone, IdCard, Building2, Users, Calendar, ChevronRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useStudent } from '../../hooks/useStudent';
import PageHeader from '../../components/ui/PageHeader';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import StudentNotFound from '../../components/ui/StudentNotFound';
import { ROLES } from '../../config/roles';
import { TEACHERS } from '../../data/mockData';

const INSCRIPTION_VARIANT = {
  Inscrit: 'success',
  'En attente': 'warning',
  Suspendu: 'danger',
  Diplômé: 'brand',
};

const quickLinks = [
  { label: 'Mes notes', path: '/app/notes' },
  { label: 'Mes absences', path: '/app/absences' },
  { label: 'Mes documents', path: '/app/documents' },
  { label: 'Mon compte', path: '/app/mon-compte' },
];

const MyProfile = () => {
  const { role, user } = useAuth();
  const { student, found } = useStudent();
  const teacher = TEACHERS.find(
    (item) => item.id === String(user?.id)
      || (item.email && item.email === user?.email)
      || (item.nom === user?.nom && item.prenom === user?.prenom),
  ) ?? null;

  const statutInscription = user.statutInscription ?? 'Inscrit';
  const isTeacher = role === ROLES.ENSEIGNANT;
  const displayName = `${user.prenom} ${user.nom}`.trim();
  const title = isTeacher ? 'Mon dossier enseignant' : 'Mon dossier';
  const description = isTeacher
    ? 'Votre identité pédagogique et administrative'
    : 'Votre identité académique et administrative';

  const teacherLinks = [
    { label: 'Mes séances', path: '/app/seances' },
    { label: 'Mes notes', path: '/app/notes' },
    { label: 'Mes absences', path: '/app/absences' },
    { label: 'Mon compte', path: '/app/mon-compte' },
  ];

  const links = isTeacher ? teacherLinks : quickLinks;

  if (!isTeacher && !found) {
    return (
      <div className="space-y-6">
        <PageHeader title={title} description={description} />
        <StudentNotFound />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        description={description}
      />

      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <Avatar name={displayName} size="lg" />
          <div className="flex-1">
            <h2 className="text-xl font-semibold text-slate-900">{displayName}</h2>
            {isTeacher ? (
              <>
                <p className="text-sm text-slate-500">{teacher?.email ?? user.email} · {teacher?.departement ?? user.departement ?? '—'}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge variant="brand">{teacher?.grade ?? user.grade ?? 'Enseignant'}</Badge>
                  <Badge variant="neutral">{teacher?.departement ?? user.departement ?? 'Département'}</Badge>
                  {(teacher?.modules ?? []).slice(0, 3).map((module) => (
                    <Badge key={module} variant="success">{module}</Badge>
                  ))}
                </div>
              </>
            ) : (
              <>
                <p className="text-sm text-slate-500">CIN {user.CIN ?? student.cin} · {user.anneeUniversitaire}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge variant="brand">{user.niveau}</Badge>
                  <Badge variant="neutral">{user.specialite}</Badge>
                  <Badge variant="success">Groupe {student.group}</Badge>
                  <Badge variant={INSCRIPTION_VARIANT[statutInscription] ?? 'neutral'}>
                    {statutInscription}
                  </Badge>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {isTeacher ? (
          <>
            <InfoCard title="Informations professionnelles" items={[
              { icon: Mail, label: 'Email institutionnel', value: teacher?.email ?? user.email },
              { icon: Building2, label: 'Département', value: teacher?.departement ?? user.departement ?? '—' },
              { icon: Users, label: 'Grade', value: teacher?.grade ?? user.grade ?? '—' },
            ]} />
            <InfoCard title="Charge d’enseignement" items={[
              { icon: Calendar, label: 'Modules affectés', value: teacher?.modules?.length ? teacher.modules.join(' · ') : '—' },
              { icon: Phone, label: 'Téléphone', value: user.telephone ?? '—' },
              { icon: IdCard, label: 'Identifiant', value: user.id ?? '—' },
            ]} />
          </>
        ) : (
          <>
            <InfoCard title="Informations personnelles" items={[
              { icon: Mail, label: 'Email', value: user.email },
              { icon: Phone, label: 'Téléphone', value: user.telephone ?? student.phone ?? '—' },
              { icon: IdCard, label: 'CIN', value: user.CIN ?? student.cin },
            ]} />
            <InfoCard title="Informations académiques" items={[
              { icon: Building2, label: 'Département', value: user.departement ?? student.departement },
              { icon: Users, label: 'Spécialité', value: user.specialite ?? student.specialite },
              { icon: Calendar, label: 'Année universitaire', value: user.anneeUniversitaire ?? student.year },
            ]} />
          </>
        )}
      </div>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-sm font-semibold text-slate-900">Accès rapide</h3>
        <div className="grid gap-2 sm:grid-cols-2">
          {links.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-800 transition hover:border-blue-200 hover:bg-slate-50"
            >
              {link.label}
              <ChevronRight size={16} className="text-slate-400" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};

const InfoCard = ({ title, items }) => (
  <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
    <h3 className="mb-4 text-sm font-semibold text-slate-900">{title}</h3>
    <div className="space-y-4">
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-3">
          <item.icon size={16} className="text-slate-400" />
          <div>
            <p className="text-xs text-slate-500">{item.label}</p>
            <p className="text-sm font-medium text-slate-800">{item.value}</p>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default MyProfile;
