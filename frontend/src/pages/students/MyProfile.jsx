import { useState } from 'react';
import { Mail, Phone, IdCard, Building2, Users, Calendar, GraduationCap, FileText, Bell, Bot } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import PageHeader from '../../components/ui/PageHeader';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';

const tabs = [
  { id: 'profil', label: 'Profil', icon: IdCard },
  { id: 'notes', label: 'Notes', icon: GraduationCap },
  { id: 'absences', label: 'Absences', icon: Calendar },
  { id: 'documents', label: 'Documents', icon: FileText },
  { id: 'alertes', label: 'Alertes IA', icon: Bell },
];

const MyProfile = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('profil');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mon dossier 360°"
        description="Vue complète de votre parcours académique et administratif"
      />

      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <Avatar name={`${user.prenom} ${user.nom}`} size="lg" />
          <div className="flex-1">
            <h2 className="text-xl font-semibold text-slate-900">{user.prenom} {user.nom}</h2>
            <p className="text-sm text-slate-500">CIN {user.CIN} · {user.anneeUniversitaire}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge variant="brand">{user.niveau}</Badge>
              <Badge variant="neutral">{user.specialite}</Badge>
              <Badge variant="success">Groupe {user.groupe}</Badge>
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-1 overflow-x-auto rounded-xl border border-slate-200/80 bg-white p-1 shadow-sm">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'profil' && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <InfoCard title="Informations personnelles" items={[
            { icon: Mail, label: 'Email', value: user.email },
            { icon: Phone, label: 'Téléphone', value: '+216 98 123 456' },
            { icon: IdCard, label: 'CIN', value: user.CIN },
          ]} />
          <InfoCard title="Informations académiques" items={[
            { icon: Building2, label: 'Département', value: user.departement },
            { icon: Users, label: 'Spécialité', value: user.specialite },
            { icon: Calendar, label: 'Année universitaire', value: user.anneeUniversitaire },
          ]} />
        </div>
      )}

      {activeTab === 'notes' && (
        <DataSection title="Historique des notes" rows={[
          { module: 'Base de données', note: '15.5', session: 'Ordinaire', semestre: 'S1' },
          { module: 'Java avancé', note: '14.0', session: 'Ordinaire', semestre: 'S1' },
          { module: 'Réseaux', note: '16.0', session: 'Ordinaire', semestre: 'S1' },
        ]} />
      )}

      {activeTab === 'absences' && (
        <DataSection title="Historique des absences" rows={[
          { module: 'Base de données', type: 'Cours', date: '12/03/2026', statut: 'Non justifiée' },
          { module: 'Java avancé', type: 'TD', date: '05/03/2026', statut: 'Justifiée' },
        ]} />
      )}

      {activeTab === 'documents' && (
        <DataSection title="Documents administratifs" rows={[
          { module: 'Attestation d\'inscription', type: 'PDF', date: '01/09/2025', statut: 'Disponible' },
          { module: 'Relevé de notes S1', type: 'PDF', date: '15/02/2026', statut: 'Disponible' },
        ]} />
      )}

      {activeTab === 'alertes' && (
        <div className="rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 p-6">
          <div className="flex items-start gap-4">
            <Bot size={24} className="text-blue-600" />
            <div>
              <h3 className="font-semibold text-slate-900">Alertes IA personnalisées</h3>
              <p className="mt-1 text-sm text-slate-600">
                Votre moyenne est stable. Pensez à déposer votre attestation avant le 15 juin.
              </p>
            </div>
          </div>
        </div>
      )}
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

const DataSection = ({ title, rows }) => (
  <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
    <div className="border-b border-slate-100 px-6 py-4">
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
    </div>
    <div className="divide-y divide-slate-100">
      {rows.map((row, i) => (
        <div key={i} className="flex items-center justify-between px-6 py-4 text-sm">
          <div>
            <p className="font-medium text-slate-800">{row.module}</p>
            <p className="text-xs text-slate-500">{row.type || row.session} · {row.date || row.semestre}</p>
          </div>
          <Badge variant={row.statut === 'Non justifiée' ? 'danger' : 'success'}>
            {row.note || row.statut}
          </Badge>
        </div>
      ))}
    </div>
  </div>
);

export default MyProfile;
