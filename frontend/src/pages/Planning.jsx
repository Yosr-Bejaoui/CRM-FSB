import PageHeader from '../components/ui/PageHeader';
import { Calendar as CalendarIcon, Clock, MapPin, User as UserIcon, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import Badge from '../components/ui/Badge';

const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const HOURS = ['08:00', '09:30', '11:00', '12:30', '14:00', '15:30', '17:00'];

// Simple mock for a weekly schedule
const MOCK_SCHEDULE = [
  { day: 'Lundi', time: '08:00', duration: 2, course: 'Base de données', type: 'Cours', room: 'Amphi A', prof: 'Dr. Ben Ali', color: 'bg-blue-100 text-blue-800 border-blue-200' },
  { day: 'Lundi', time: '11:00', duration: 1, course: 'Base de données', type: 'TD', room: 'Salle B12', prof: 'M. Trabelsi', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  { day: 'Mardi', time: '09:30', duration: 2, course: 'Java avancé', type: 'Cours', room: 'Amphi B', prof: 'Dr. Mansouri', color: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  { day: 'Mercredi', time: '08:00', duration: 2, course: 'Réseaux', type: 'TP', room: 'Labo Info 1', prof: 'Mme. Gharbi', color: 'bg-amber-100 text-amber-800 border-amber-200' },
  { day: 'Jeudi', time: '14:00', duration: 2, course: 'Systèmes d\'exploitation', type: 'Cours', room: 'Amphi C', prof: 'Dr. Khemiri', color: 'bg-purple-100 text-purple-800 border-purple-200' },
  { day: 'Vendredi', time: '09:30', duration: 2, course: 'Java avancé', type: 'TP', room: 'Labo Info 3', prof: 'M. Tounsi', color: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
];

const Planning = () => {
  return (
    <div className="space-y-6 h-full flex flex-col">
      <PageHeader
        title="Emploi du temps"
        description="Consultez votre planning hebdomadaire"
        actions={
          <div className="flex gap-2">
            <button className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50">
              <Download size={16} />
              Exporter PDF
            </button>
            <div className="flex items-center gap-1 rounded-xl bg-white border border-slate-200 p-1 shadow-sm">
              <button className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"><ChevronLeft size={18}/></button>
              <span className="text-sm font-medium text-slate-700 px-2">Semaine du 12 Juin</span>
              <button className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"><ChevronRight size={18}/></button>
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
                
                {/* Empty grid slots for visual structure */}
                {DAYS.map((day, dIdx) => {
                  const session = MOCK_SCHEDULE.find(s => s.day === day && s.time === hour);
                  
                  // Check if a previous session is overlapping this timeslot (duration > 1)
                  // This is a simplified overlap check for mock UI purposes
                  const isOverlapped = idx > 0 && MOCK_SCHEDULE.find(s => s.day === day && HOURS.indexOf(s.time) === idx - 1 && s.duration > 1);

                  if (isOverlapped) return <div key={`${day}-${hour}-overlap`}></div>;

                  return (
                    <div key={`${day}-${hour}`} className="min-h-[100px] border-t border-dashed border-slate-200 relative">
                      {session && (
                        <div className={`absolute top-2 left-0 right-0 p-3 rounded-xl border ${session.color} shadow-sm z-10 transition-transform hover:scale-[1.02] hover:shadow-md cursor-pointer`}
                             style={{ height: `calc(${session.duration * 100}% - 8px)` }}>
                          <div className="flex justify-between items-start mb-1">
                            <h4 className="font-bold text-sm leading-tight">{session.course}</h4>
                            <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-md bg-white/40">{session.type}</span>
                          </div>
                          <div className="space-y-1 mt-2 text-xs opacity-90">
                            <div className="flex items-center gap-1.5"><Clock size={12} /> {session.time} - {HOURS[HOURS.indexOf(session.time) + session.duration] || '18:30'}</div>
                            <div className="flex items-center gap-1.5"><MapPin size={12} /> {session.room}</div>
                            <div className="flex items-center gap-1.5"><UserIcon size={12} /> {session.prof}</div>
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
