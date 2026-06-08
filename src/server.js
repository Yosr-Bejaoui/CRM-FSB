require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./utils/db');
const errorHandler = require('./middlewares/error.middleware');

const studentRoutes = require('./routes/student.routes');
const noteRoutes = require('./routes/note.routes');
const absenceRoutes = require('./routes/absence.routes');
const documentRoutes = require('./routes/document.routes');
const alertRoutes = require('./routes/alert.routes');
const dashboardRoutes = require('./routes/dashboard.routes');

connectDB();

const app = express();


app.use(cors());
app.use(express.json()); 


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
