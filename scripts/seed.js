require('dotenv').config();
const mongoose = require('mongoose');
const { faker } = require('@faker-js/faker');
const connectDB = require('../src/utils/db');
const Student = require('../src/models/Student.model');
const Note = require('../src/models/Note.model');

const seedDB = async () => {
    try {
        await connectDB();
        
        console.log("⚠️ Nettoyage de l'ancienne base de données...");
        await Student.deleteMany({});
        await Note.deleteMany({});
        
        console.log("🌱 Création de fausses données (Seeding)...");
        
        const mockGroupeId = new mongoose.Types.ObjectId();
        const mockCoursId = new mongoose.Types.ObjectId();

        for (let i = 0; i < 5; i++) { 
            const student = await Student.create({
                nom: faker.person.lastName(),
                prenom: faker.person.firstName(),
                email: faker.internet.email(),
                telephone: faker.phone.number(),
                CIN: faker.string.numeric(8), 
                anneeUniversitaire: '2025-2026',
                groupeId: mockGroupeId,
                role: 'ETUDIANT'
            });

            await Note.create({
                etudiantId: student._id,
                coursId: mockCoursId,
                valeur: faker.number.float({ min: 5, max: 20, precision: 0.5 }), // Grades from 5 to 20
                session: 'ORDINAIRE',
                semestre: 1,
                anneeUniversitaire: '2025-2026'
            });
        }

        console.log("Seed terminé avec succès");
        process.exit(0);
    } catch (error) {
        console.error("Erreur pendant le seeding :", error);
        process.exit(1);
    }
};

seedDB();
