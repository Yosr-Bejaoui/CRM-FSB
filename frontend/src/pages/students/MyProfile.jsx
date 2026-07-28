import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, IdCard, Building2, Users, Calendar, ChevronRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { apiGet } from '../../api/client';
import PageHeader from '../../components/ui/PageHeader';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import { ROLES } from '../../config/roles';

const INSCRIPTION_VARIANT = {
  Inscrit: 'success',
  'En attente': 'warning',
  Suspendu: 'danger',
  Diplômé: 'brand',
};

const MyProfile = () => {
  const { role, user } = useAuth();
  const isCandidat = role === ROLES.CANDIDAT;
  const isTeacher = role === ROLES.ENSEIGNANT;
  const [candidatData, setCandidatData] = useState(null);

  useEffect(() => {
    if (!isCandidat || !user?.email) return;
    apiGet('/candidats')
      .then((list) => {
        const match = Array.isArray(list)
          ? list.find((c) => c.email?.toLowerCase() === user.email.toLowerCase())
          : null;
        if (match) setCandidatData(match);
      })
      .catch(() => {});
  }, [isCandidat, user?.email]);

  const displayName = `${user?.prenom ?? ''} ${user?.nom ?? ''}`.trim();
  const title = isTeacher ? 'Mon dossier enseignant' : isCandidat ? 'Mon profil candidat' : 'Mon dossier';
  const description = isTeacher
    ? 'Votre identité pédagogique et administrative'
    : isCandidat
      ? 'Vos informations de candidature'
      : 'Votre identité académique et administrative';

  const teacherLinks = [
    { label: 'Mes séances', path: '/app/seances' },
    { label: 'Mes notes', path: '/app/notes' },
    { label: 'Mes absences', path: '/app/absences' },
    { label: 'Mon compte', path: '/app/mon-compte' },
  ];

  const candidatLinks = [
    { label: 'Ma candidature', path: '/' },
    { label: 'Formulaires', path: '/app/forms-fill' },
    { label: 'Sondages', path: '/app/polls-vote' },
    { label: 'Mon compte', path: '/app/mon-compte' },
  ];

  const studentLinks = [
    { label: 'Mes notes', path: '/app/notes' },
    { label: 'Mes absences', path: '/app/absences' },
    { label: 'Mes documents', path: '/app/documents' },
    { label: 'Mon compte', path: '/app/mon-compte' },
  ];

  const links = isTeacher ? teacherLinks : isCandidat ? candidatLinks : studentLinks;

  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description} />

      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <Avatar name={displayName} size="lg" />
          <div className="flex-1">
            <h2 className="text-xl font-semibold text-slate-900">{displayName}</h2>
            {isTeacher ? (
              <>
                <p className="text-sm text-slate-500">{user?.email}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge variant="brand">Enseignant</Badge>
                  <Badge variant="neutral">{user?.departement ?? 'Département'}</Badge>
                </div>
              </>
            ) : isCandidat ? (
              <>
                <p className="text-sm text-slate-500">{candidatData?.email ?? user?.email}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge variant="brand">Candidat</Badge>
                  {candidatData?.CIN && <Badge variant="neutral">CIN {candidatData.CIN}</Badge>}
                  {candidatData?.statut !== undefined && (
                    <Badge variant={candidatData.statut ? 'success' : 'danger'}>
                      {candidatData.statut ? 'Actif' : 'Inactif'}
                    </Badge>
                  )}
                </div>
              </>
            ) : (
              <>
                <p className="text-sm text-slate-500">CIN {user?.CIN ?? '—'} · {user?.anneeUniversitaire ?? '—'}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {user?.niveau && <Badge variant="brand">{user.niveau}</Badge>}
                  {user?.specialite && <Badge variant="neutral">{user.specialite}</Badge>}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {isCandidat ? (
          <>
            <InfoCard title="Informations personnelles" items={[
              { icon: Mail, label: 'Email', value: candidatData?.email ?? user?.email ?? '—' },
              { icon: Phone, label: 'Téléphone', value: candidatData?.telephone ?? user?.telephone ?? '—' },
              { icon: IdCard, label: 'CIN', value: candidatData?.CIN ?? '—' },
            ]} />
            <InfoCard title="Informations candidature" items={[
              { icon: Calendar, label: 'Date d\'inscription', value: candidatData?.dateInscription ? new Date(candidatData.dateInscription).toLocaleDateString('fr-FR') : '—' },
              { icon: Users, label: 'Statut', value: candidatData?.statut ? 'Actif' : 'Inactif' },
              { icon: Mail, label: 'Email de contact', value: candidatData?.email ?? '—' },
            ]} />
          </>
        ) : isTeacher ? (
          <>
            <InfoCard title="Informations professionnelles" items={[
              { icon: Mail, label: 'Email institutionnel', value: user?.email ?? '—' },
              { icon: Building2, label: 'Département', value: user?.departement ?? '—' },
              { icon: Users, label: 'Grade', value: user?.grade ?? 'Enseignant' },
            ]} />
            <InfoCard title="Charge d'enseignement" items={[
              { icon: Calendar, label: 'Modules affectés', value: user?.modules?.join(' · ') ?? '—' },
              { icon: Phone, label: 'Téléphone', value: user?.telephone ?? '—' },
              { icon: IdCard, label: 'Identifiant', value: user?.id ?? '—' },
            ]} />
          </>
        ) : (
          <>
            <InfoCard title="Informations personnelles" items={[
              { icon: Mail, label: 'Email', value: user?.email ?? '—' },
              { icon: Phone, label: 'Téléphone', value: user?.telephone ?? '—' },
              { icon: IdCard, label: 'CIN', value: user?.CIN ?? '—' },
            ]} />
            <InfoCard title="Informations académiques" items={[
              { icon: Building2, label: 'Département', value: user?.departement ?? '—' },
              { icon: Users, label: 'Spécialité', value: user?.specialite ?? '—' },
              { icon: Calendar, label: 'Année universitaire', value: user?.anneeUniversitaire ?? '—' },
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
