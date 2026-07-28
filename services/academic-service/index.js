import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import coursRouter from './src/modules/cours/cours.router.js';
import notesRouter from './src/modules/notes/notes.router.js';
import absencesRouter from './src/modules/absences/absences.router.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3003;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/cours', coursRouter);
app.use('/api/notes', notesRouter);
app.use('/api/absences', absencesRouter);

// Rooms (in-memory, seeded)
let rooms = [
  { id: '1', name: 'Amphi A', type: 'Amphithéâtre', capacity: 200 },
  { id: '2', name: 'Amphi B', type: 'Amphithéâtre', capacity: 150 },
  { id: '3', name: 'Amphi C', type: 'Amphithéâtre', capacity: 120 },
  { id: '4', name: 'Salle B12', type: 'Salle TD', capacity: 40 },
  { id: '5', name: 'Salle B14', type: 'Salle TD', capacity: 35 },
  { id: '6', name: 'Salle C08', type: 'Salle TD', capacity: 30 },
  { id: '7', name: 'Labo Info 1', type: 'Laboratoire', capacity: 30 },
  { id: '8', name: 'Labo Info 2', type: 'Laboratoire', capacity: 30 },
  { id: '9', name: 'Labo Info 3', type: 'Laboratoire', capacity: 25 },
  { id: '10', name: 'Salle Réunion', type: 'Salle TD', capacity: 20 },
];
let roomId = 11;

app.get('/api/rooms', (req, res) => res.json(rooms));

app.post('/api/rooms', (req, res) => {
  const room = { id: String(roomId++), ...req.body };
  rooms.push(room);
  res.status(201).json(room);
});

app.put('/api/rooms/:id', (req, res) => {
  const idx = rooms.findIndex(r => r.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Salle non trouvée' });
  rooms[idx] = { ...rooms[idx], ...req.body };
  res.json(rooms[idx]);
});

app.delete('/api/rooms/:id', (req, res) => {
  const idx = rooms.findIndex(r => r.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Salle non trouvée' });
  rooms.splice(idx, 1);
  res.json({ message: 'Salle supprimée' });
});

// Schedules (in-memory, seeded)
function nextWeekday(dayOffset) {
  const d = new Date();
  const currentDay = d.getDay();
  const daysUntil = ((dayOffset + 1 - currentDay) + 7) % 7 || 7;
  d.setDate(d.getDate() + daysUntil);
  return d;
}

function dt(dayOffset, hour, minute = 0) {
  const d = nextWeekday(dayOffset);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

let schedules = [
  { _id: 's1', title: 'Algorithmique', type: 'Cours', group: 'L1 Info G1', teacherId: 'Karim Ben Ali', roomId: '1', room: { name: 'Amphi A' }, startTime: dt(0, 8), endTime: dt(0, 10) },
  { _id: 's2', title: 'Algorithmique - TD', type: 'TD', group: 'L1 Info G1', teacherId: 'Karim Ben Ali', roomId: '4', room: { name: 'Salle B12' }, startTime: dt(0, 11), endTime: dt(0, 12, 30) },
  { _id: 's3', title: 'Bases de Données', type: 'Cours', group: 'L2 Info G1', teacherId: 'Nadia Gharbi', roomId: '2', room: { name: 'Amphi B' }, startTime: dt(1, 8), endTime: dt(1, 10) },
  { _id: 's4', title: 'Bases de Données - TP', type: 'TP', group: 'L2 Info G1', teacherId: 'Nadia Gharbi', roomId: '7', room: { name: 'Labo Info 1' }, startTime: dt(1, 14), endTime: dt(1, 16) },
  { _id: 's5', title: 'Programmation Web', type: 'Cours', group: 'L3 Info G1', teacherId: 'Leila Chaabane', roomId: '3', room: { name: 'Amphi C' }, startTime: dt(2, 8), endTime: dt(2, 10) },
  { _id: 's6', title: 'Programmation Web - TP', type: 'TP', group: 'L3 Info G1', teacherId: 'Leila Chaabane', roomId: '8', room: { name: 'Labo Info 2' }, startTime: dt(2, 14), endTime: dt(2, 16) },
  { _id: 's7', title: 'Réseaux Informatiques', type: 'Cours', group: 'L3 Info G2', teacherId: 'Ahmed Trabelsi', roomId: '2', room: { name: 'Amphi B' }, startTime: dt(3, 10), endTime: dt(3, 12) },
  { _id: 's8', title: 'Réseaux - TP', type: 'TP', group: 'L3 Info G2', teacherId: 'Ahmed Trabelsi', roomId: '9', room: { name: 'Labo Info 3' }, startTime: dt(3, 14), endTime: dt(3, 16) },
  { _id: 's9', title: 'Intelligence Artificielle', type: 'Cours', group: 'M1 Info', teacherId: 'Karim Ben Ali', roomId: '1', room: { name: 'Amphi A' }, startTime: dt(4, 8), endTime: dt(4, 10) },
  { _id: 's10', title: 'IA - TP', type: 'TP', group: 'M1 Info', teacherId: 'Karim Ben Ali', roomId: '7', room: { name: 'Labo Info 1' }, startTime: dt(4, 14), endTime: dt(4, 16) },
  { _id: 's11', title: 'Génie Logiciel', type: 'Cours', group: 'M1 Info', teacherId: 'Leila Chaabane', roomId: '3', room: { name: 'Amphi C' }, startTime: dt(0, 14), endTime: dt(0, 16) },
  { _id: 's12', title: 'GL - TP', type: 'TP', group: 'M1 Info', teacherId: 'Leila Chaabane', roomId: '8', room: { name: 'Labo Info 2' }, startTime: dt(1, 10), endTime: dt(1, 12) },
  { _id: 's13', title: "Systèmes d'Exploitation", type: 'Cours', group: 'M2 Info', teacherId: 'Nadia Gharbi', roomId: '1', room: { name: 'Amphi A' }, startTime: dt(2, 10), endTime: dt(2, 12) },
  { _id: 's14', title: 'Examen - Algorithmique', type: 'Examen', group: 'L1 Info G1', teacherId: 'Karim Ben Ali', roomId: '2', room: { name: 'Amphi B' }, startTime: dt(4, 14), endTime: dt(4, 16) },
  { _id: 's15', title: 'Examen - Bases de Données', type: 'Examen', group: 'L2 Info G1', teacherId: 'Nadia Gharbi', roomId: '3', room: { name: 'Amphi C' }, startTime: dt(5, 8), endTime: dt(5, 10) },
];
let scheduleId = 16;

app.get('/api/schedules', (req, res) => res.json(schedules));

app.post('/api/schedules', (req, res) => {
  const schedule = { _id: `s${scheduleId++}`, ...req.body };
  schedules.push(schedule);
  res.status(201).json(schedule);
});

app.put('/api/schedules/:id', (req, res) => {
  const idx = schedules.findIndex(s => s._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Emploi du temps non trouvé' });
  schedules[idx] = { ...schedules[idx], ...req.body, _id: schedules[idx]._id };
  res.json(schedules[idx]);
});

app.delete('/api/schedules/:id', (req, res) => {
  const idx = schedules.findIndex(s => s._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Emploi du temps non trouvé' });
  schedules.splice(idx, 1);
  res.json({ message: 'Emploi du temps supprimé' });
});

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'Academic Service is running' });
});

app.listen(PORT, () => {
  console.log(`Academic Service → http://localhost:${PORT}`);
});
