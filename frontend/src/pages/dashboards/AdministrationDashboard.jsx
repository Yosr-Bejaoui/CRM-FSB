import { Users, GraduationCap, Building2, Search, Bell, TrendingUp, TrendingDown, ArrowRight, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { MOCK_STUDENTS } from '../../data/mockData';

// Mock Analytics Data
const attendanceData = [
  { name: 'Lun', rate: 94 },
  { name: 'Mar', rate: 96 },
  { name: 'Mer', rate: 91 },
  { name: 'Jeu', rate: 97 },
  { name: 'Ven', rate: 89 },
  { name: 'Sam', rate: 85 },
];

const admissionData = [
  { name: 'Jan', inscrits: 40, cibles: 50 },
  { name: 'Fév', inscrits: 65, cibles: 80 },
  { name: 'Mar', inscrits: 120, cibles: 110 },
  { name: 'Avr', inscrits: 180, cibles: 150 },
  { name: 'Mai', inscrits: 250, cibles: 200 },
];

const AdministrationDashboard = () => {
  const { user } = useAuth();
  
  const atRiskCount = MOCK_STUDENTS.filter(s => s.status === 'À risque').length;
  
  return (
    <div className="min-h-full space-y-6 pb-12 bg-slate-50">
      
      {/* Top Bar: Search & Quick Actions */}
      <div className="flex flex-col lg:flex-row gap-6 items-center justify-between bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div className="flex-1 w-full relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-slate-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-11 pr-3 py-3 border-none rounded-2xl bg-slate-100 text-slate-900 placeholder-slate-500 focus:ring-2 focus:ring-blue-500 transition-shadow"
            placeholder="Rechercher un étudiant (Matricule, CIN), enseignant, document (Ctrl+K)..."
          />
          <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
            <span className="text-xs font-semibold text-slate-400 bg-white px-2 py-1 rounded shadow-sm">Ctrl+K</span>
          </div>
        </div>
        
        <div className="flex gap-4">
          <button className="p-3 bg-slate-100 text-slate-600 rounded-2xl hover:bg-slate-200 transition-colors relative">
            <Bell size={20} />
            <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-slate-100"></span>
          </button>
          <Link to="/app/students" className="px-6 py-3 bg-slate-900 text-white font-semibold rounded-2xl hover:bg-slate-800 transition-colors shadow-md">
            + Nouvel Étudiant
          </Link>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Column: Key Metrics */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 text-blue-600 mb-2">
              <Users size={20} />
              <h3 className="font-semibold text-slate-700">Effectif Total</h3>
            </div>
            <p className="text-4xl font-extrabold text-slate-900">1,248</p>
            <div className="mt-2 flex items-center gap-2 text-sm text-emerald-600 font-medium">
              <TrendingUp size={16} /> +12% vs N-1
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 text-rose-600 mb-2">
              <GraduationCap size={20} />
              <h3 className="font-semibold text-slate-700">Étudiants à Risque</h3>
            </div>
            <p className="text-4xl font-extrabold text-slate-900">{atRiskCount}</p>
            <div className="mt-2 flex items-center gap-2 text-sm text-rose-600 font-medium">
              <TrendingUp size={16} /> Attention requise
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-6 rounded-3xl shadow-lg text-white">
            <Building2 size={24} className="mb-4 text-blue-200" />
            <h3 className="text-lg font-bold mb-1">Taux d'occupation</h3>
            <p className="text-3xl font-extrabold">78%</p>
            <p className="text-sm text-blue-200 mt-4 leading-tight">Capacité des salles optimale pour les créneaux actuels.</p>
            <Link to="/app/salles" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-white hover:text-blue-200">
              Gérer les salles <ArrowRight size={16} />
            </Link>
          </div>
        </div>

        {/* Center/Right Columns: Charts */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="mb-6 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Admissions (Année en cours)</h2>
                <p className="text-sm text-slate-500">Inscriptions confirmées par rapport aux objectifs</p>
              </div>
              <select className="bg-slate-50 border-none text-sm font-medium text-slate-700 rounded-xl px-4 py-2 cursor-pointer focus:ring-0">
                <option>2025-2026</option>
                <option>2024-2025</option>
              </select>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={admissionData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} />
                  <Tooltip 
                    cursor={{ fill: '#F1F5F9' }} 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} 
                  />
                  <Bar dataKey="inscrits" name="Inscrits" fill="#3B82F6" radius={[4, 4, 0, 0]} barSize={32} />
                  <Bar dataKey="cibles" name="Objectif" fill="#E2E8F0" radius={[4, 4, 0, 0]} barSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <div className="mb-4">
                <h2 className="text-lg font-bold text-slate-900">Taux de Présence Global</h2>
                <p className="text-sm text-slate-500">Moyenne quotidienne sur le campus</p>
              </div>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={attendanceData} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorRate" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} dy={10} />
                    <YAxis domain={['auto', 100]} axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} />
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Area type="monotone" dataKey="rate" stroke="#10B981" strokeWidth={3} fillOpacity={1} fill="url(#colorRate)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col">
              <div className="mb-4 flex justify-between items-start">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Documents en attente</h2>
                  <p className="text-sm text-slate-500">Validation scolarité</p>
                </div>
                <Badge variant="warning">4 à traiter</Badge>
              </div>
              <div className="flex-1 space-y-3 overflow-y-auto pr-2">
                {[1,2,3].map(i => (
                  <div key={i} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-100 hover:border-slate-300 transition-colors cursor-pointer">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">Certificat Médical</p>
                      <p className="text-xs text-slate-500">Mardi, Karim (GL-31)</p>
                    </div>
                    <ChevronRight size={16} className="text-slate-400" />
                  </div>
                ))}
              </div>
              <Link to="/app/documents" className="mt-4 text-center text-sm font-semibold text-blue-600 hover:text-blue-700">
                Ouvrir le centre de validation
              </Link>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
};

// Reusable micro badge
const Badge = ({ children, variant }) => {
  const colors = {
    warning: 'bg-amber-100 text-amber-700',
    error: 'bg-rose-100 text-rose-700',
    success: 'bg-emerald-100 text-emerald-700'
  };
  return <span className={`px-2 py-1 text-xs font-bold rounded-lg ${colors[variant]}`}>{children}</span>;
};

export default AdministrationDashboard;
