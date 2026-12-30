import { useState, useEffect, useMemo } from 'react';
import { Calendar, Plus, Trash2, Clock, MapPin, GraduationCap, Filter } from 'lucide-react';
import ScheduleFormModal from '../../components/ScheduleFormModal';
import PageHeader from '../../components/ui/PageHeader';
import { MOCK_SCHEDULES } from '../../data/mockData';
import { useAuth } from '../../hooks/useAuth';
import { useApi } from '../../hooks/useApi';
import { useUI } from '../../contexts/UIContext';
import { ROLES } from '../../config/roles';

const PlanningDashboard = () => {
  const { role, user, can } = useAuth();
  const api = useApi();
  const { toast, confirm } = useUI();
  const canManage = can('planning.manage');
  const isStudent = role === ROLES.ETUDIANT;
  const studentGroup = user?.groupe ?? user?.group;

  const [schedules, setSchedules] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState(null);
  const [selectedGroup, setSelectedGroup] = useState(isStudent ? studentGroup : 'CI1');
  const [availableGroups, setAvailableGroups] = useState([]);
  const [viewType, setViewType] = useState('courses');

  const fetchData = async () => {
    setLoading(true);
    try {
      let schedData = [];
      let roomsData = [];
      try {
        const [resSched, resRooms] = await Promise.all([
          api.get('/api/schedules'),
          api.get('/api/rooms'),
        ]);
        schedData = Array.isArray(resSched) ? resSched : [];
        roomsData = Array.isArray(resRooms) ? resRooms : [];
      } catch (err) {
        schedData = MOCK_SCHEDULES;
        roomsData = [];
      }
      
      setSchedules(schedData);
      setRooms(roomsData);

      const uniqueGroups = [...new Set((Array.isArray(schedData) ? schedData : []).map((s) => s.group))].sort();
      setAvailableGroups(uniqueGroups);

      if (isStudent && studentGroup) {
        setSelectedGroup(studentGroup);
      } else if (uniqueGroups.length > 0 && !uniqueGroups.includes('CI1')) {
        setSelectedGroup(uniqueGroups[0]);
      }
    } catch (err) {
      setError(err.message ?? 'Impossible de charger le planning');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [isStudent, studentGroup]);

  const handleDelete = async (id) => {
    if (!canManage) return;
    const ok = await confirm({
      title: 'Supprimer la séance',
      message: 'Voulez-vous supprimer cette séance ?',
      confirmLabel: 'Supprimer',
      danger: true,
    });
    if (!ok) return;
    try {
      await api.delete(`/api/schedules/${id}`);
      toast('Séance supprimée');
      fetchData();
    } catch (err) {
      toast(err.message ?? 'Erreur lors de la suppression', 'error');
    }
  };

  const filteredSchedules = useMemo(() => {
    let filtered = schedules;
    
    if (viewType === 'exams') {
      filtered = schedules.filter((s) => s.type === 'Examen');
    } else {
      filtered = schedules.filter((s) => s.type !== 'Examen');
    }
    
    if (isStudent && studentGroup) {
      return filtered.filter((s) => s.group === studentGroup);
    }
    return filtered.filter((s) => selectedGroup === 'Tous' || s.group === selectedGroup);
  }, [schedules, selectedGroup, isStudent, studentGroup, viewType]);

  const days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  const groupedSchedules = days.reduce((acc, day) => {
    acc[day] = filteredSchedules.filter((s) => {
      const d = new Date(s.startTime);
      const dayIndex = d.getDay();
      return dayIndex === days.indexOf(day) + 1;
    }).sort((a, b) => new Date(a.startTime) - new Date(b.startTime));
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <PageHeader
        title="Emploi du temps"
        description={
          isStudent
            ? `Consultez votre emploi du temps — Groupe ${studentGroup ?? ''}`
            : 'Gérez les cours, TD, TP et examens par groupe'
        }
        actions={
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-1">
              <button
                onClick={() => setViewType('courses')}
                className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  viewType === 'courses' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Calendar size={16} />
                Cours
              </button>
              <button
                onClick={() => setViewType('exams')}
                className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  viewType === 'exams' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <GraduationCap size={16} />
                Examens
              </button>
            </div>
            {!isStudent && (
              <>
                <select
                  value={selectedGroup}
                  onChange={(e) => setSelectedGroup(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                >
                  <option value="Tous">Tous les groupes</option>
                  {availableGroups.map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
                {canManage && (
                  <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
                  >
                    <Plus size={18} />
                    Nouvelle Séance
                  </button>
                )}
              </>
            )}
          </div>
        }
      />

      {error && <div className="rounded-lg bg-rose-50 p-4 text-sm text-rose-600">{error}</div>}

      <div className="space-y-6">
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white py-12 text-center text-slate-500 shadow-sm">Chargement du planning...</div>
        ) : filteredSchedules.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white py-12 text-center shadow-sm">
            {viewType === 'exams' ? (
              <>
                <GraduationCap className="mx-auto mb-3 h-10 w-10 text-slate-300" />
                <p className="text-slate-500">Aucun examen programmé pour ce groupe</p>
              </>
            ) : (
              <>
                <Calendar className="mx-auto mb-3 h-10 w-10 text-slate-300" />
                <p className="text-slate-500">Aucune séance programmée pour ce groupe</p>
              </>
            )}
          </div>
        ) : (
          days.map((day) => (
            groupedSchedules[day].length > 0 && (
              <div key={day} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="mb-4 text-lg font-semibold text-slate-800 border-b border-slate-100 pb-2">{day}</h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {groupedSchedules[day].map((sched) => (
                    <div key={sched._id} className={`relative rounded-xl border p-4 hover:border-blue-300 transition-colors ${viewType === 'exams' ? 'border-amber-200 bg-amber-50/50' : 'border-slate-200 bg-slate-50/50'}`}>
                      <div className="mb-2 flex items-center justify-between">
                        <span className={`inline-flex rounded-md px-2 py-1 text-xs font-medium ${viewType === 'exams' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
                          {sched.type}
                        </span>
                        {canManage && (
                          <button onClick={() => handleDelete(sched._id)} className="text-slate-400 hover:text-rose-600">
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                      <h3 className="font-semibold text-slate-800 line-clamp-2">{sched.title}</h3>
                      <div className="mt-3 space-y-1.5 text-sm text-slate-600">
                        <p className="flex justify-between"><span className="text-slate-400">Prof:</span> <span className="font-medium text-slate-700">{sched.teacherId}</span></p>
                        <p className="flex justify-between"><span className="text-slate-400">Salle:</span> <span className="font-medium text-slate-700">{sched.room?.name || 'N/A'}</span></p>
                        <p className="flex justify-between"><span className="text-slate-400">Horaire:</span> <span className="font-medium text-slate-700">
                          {new Date(sched.startTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} - {new Date(sched.endTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                        </span></p>
                        {viewType === 'exams' && (
                          <p className="flex justify-between"><span className="text-slate-400">Durée:</span> <span className="font-medium text-slate-700">
                            {Math.round((new Date(sched.endTime) - new Date(sched.startTime)) / (1000 * 60))} min
                          </span></p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          ))
        )}
      </div>

      {canManage && isModalOpen && (
        <ScheduleFormModal
          rooms={rooms}
          onClose={() => setIsModalOpen(false)}
          onSuccess={() => {
            setIsModalOpen(false);
            fetchData();
          }}
        />
      )}
    </div>
  );
};

export default PlanningDashboard;
