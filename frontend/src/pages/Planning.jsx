import { useState, useEffect } from 'react';
import { apiGet } from '../api/client';
import { useAuth } from '../hooks/useAuth';
import PageHeader from '../components/ui/PageHeader';
import { Calendar as CalendarIcon, Clock, MapPin, User as UserIcon, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import Badge from '../components/ui/Badge';
import { downloadCSV } from '../utils/downloadCSV';

const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const HOURS = ['08:00', '09:30', '11:00', '12:30', '14:00', '15:30', '17:00'];

const TYPE_COLORS = {
  Cours: 'bg-blue-100 text-blue-800 border-blue-200',
  TD: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  TP: 'bg-purple-100 text-purple-800 border-purple-200',
  Examen: 'bg-red-100 text-red-800 border-red-200',
};

const Planning = () => {
  const [schedule, setSchedule] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [weekOffset, setWeekOffset] = useState(0);

  const weekLabel = (() => {
    const now = new Date();
    const day = now.getDay();
    const diffToMonday = (day === 0 ? -6 : 1) - day;
    const monday = new Date(now);
    monday.setDate(now.getDate() + diffToMonday + weekOffset * 7);
    return `Semaine du ${monday.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}`;
  })();

  useEffect(() => {
    const load = async () => {
      try {
        const [schedulesData, roomsData] = await Promise.all([apiGet('/schedules'), apiGet('/rooms')]);
        setSchedule(schedulesData.map(s => ({
          id: s._id,
          title: s.title,
          type: s.type,
          group: s.group,
          teacher: s.teacherId,
          room: s.room?.name || '—',
          roomId: s.roomId,
          startTime: new Date(s.startTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
          endTime: new Date(s.endTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
          startRaw: new Date(s.startTime),
          endRaw: new Date(s.endTime),
          day: new Date(s.startTime).toLocaleDateString('fr-FR', { weekday: 'long' }),
        })));
        setRooms(roomsData);
      } catch (err) {
        console.error('Failed to load planning:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleExport = () => {
    const headers = ['Matière', 'Type', 'Groupe', 'Enseignant', 'Salle', 'Jour', 'Heure début', 'Heure fin'];
    const rows = schedule.map(s => [s.title, s.type, s.group, s.teacher, s.room, s.day, s.startTime, s.endTime]);
    downloadCSV(headers, rows, `emploi_du_temps_${new Date().toISOString().slice(0, 10)}.csv`);
  };

  if (loading) {
    return (
      <div className="space-y-6 h-full flex flex-col">
        <PageHeader title="Emploi du temps" description="Consultez votre planning hebdomadaire" />
        <div className="flex-1 flex items-center justify-center text-slate-500 text-lg">Chargement...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6 h-full flex flex-col">
      <PageHeader
        title="Emploi du temps"
        description="Consultez votre planning hebdomadaire"
        actions={
          <div className="flex gap-2">
            <button onClick={handleExport} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50">
              <Download size={16} />
              Exporter CSV
            </button>
            <div className="flex items-center gap-1 rounded-xl bg-white border border-slate-200 p-1 shadow-sm">
              <button type="button" onClick={() => setWeekOffset((w) => w - 1)} aria-label="Semaine précédente" className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"><ChevronLeft size={18}/></button>
              <button type="button" onClick={() => setWeekOffset(0)} className="text-sm font-medium text-slate-700 px-2 hover:text-blue-600" title="Revenir à cette semaine">{weekLabel}</button>
              <button type="button" onClick={() => setWeekOffset((w) => w + 1)} aria-label="Semaine suivante" className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"><ChevronRight size={18}/></button>
            </div>
          </div>
        }
      />

      <div className="flex-1 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="min-w-[800px] p-6">
          {/* Header Row */}
          <div className="grid grid-cols-7 gap-4 mb-4">
            <div className="text-center font-medium text-slate-400 text-xs uppercase tracking-wider pt-2">Heure</div>
            {DAYS.map(day => (
              <div key={day} className="text-center bg-slate-50 rounded-xl py-3 border border-slate-100">
                <span className="block font-semibold text-slate-800">{day}</span>
              </div>
            ))}
          </div>

          {/* Time Slots */}
          <div className="space-y-4 relative">
            {HOURS.map((hour, idx) => (
              <div key={hour} className="grid grid-cols-7 gap-4 relative">
                <div className="text-center text-sm font-medium text-slate-500 py-3 -mt-3">{hour}</div>
                
                {DAYS.map((day, dIdx) => {
                  const session = schedule.find(s => s.day === day && s.startTime === hour);
                  
                  const isOverlapped = idx > 0 && schedule.find(s => s.day === day && HOURS.indexOf(s.startTime) === idx - 1 && new Date(s.endRaw).getHours() > new Date(s.startRaw).getHours() + 1);

                  if (isOverlapped) return <div key={`${day}-${hour}-overlap`}></div>;

                  return (
                    <div key={`${day}-${hour}`} className="min-h-[100px] border-t border-dashed border-slate-200 relative">
                      {session && (
                        <div className={`absolute top-2 left-0 right-0 p-3 rounded-xl border ${TYPE_COLORS[session.type] || 'bg-slate-100 text-slate-800 border-slate-200'} shadow-sm z-10 transition-transform hover:scale-[1.02] hover:shadow-md cursor-pointer`}
                             style={{ height: `calc(100% - 8px)` }}>
                          <div className="flex justify-between items-start mb-1">
                            <h4 className="font-bold text-sm leading-tight">{session.title}</h4>
                            <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-md bg-white/40">{session.type}</span>
                          </div>
                          <div className="space-y-1 mt-2 text-xs opacity-90">
                            <div className="flex items-center gap-1.5"><Clock size={12} /> {session.startTime} - {session.endTime}</div>
                            <div className="flex items-center gap-1.5"><MapPin size={12} /> {session.room}</div>
                            <div className="flex items-center gap-1.5"><UserIcon size={12} /> {session.teacher}</div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Planning;
