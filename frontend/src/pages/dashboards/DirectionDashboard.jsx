import { useState } from 'react';
import { GraduationCap, CalendarOff, Users, Building2, Plus, Search, Download } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import Badge from '../../components/ui/Badge';
import { downloadCSV } from '../../utils/downloadCSV';

const departments = [
  { name: 'Informatique', students: 412, success: 78, absence: 12 },
  { name: 'Mathématiques', students: 298, success: 82, absence: 9 },
  { name: 'Physique', students: 245, success: 75, absence: 14 },
  { name: 'Chimie', students: 293, success: 80, absence: 11 },
];

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

const successData = departments.map(dept => ({
  name: dept.name,
  success: dept.success,
  absence: dept.absence,
}));

const pieData = departments.map(dept => ({
  name: dept.name,
  value: dept.students,
}));

const DirectionDashboard = () => {
  const [showAddDepartmentForm, setShowAddDepartmentForm] = useState(false);
  const [showAddStudentForm, setShowAddStudentForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRows, setSelectedRows] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const [highContrast, setHighContrast] = useState(false);
  const [toast, setToast] = useState(null);

  const filteredDepartments = departments.filter(dept =>
    dept.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const paginatedDepartments = filteredDepartments.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(filteredDepartments.length / itemsPerPage);

  const handleSelectRow = (deptName) => {
    setSelectedRows(prev =>
      prev.includes(deptName)
        ? prev.filter(name => name !== deptName)
        : [...prev, deptName]
    );
  };

  const handleSelectAll = () => {
    if (selectedRows.length === paginatedDepartments.length) {
      setSelectedRows([]);
    } else {
      setSelectedRows(paginatedDepartments.map(dept => dept.name));
    }
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleAddDepartment = () => {
    setShowAddDepartmentForm(true);
  };

  const handleAddStudent = () => {
    setShowAddStudentForm(true);
  };

  return (
    <div className={`space-y-8 ${highContrast ? 'high-contrast' : ''}`}>
      <PageHeader
        title="Tableau de bord — Direction"
        description="Indicateurs stratégiques et performance des départements"
        actions={
          <div className="flex gap-3">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Rechercher..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
            <button
              onClick={() => setHighContrast(!highContrast)}
              className={`rounded-xl border px-4 py-2 text-sm font-medium shadow-sm ${highContrast ? 'bg-yellow-400 text-black border-yellow-400' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}
            >
              {highContrast ? 'Contraste normal' : 'Contraste élevé'}
            </button>
            <button onClick={handleAddDepartment} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50">
              <Plus size={16} />
              Ajouter département
            </button>
            <button onClick={handleAddStudent} className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700">
              <Plus size={16} />
              Ajouter étudiant
            </button>
          </div>
        }
      />

    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard title="Total étudiants" value="1 248" icon={Users} iconBg="bg-blue-50" iconColor="text-blue-600" />
      <StatCard title="Taux de réussite global" value="79%" change="+1.2%" trend="up" icon={GraduationCap} iconBg="bg-emerald-50" iconColor="text-emerald-600" />
      <StatCard title="Taux d'absence global" value="11.5%" change="+0.8%" trend="up" icon={CalendarOff} iconBg="bg-amber-50" iconColor="text-amber-600" />
      <StatCard title="Étudiants à risque" value="47" icon={Users} iconBg="bg-rose-50" iconColor="text-rose-600" />
    </div>

    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-slate-900">Taux de réussite vs Absences</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={successData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="success" fill="#10b981" name="Réussite (%)" />
            <Bar dataKey="absence" fill="#f59e0b" name="Absences (%)" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-slate-900">Répartition des étudiants</h2>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>

    <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-6 py-4 flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-900">Performance par département</h2>
        {selectedRows.length > 0 && (
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-600">{selectedRows.length} sélectionné(s)</span>
            <button
              onClick={() => {
                const toExport = selectedRows.length > 0
                  ? departments.filter(d => selectedRows.includes(d.name))
                  : departments;
                const headers = ['Département', 'Étudiants', 'Réussite (%)', 'Absences (%)', 'Statut'];
                const rows = toExport.map(d => [
                  d.name, d.students, d.success, d.absence,
                  d.success >= 80 ? 'Bon' : d.absence > 12 ? 'Attention' : 'Moyen',
                ]);
                downloadCSV(headers, rows, `departements_${new Date().toISOString().slice(0, 10)}.csv`);
                showToast(`${toExport.length} département(s) exporté(s)`);
              }}
              className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
            >
              Exporter
            </button>
            <button
              onClick={() => {
                setSelectedRows([]);
                showToast('Sélection effacée', 'info');
              }}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Effacer
            </button>
          </div>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/80">
              <th className="px-6 py-3 text-left">
                <input
                  type="checkbox"
                  checked={selectedRows.length === paginatedDepartments.length && paginatedDepartments.length > 0}
                  onChange={handleSelectAll}
                  className="rounded border-slate-300"
                />
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Département</th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Étudiants</th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Réussite</th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Absences</th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Statut</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {paginatedDepartments.map((dept) => (
              <tr key={dept.name} className={`hover:bg-slate-50/50 ${selectedRows.includes(dept.name) ? 'bg-blue-50' : ''}`}>
                <td className="px-6 py-4">
                  <input
                    type="checkbox"
                    checked={selectedRows.includes(dept.name)}
                    onChange={() => handleSelectRow(dept.name)}
                    className="rounded border-slate-300"
                  />
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <Building2 size={16} className="text-slate-400" />
                    <span className="font-medium text-slate-800">{dept.name}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-slate-600">{dept.students}</td>
                <td className="px-6 py-4">
                  <span className={`font-semibold ${dept.success >= 80 ? 'text-emerald-600' : dept.success >= 75 ? 'text-amber-600' : 'text-rose-600'}`}>
                    {dept.success}%
                  </span>
                </td>
                <td className="px-6 py-4 text-slate-600">{dept.absence}%</td>
                <td className="px-6 py-4">
                  <Badge variant={dept.success >= 80 ? 'success' : dept.absence > 12 ? 'danger' : 'warning'}>
                    {dept.success >= 80 ? 'Bon' : dept.absence > 12 ? 'Attention' : 'Moyen'}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="border-t border-slate-100 px-6 py-4 flex items-center justify-between">
          <span className="text-sm text-slate-600">
            Affichage de {(currentPage - 1) * itemsPerPage + 1} à {Math.min(currentPage * itemsPerPage, filteredDepartments.length)} sur {filteredDepartments.length}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Précédent
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium ${currentPage === page ? 'bg-blue-600 text-white' : 'border border-slate-200 text-slate-700 hover:bg-slate-50'}`}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Suivant
            </button>
          </div>
        </div>
      )}
    </div>

      {showAddDepartmentForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="mb-4 text-lg font-semibold text-slate-900">Ajouter un département</h3>
            <form onSubmit={(e) => e.preventDefault()}>
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Nom du département</label>
                  <input type="text" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20" placeholder="Ex: Biologie" />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Nombre d'étudiants</label>
                  <input type="number" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20" placeholder="0" />
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <button type="button" onClick={() => setShowAddDepartmentForm(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                  Annuler
                </button>
                <button type="submit" className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
                  Ajouter
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAddStudentForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="mb-4 text-lg font-semibold text-slate-900">Ajouter un étudiant</h3>
            <form onSubmit={(e) => e.preventDefault()}>
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Prénom</label>
                  <input type="text" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20" placeholder="Prénom" />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Nom</label>
                  <input type="text" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20" placeholder="Nom" />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">CIN</label>
                  <input type="text" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20" placeholder="CIN" />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Département</label>
                  <select className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                    <option value="">Sélectionner...</option>
                    {departments.map((dept) => (
                      <option key={dept.name} value={dept.name}>{dept.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <button type="button" onClick={() => setShowAddStudentForm(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                  Annuler
                </button>
                <button type="submit" className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
                  Ajouter
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && (
        <div className={`fixed bottom-4 right-4 z-50 rounded-xl px-4 py-3 shadow-lg ${
          toast.type === 'success' ? 'bg-emerald-600 text-white' :
          toast.type === 'error' ? 'bg-rose-600 text-white' :
          'bg-blue-600 text-white'
        }`}>
          {toast.message}
        </div>
      )}
    </div>
  );
};

export default DirectionDashboard;
