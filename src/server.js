const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../backend/.env') });
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const connectDB = require('./utils/db');
const errorHandler = require('./middlewares/error.middleware');

const studentRoutes = require('./routes/student.routes');
const noteRoutes = require('./routes/note.routes');
const absenceRoutes = require('./routes/absence.routes');
const documentRoutes = require('./routes/document.routes');
const alertRoutes = require('./routes/alert.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const authRoutes = require('./routes/auth.routes');

// Import models to register schemas (order matters: Groupe before Student)
const Groupe = require('./models/Groupe.model');
const User = require('./models/User.model');
const Student = require('./models/Student.model');
const Note = require('./models/Note.model');
const Absence = require('./models/Absence.model');
const Alert = require('./models/Alert.model');
const Document = require('./models/Document.model');

connectDB();

const app = express();


app.use(cors());
app.use(express.json()); 


app.get('/health', (req, res) => {
    const dbState = mongoose.connection.readyState;
    const isConnected = dbState === 1;

    res.status(isConnected ? 200 : 503).json({
        status: isConnected ? 'ok' : 'degraded',
        database: isConnected ? 'connected' : 'disconnected'
    });
});

app.get('/api/risk/students', async (req, res) => {
    try {
        const students = await Student.find({ isActive: true }).lean();

        const studentPayloads = await Promise.all(students.map(async (student) => {
            const [notes, absences] = await Promise.all([
                Note.find({ etudiantId: student._id, isActive: true }).lean(),
                Absence.find({ etudiantId: student._id, isActive: true }).lean(),
            ]);

            return {
                id: student._id.toString(),
                nom: student.nom,
                prenom: student.prenom,
                email: student.email,
                notes: notes.map((note) => note.valeur ?? 0),
                absences: absences.filter((absence) => !absence.justifiee).length,
            };
        }));

        res.json(studentPayloads);
    } catch (error) {
        console.error('[risk-data] Failed to load students from MongoDB:', error);
        res.status(500).json({ error: error.message });
    }
});

app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/absences', absenceRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/dashboard', dashboardRoutes);


app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Serveur démarré sur le port ${PORT}`);
});
