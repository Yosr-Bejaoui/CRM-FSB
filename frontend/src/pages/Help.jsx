import { useState } from 'react';
import {
  HelpCircle,
  Search,
  ChevronDown,
  ChevronRight,
  BookOpen,
  MessageSquare,
  Mail,
  Phone,
  Clock,
  ExternalLink,
  GraduationCap,
  Users,
  FileText,
  Calendar,
  Bot,
  Shield,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { ROLE_LABELS, ROLES } from '../config/roles';
import PageHeader from '../components/ui/PageHeader';

const FAQ_ITEMS = [
  {
    q: 'Comment modifier mon mot de passe ?',
    a: 'Allez dans Paramètres > Mon compte, puis cliquez sur « Modifier mon compte ». Vous pourrez y changer votre mot de passe après avoir saisi votre mot de passe actuel.',
  },
  {
    q: 'Comment signaler une absence ?',
    a: 'Les étudiants peuvent soumettre un justificatif via la page Documents. Les enseignants et agents administratifs peuvent enregistrer des absences depuis la page Absences.',
  },
  {
    q: 'Comment consulter mes notes ?',
    a: 'Cliquez sur « Notes » dans la sidebar. Les étudiants voient leurs propres notes ; les enseignants et agents peuvent consulter les notes de tous les étudiants.',
  },
  {
    q: 'Comment accéder à l\'assistant IA ?',
    a: 'L\'assistant IA est accessible depuis la sidebar (icône robot). Il peut répondre à vos questions sur le règlement, les procédures, et vous aider dans vos recherches.',
  },
  {
    q: 'Comment exporter mes documents ?',
    a: 'Dans la page Documents, cliquez sur l\'icône de téléchargement à côté du document souhaité. Les formats PDF et DOCX sont disponibles.',
  },
  {
    q: 'J\'ai un problème de connexion, que faire ?',
    a: 'Vérifiez votre email et mot de passe. Si le problème persiste, utilisez « Mot de passe oublié » sur la page de connexion, ou contactez le support technique.',
  },
  {
    q: 'Comment changer la langue de l\'interface ?',
    a: 'Allez dans Paramètres > Apparence & langue, puis sélectionnez la langue souhaitée. Le français, l\'arabe et l\'anglais sont disponibles.',
  },
  {
    q: 'Comment contacter l\'administration ?',
    a: 'Utilisez la page Réclamations pour soumettre une demande, ou contactez directement le service de scolarité par email ou téléphone (voir ci-dessous).',
  },
];

const ROLE_GUIDES = {
  [ROLES.ADMIN]: [
    { icon: Users, label: 'Gérer les utilisateurs', desc: 'Créez, modifiez et supprimez des comptes utilisateurs', path: '/app/users' },
    { icon: Shield, label: 'Paramètres système', desc: 'Configurez les rôles, permissions et paramètres globaux', path: '/app/settings' },
    { icon: FileText, label: 'Gérer les documents', desc: 'Supervisez tous les documents administratifs', path: '/app/documents' },
  ],
  [ROLES.ENSEIGNANT]: [
    { icon: Users, label: 'Mes groupes', desc: 'Consultez la liste de vos étudiants par groupe', path: '/app/students' },
    { icon: Calendar, label: 'Emploi du temps', desc: 'Consultez votre planning hebdomadaire', path: '/app/planning' },
    { icon: FileText, label: 'Absences & Notes', desc: 'Enregistrez les absences et saisissez les notes', path: '/app/absences' },
  ],
  [ROLES.ETUDIANT]: [
    { icon: FileText, label: 'Mes notes', desc: 'Consultez vos résultats par semestre', path: '/app/notes' },
    { icon: Calendar, label: 'Mes absences', desc: 'Suivez vos absences et justificatifs', path: '/app/absences' },
    { icon: FileText, label: 'Documents', desc: 'Téléchargez attestations et relevés de notes', path: '/app/documents' },
  ],
  [ROLES.AGENT_ADMINISTRATIF]: [
    { icon: Users, label: 'Gestion étudiants', desc: 'Inscrivez et gérez les dossiers étudiants', path: '/app/students' },
    { icon: FileText, label: 'Documents', desc: 'Générez et validez les documents officiels', path: '/app/documents' },
    { icon: Shield, label: 'Candidats', desc: 'Gérez les candidatures externes', path: '/app/candidates' },
  ],
  [ROLES.CHEF_DEPARTEMENT]: [
    { icon: Users, label: 'Étudiants du département', desc: 'Consultez les étudiants de votre département', path: '/app/students' },
    { icon: FileText, label: 'Statistiques', desc: 'Analysez les performances par groupe', path: '/app/analytics' },
    { icon: Calendar, label: 'Absences', desc: 'Suivez le taux d\'absentéisme', path: '/app/absences' },
  ],
  [ROLES.DIRECTION]: [
    { icon: FileText, label: 'Analytics globaux', desc: 'Vue d\'ensemble de l\'établissement', path: '/app/analytics' },
    { icon: Users, label: 'Étudiants à risque', desc: 'Identifiez les étudiants en difficulté', path: '/app/students' },
    { icon: Shield, label: 'Alertes', desc: 'Consultez les alertes prioritaires', path: '/app/alerts' },
  ],
  [ROLES.CANDIDAT]: [
    { icon: FileText, label: 'Mon profil candidat', desc: 'Complétez votre dossier de candidature', path: '/app/mon-dossier' },
  ],
  [ROLES.PARTENAIRE]: [
    { icon: FileText, label: 'Offres de stages', desc: 'Publiez et gérez vos offres de stage', path: '/app/partner/offers' },
    { icon: Users, label: 'Projets tutorés', desc: 'Proposez des projets aux étudiants', path: '/app/partner/projects' },
  ],
};

const Help = () => {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [openFaq, setOpenFaq] = useState(null);

  const filteredFaq = FAQ_ITEMS.filter(
    (item) =>
      item.q.toLowerCase().includes(search.toLowerCase()) ||
      item.a.toLowerCase().includes(search.toLowerCase()),
  );

  const guides = ROLE_GUIDES[user?.role] ?? ROLE_GUIDES[ROLES.ETUDIANT];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Aide & support"
        description="Trouvez des réponses à vos questions et accédez aux guides d'utilisation"
      />

      {/* Search */}
      <div className="relative max-w-xl">
        <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Rechercher dans la FAQ..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* FAQ */}
        <div className="lg:col-span-2 space-y-6">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
              <HelpCircle size={16} className="text-slate-500" />
              Questions fréquentes
            </h2>
            <div className="divide-y divide-slate-100">
              {filteredFaq.map((item, i) => (
                <div key={i} className="py-3 first:pt-0 last:pb-0">
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="flex w-full items-center justify-between gap-3 text-left text-sm font-medium text-slate-800 hover:text-blue-600 transition-colors"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      size={16}
                      className={`shrink-0 text-slate-400 transition-transform duration-200 ${
                        openFaq === i ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openFaq === i && (
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.a}</p>
                  )}
                </div>
              ))}
              {filteredFaq.length === 0 && (
                <p className="py-4 text-sm text-slate-500">Aucun résultat pour votre recherche.</p>
              )}
            </div>
          </section>
        </div>

        {/* Sidebar: Quick links + Contact */}
        <div className="space-y-6">
          {/* Role-specific quick guide */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
              <BookOpen size={16} className="text-slate-500" />
              Guide rapide
            </h2>
            <p className="mb-3 text-xs text-slate-500">
              Accès rapide pour votre rôle ({ROLE_LABELS[user?.role]}).
            </p>
            <div className="space-y-2">
              {guides.map(({ icon: Icon, label, desc, path }) => (
                <a
                  key={label}
                  href={path}
                  className="flex items-start gap-3 rounded-xl border border-slate-100 p-3 text-sm hover:border-blue-200 hover:bg-blue-50 transition-colors group"
                >
                  <Icon size={18} className="mt-0.5 shrink-0 text-slate-400 group-hover:text-blue-600" />
                  <div>
                    <p className="font-medium text-slate-800 group-hover:text-blue-700">{label}</p>
                    <p className="text-xs text-slate-500">{desc}</p>
                  </div>
                </a>
              ))}
            </div>
          </section>

          {/* Contact */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
              <MessageSquare size={16} className="text-slate-500" />
              Nous contacter
            </h2>
            <div className="space-y-3">
              <div className="flex items-start gap-3 text-sm">
                <Mail size={16} className="mt-0.5 shrink-0 text-slate-400" />
                <div>
                  <p className="font-medium text-slate-800">Email support</p>
                  <a href="mailto:support@fsb.tn" className="text-blue-600 hover:text-blue-800">
                    support@fsb.tn
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3 text-sm">
                <Phone size={16} className="mt-0.5 shrink-0 text-slate-400" />
                <div>
                  <p className="font-medium text-slate-800">Téléphone</p>
                  <p className="text-slate-600">+216 71 123 456</p>
                </div>
              </div>
              <div className="flex items-start gap-3 text-sm">
                <Clock size={16} className="mt-0.5 shrink-0 text-slate-400" />
                <div>
                  <p className="font-medium text-slate-800">Horaires</p>
                  <p className="text-slate-600">Lun–Ven : 8h00 – 16h30</p>
                </div>
              </div>
            </div>
          </section>

          {/* External links */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
              <ExternalLink size={16} className="text-slate-500" />
              Ressources utiles
            </h2>
            <div className="space-y-2">
              {[
                { label: 'Site web FSB', url: 'https://www.fsb.rnu.tn' },
                { label: 'Règlement des études', url: '#' },
                { label: 'Calendrier universitaire', url: '#' },
                { label: 'Portail e-learning', url: '#' },
              ].map(({ label, url }) => (
                <a
                  key={label}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-blue-600 transition-colors"
                >
                  <ExternalLink size={13} className="shrink-0 text-slate-400" />
                  {label}
                </a>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Help;
