import { useState, useEffect, useMemo } from 'react';
import { useApi } from '../hooks/useApi';
import PageHeader from '../components/ui/PageHeader';
import Badge from '../components/ui/Badge';
import Avatar from '../components/ui/Avatar';
import {
  Building2,
  MapPin,
  Clock,
  Calendar,
  Users,
  Filter,
  GraduationCap,
  ChevronDown,
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  AlertTriangle,
  FileDown,
} from 'lucide-react';
import { downloadRoomsPdf, downloadTimetablePdf } from '../utils/pdfDownload';

const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

const TYPE_ROOM_COLOR = {
  Amphi: 'blue',
  TD: 'emerald',
  Labo: 'amber',
  'Amphithéâtre': 'blue',
  'Salle TD': 'emerald',
  'Laboratoire': 'amber',
};

const TYPE_SESSION_VARIANT = {
  Cours: 'brand',
  TD: 'success',
  TP: 'warning',
  Examen: 'danger',
};

const TYPE_SESSION_BORDER = {
  Cours: 'border-l-blue-500',
  TD: 'border-l-emerald-500',
  TP: 'border-l-amber-500',
  Examen: 'border-l-rose-500',
};

const TYPE_SESSION_BG = {
  Cours: 'bg-blue-50',
  TD: 'bg-emerald-50',
  TP: 'bg-amber-50',
  Examen: 'bg-rose-50',
};

const ROOM_BADGE_VARIANT = {
  Amphi: 'brand',
  TD: 'success',
  Labo: 'warning',
  'Amphithéâtre': 'brand',
  'Salle TD': 'success',
  'Laboratoire': 'warning',
};

function getDayName(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return DAYS[d.getDay() === 0 ? 6 : d.getDay() - 1];
}

function hoursBetween(start, end) {
  if (!start || !end) return 0;
  const s = new Date(start);
  const e = new Date(end);
  return Math.max(0, (e - s) / (1000 * 60 * 60));
}

export default function PlanningSection() {
  const api = useApi();
  const [rooms, setRooms] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [activeTab, setActiveTab] = useState('salles');
  const [groupFilter, setGroupFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const [roomModal, setRoomModal] = useState({ open: false, room: null });
  const [scheduleModal, setScheduleModal] = useState({ open: false, schedule: null });
  const [deleteModal, setDeleteModal] = useState({ open: false, type: null, item: null });
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    try {
      const [roomsData, schedulesData] = await Promise.all([
        api.get('/api/rooms'),
        api.get('/api/schedules'),
      ]);
      setRooms(Array.isArray(roomsData) ? roomsData : []);
      setSchedules(Array.isArray(schedulesData) ? schedulesData : []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleSaveRoom = async (formData) => {
    setSaving(true);
    try {
      if (roomModal.room) {
        const id = roomModal.room.id || roomModal.room._id;
        await api.put(`/api/rooms/${id}`, formData);
      } else {
        await api.post('/api/rooms', formData);
      }
      setRoomModal({ open: false, room: null });
      await loadData();
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSchedule = async (formData) => {
    setSaving(true);
    try {
      if (scheduleModal.schedule) {
        const id = scheduleModal.schedule._id;
        await api.put(`/api/schedules/${id}`, formData);
      } else {
        await api.post('/api/schedules', formData);
      }
      setScheduleModal({ open: false, schedule: null });
      await loadData();
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      if (deleteModal.type === 'room') {
        const id = deleteModal.item.id || deleteModal.item._id;
        await api.delete(`/api/rooms/${id}`);
      } else if (deleteModal.type === 'schedule') {
        await api.delete(`/api/schedules/${deleteModal.item._id}`);
      }
      setDeleteModal({ open: false, type: null, item: null });
      await loadData();
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const roomUsage = useMemo(() => {
    const map = {};
    rooms.forEach((r) => {
      const key = String(r.id || r._id);
      map[key] = { room: r, count: 0, totalHours: 0 };
    });
    schedules.forEach((s) => {
      const rid = String(s.roomId || s.room?._id || s.room?.id || '');
      if (rid && map[rid]) {
        map[rid].count += 1;
        map[rid].totalHours += hoursBetween(s.startTime, s.endTime);
      }
    });
    return Object.values(map);
  }, [rooms, schedules]);

  const totalCapacity = useMemo(
    () => rooms.reduce((sum, r) => sum + (r.capacity || 0), 0),
    [rooms]
  );

  const roomsByType = useMemo(() => {
    const acc = {};
    rooms.forEach((r) => { acc[r.type] = (acc[r.type] || 0) + 1; });
    return acc;
  }, [rooms]);

  const uniqueGroups = useMemo(() => {
    const set = new Set(schedules.map((s) => s.group).filter(Boolean));
    return Array.from(set).sort();
  }, [schedules]);

  const uniqueTypes = useMemo(() => {
    const set = new Set(schedules.map((s) => s.type).filter(Boolean));
    return Array.from(set).sort();
  }, [schedules]);

  const filteredSchedules = useMemo(() => {
    return schedules.filter((s) => {
      if (groupFilter && s.group !== groupFilter) return false;
      if (typeFilter && s.type !== typeFilter) return false;
      return true;
    });
  }, [schedules, groupFilter, typeFilter]);

  const schedulesByDay = useMemo(() => {
    const map = {};
    DAYS.forEach((d) => { map[d] = []; });
    filteredSchedules.forEach((s) => {
      const day = getDayName(s.startTime);
      if (day && map[day]) map[day].push(s);
    });
    Object.values(map).forEach((arr) =>
      arr.sort((a, b) => new Date(a.startTime) - new Date(b.startTime))
    );
    return map;
  }, [filteredSchedules]);

  const utilizationData = useMemo(() => {
    return roomUsage
      .map(({ room, count, totalHours }) => {
        const pct = Math.min(100, Math.round((totalHours / 40) * 100));
        return { room, count, totalHours, pct };
      })
      .sort((a, b) => b.pct - a.pct);
  }, [roomUsage]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Planification"
        description="Vue unifiée des salles et de l'emploi du temps"
      />

      <div className="flex gap-1 rounded-xl border border-slate-200/80 bg-white p-1 shadow-sm w-fit">
        {[
          { key: 'salles', label: 'Salles', icon: Building2 },
          { key: 'emploi', label: 'Emploi du temps', icon: Calendar },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === key
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'salles' && (
        <SallesTab
          rooms={rooms}
          roomUsage={roomUsage}
          totalCapacity={totalCapacity}
          roomsByType={roomsByType}
          schedules={schedules}
          onAdd={() => setRoomModal({ open: true, room: null })}
          onEdit={(room) => setRoomModal({ open: true, room })}
          onDelete={(room) => setDeleteModal({ open: true, type: 'room', item: room })}
        />
      )}

      {activeTab === 'emploi' && (
        <EmploiTab
          schedulesByDay={schedulesByDay}
          uniqueGroups={uniqueGroups}
          uniqueTypes={uniqueTypes}
          groupFilter={groupFilter}
          setGroupFilter={setGroupFilter}
          typeFilter={typeFilter}
          setTypeFilter={setTypeFilter}
          onAdd={() => setScheduleModal({ open: true, schedule: null })}
          onEdit={(s) => setScheduleModal({ open: true, schedule: s })}
          onDelete={(s) => setDeleteModal({ open: true, type: 'schedule', item: s })}
          rooms={rooms}
        />
      )}

      <UtilizationSection data={utilizationData} />

      {roomModal.open && (
        <RoomModal
          room={roomModal.room}
          onSave={handleSaveRoom}
          onClose={() => setRoomModal({ open: false, room: null })}
          saving={saving}
        />
      )}

      {scheduleModal.open && (
        <ScheduleModal
          schedule={scheduleModal.schedule}
          rooms={rooms}
          onSave={handleSaveSchedule}
          onClose={() => setScheduleModal({ open: false, schedule: null })}
          saving={saving}
        />
      )}

      {deleteModal.open && (
        <DeleteModal
          type={deleteModal.type}
          item={deleteModal.item}
          onConfirm={handleDelete}
          onClose={() => setDeleteModal({ open: false, type: null, item: null })}
          saving={saving}
        />
      )}
    </div>
  );
}

function SallesTab({ rooms, roomUsage, totalCapacity, roomsByType, onAdd, onEdit, onDelete }) {
  const usageMap = {};
  roomUsage.forEach(({ room, count }) => {
    usageMap[String(room.id || room._id)] = count;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 flex-1">
          <StatMini icon={Building2} label="Total salles" value={rooms.length} iconBg="bg-blue-50" iconColor="text-blue-600" />
          <StatMini icon={Users} label="Capacite totale" value={totalCapacity} iconBg="bg-emerald-50" iconColor="text-emerald-600" />
          {Object.entries(roomsByType).map(([type, count]) => (
            <StatMini key={type} icon={MapPin} label={type} value={count} iconBg={`bg-${TYPE_ROOM_COLOR[type] || 'slate'}-50`} iconColor={`text-${TYPE_ROOM_COLOR[type] || 'slate'}-600`} />
          ))}
        </div>
        <div className="ml-4 flex gap-2 whitespace-nowrap">
          <button
            onClick={() => downloadRoomsPdf({ rooms, roomUsage, filename: `salles_${new Date().toISOString().slice(0, 10)}.pdf` })}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50"
          >
            <FileDown size={16} />
            Exporter PDF
          </button>
          <button
            onClick={onAdd}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
          >
            <Plus size={16} />
            Ajouter une salle
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rooms.map((room) => {
          const rid = room.id || room._id;
          const count = usageMap[rid] || 0;
          const maxSessions = 30;
          const barPct = Math.min(100, (count / maxSessions) * 100);

          return (
            <div key={rid} className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">{room.name}</h3>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {room.type} — {room.capacity} places
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <Badge variant={ROOM_BADGE_VARIANT[room.type] || 'neutral'}>{room.type}</Badge>
                  <div className="ml-2 flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => onEdit(room)} className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-600 transition-colors" title="Modifier">
                      <Pencil size={14} />
                    </button>
                    <button onClick={() => onDelete(room)} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors" title="Supprimer">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>{count} séance{count !== 1 ? 's' : ''} cette semaine</span>
                  <span>{Math.round(barPct)}%</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full bg-${TYPE_ROOM_COLOR[room.type] || 'slate'}-500 transition-all`}
                    style={{ width: `${barPct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function EmploiTab({
  schedulesByDay,
  uniqueGroups,
  uniqueTypes,
  groupFilter,
  setGroupFilter,
  typeFilter,
  setTypeFilter,
  onAdd,
  onEdit,
  onDelete,
  rooms,
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Filter size={16} />
          Filtres
        </div>
        <div className="relative">
          <select
            value={groupFilter}
            onChange={(e) => setGroupFilter(e.target.value)}
            className="appearance-none rounded-lg border border-slate-200 bg-white py-1.5 pl-3 pr-8 text-sm text-slate-700 shadow-sm focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400"
          >
            <option value="">Tous les groupes</option>
            {uniqueGroups.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
          <ChevronDown size={14} className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-400" />
        </div>
        <div className="relative">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="appearance-none rounded-lg border border-slate-200 bg-white py-1.5 pl-3 pr-8 text-sm text-slate-700 shadow-sm focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400"
          >
            <option value="">Tous les types</option>
            {uniqueTypes.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <ChevronDown size={14} className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-400" />
        </div>
        <div className="ml-auto">
          <button
            onClick={() => downloadTimetablePdf({ schedulesByDay, rooms, filename: `emploi_du_temps_${new Date().toISOString().slice(0, 10)}.pdf` })}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50"
          >
            <FileDown size={16} />
            Exporter PDF
          </button>
          <button
            onClick={onAdd}
            className="ml-2 flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
          >
            <Plus size={16} />
            Ajouter une séance
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {DAYS.map((day) => (
          <div key={day} className="rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-4 py-3">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                <Calendar size={14} className="text-slate-400" />
                {day}
                <span className="ml-auto text-xs font-normal text-slate-400">
                  {schedulesByDay[day]?.length || 0} séance
                  {(schedulesByDay[day]?.length || 0) !== 1 ? 's' : ''}
                </span>
              </h3>
            </div>
            <div className="space-y-2 p-3">
              {!schedulesByDay[day]?.length && (
                <p className="py-6 text-center text-xs text-slate-400">Aucune séance</p>
              )}
              {schedulesByDay[day]?.map((s) => (
                <div
                  key={s._id}
                  className={`group relative rounded-xl border border-slate-200/80 border-l-4 ${
                    TYPE_SESSION_BORDER[s.type] || 'border-l-slate-400'
                  } ${TYPE_SESSION_BG[s.type] || 'bg-slate-50'} p-3 transition-shadow hover:shadow-sm`}
                >
                  <div className="flex items-start justify-between">
                    <h4 className="text-sm font-semibold text-slate-900 leading-tight">
                      {s.title}
                    </h4>
                    <div className="flex items-center gap-1">
                      <Badge variant={TYPE_SESSION_VARIANT[s.type] || 'neutral'}>
                        {s.type}
                      </Badge>
                      <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 ml-1">
                        <button onClick={() => onEdit(s)} className="rounded-lg p-1 text-slate-400 hover:bg-blue-50 hover:text-blue-600 transition-colors" title="Modifier">
                          <Pencil size={12} />
                        </button>
                        <button onClick={() => onDelete(s)} className="rounded-lg p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors" title="Supprimer">
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="mt-2 space-y-1 text-xs text-slate-500">
                    {s.group && (
                      <div className="flex items-center gap-1.5">
                        <GraduationCap size={12} />
                        {s.group}
                      </div>
                    )}
                    {s.teacherId && (
                      <div className="flex items-center gap-1.5">
                        <Avatar name={typeof s.teacherId === 'object' ? s.teacherId.nom || ' ' : ' '} size="sm" />
                        <span>{typeof s.teacherId === 'object' ? `${s.teacherId.prenom || ''} ${s.teacherId.nom || ''}`.trim() : s.teacherId}</span>
                      </div>
                    )}
                    {s.room?.name && (
                      <div className="flex items-center gap-1.5">
                        <MapPin size={12} />
                        {s.room.name}
                      </div>
                    )}
                    {s.startTime && s.endTime && (
                      <div className="flex items-center gap-1.5">
                        <Clock size={12} />
                        {new Date(s.startTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                        {' — '}
                        {new Date(s.endTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function RoomModal({ room, onSave, onClose, saving }) {
  const [form, setForm] = useState({
    name: room?.name || '',
    type: room?.type || 'Amphithéâtre',
    capacity: room?.capacity || 30,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ ...form, capacity: Number(form.capacity) });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-slate-900">
            {room ? 'Modifier la salle' : 'Ajouter une salle'}
          </h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Nom de la salle</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400"
              placeholder="Ex: Amphi A"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400"
            >
              <option value="Amphithéâtre">Amphithéâtre</option>
              <option value="Salle TD">Salle TD</option>
              <option value="Laboratoire">Laboratoire</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Capacité</label>
            <input
              type="number"
              min="1"
              value={form.capacity}
              onChange={(e) => setForm({ ...form, capacity: e.target.value })}
              required
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-50"
            >
              <Save size={14} />
              {saving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ScheduleModal({ schedule, rooms, onSave, onClose, saving }) {
  const getDefaultDate = (dayOffset = 0) => {
    const d = new Date();
    const currentDay = d.getDay();
    const diff = (dayOffset + 1 - currentDay + 7) % 7;
    d.setDate(d.getDate() + diff);
    d.setHours(8, 0, 0, 0);
    return d.toISOString().slice(0, 16);
  };

  const startDate = schedule?.startTime ? new Date(schedule.startTime).toISOString().slice(0, 16) : getDefaultDate(0);
  const endDate = schedule?.endTime ? new Date(schedule.endTime).toISOString().slice(0, 16) : getDefaultDate(0).replace('T08:00', 'T10:00');

  const [form, setForm] = useState({
    title: schedule?.title || '',
    type: schedule?.type || 'Cours',
    group: schedule?.group || '',
    teacherId: schedule?.teacherId || '',
    roomId: schedule?.roomId || '',
    startTime: startDate,
    endTime: endDate,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const room = rooms.find((r) => (r.id || r._id) === form.roomId);
    onSave({
      ...form,
      room: room ? { name: room.name } : schedule?.room || {},
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-slate-900">
            {schedule ? 'Modifier la séance' : 'Ajouter une séance'}
          </h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Titre</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400"
              placeholder="Ex: Algorithmique"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400"
              >
                <option value="Cours">Cours</option>
                <option value="TD">TD</option>
                <option value="TP">TP</option>
                <option value="Examen">Examen</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Groupe</label>
              <input
                type="text"
                value={form.group}
                onChange={(e) => setForm({ ...form, group: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400"
                placeholder="Ex: L1 Info G1"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Enseignant</label>
              <input
                type="text"
                value={form.teacherId}
                onChange={(e) => setForm({ ...form, teacherId: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400"
                placeholder="Nom de l'enseignant"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Salle</label>
              <select
                value={form.roomId}
                onChange={(e) => setForm({ ...form, roomId: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400"
              >
                <option value="">— Sélectionner —</option>
                {rooms.map((r) => (
                  <option key={r.id || r._id} value={r.id || r._id}>
                    {r.name} ({r.type}, {r.capacity}p)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Début</label>
              <input
                type="datetime-local"
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Fin</label>
              <input
                type="datetime-local"
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-50"
            >
              <Save size={14} />
              {saving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DeleteModal({ type, item, onConfirm, onClose, saving }) {
  const label = type === 'room' ? 'cette salle' : 'cette séance';
  const name = type === 'room' ? item.name : item.title;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 mb-4">
          <div className="rounded-full bg-red-50 p-2.5">
            <AlertTriangle size={20} className="text-red-600" />
          </div>
          <h2 className="text-lg font-semibold text-slate-900">Confirmer la suppression</h2>
        </div>
        <p className="text-sm text-slate-600 mb-6">
          Voulez-vous vraiment supprimer <strong>{name}</strong> ? Cette action est irréversible.
        </p>
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors"
          >
            Annuler
          </button>
          <button
            onClick={onConfirm}
            disabled={saving}
            className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-red-700 disabled:opacity-50"
          >
            <Trash2 size={14} />
            {saving ? 'Suppression...' : 'Supprimer'}
          </button>
        </div>
      </div>
    </div>
  );
}

function UtilizationSection({ data }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-6 py-4">
        <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
          <Building2 size={18} className="text-slate-400" />
          Taux d'utilisation des salles
        </h2>
        <p className="mt-0.5 text-xs text-slate-400">
          Basé sur 40 heures/semaine de capacité
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-xs text-slate-500">
              <th className="px-6 py-3 font-medium">Salle</th>
              <th className="px-6 py-3 font-medium">Type</th>
              <th className="px-6 py-3 font-medium text-right">Séances</th>
              <th className="px-6 py-3 font-medium text-right">Heures / semaine</th>
              <th className="px-6 py-3 font-medium">Utilisation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.map(({ room, count, totalHours, pct }) => (
              <tr key={room.id || room._id} className="hover:bg-slate-50/50 transition-colors">
                <td className="whitespace-nowrap px-6 py-3 font-medium text-slate-900">{room.name}</td>
                <td className="px-6 py-3">
                  <Badge variant={ROOM_BADGE_VARIANT[room.type] || 'neutral'}>{room.type}</Badge>
                </td>
                <td className="whitespace-nowrap px-6 py-3 text-right text-slate-600">{count}</td>
                <td className="whitespace-nowrap px-6 py-3 text-right text-slate-600">{totalHours.toFixed(1)}h</td>
                <td className="px-6 py-3">
                  <div className="flex items-center gap-3">
                    <div className="h-2 w-32 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all ${
                          pct >= 80 ? 'bg-rose-500' : pct >= 50 ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium text-slate-600">{pct}%</span>
                  </div>
                </td>
              </tr>
            ))}
            {!data.length && (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-sm text-slate-400">
                  Aucune donnée disponible
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatMini({ icon: Icon, label, value, iconBg, iconColor }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between">
        <div className={`rounded-xl p-2.5 ${iconBg}`}>
          <Icon size={20} className={iconColor} />
        </div>
      </div>
      <div className="mt-3">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <p className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">{value}</p>
      </div>
    </div>
  );
}
