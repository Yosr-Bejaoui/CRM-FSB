require('dotenv').config({ path: require('path').resolve(__dirname, '../backend/.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const User = require('../src/models/User.model');
const Student = require('../src/models/Student.model');
const connectDB = require('../src/utils/db');

const seedDatabase = async () => {
  try {
    await connectDB();
    console.log('Connected to MongoDB');

    // Clear existing test users
    await User.deleteMany({ email: { $in: [
      'admin@fsb.edu.tn',
      'karim.benali@fsb.edu.tn',
      'salma.trabelsi@fsb.edu.tn',
      'ahmed.bensalah@gmail.com',
      'contact@techcorp.com'
    ] } });

    await Student.deleteMany({ email: 'alice.dupont@fsb.edu.tn' });

    // Create test users using save() to trigger pre-save hooks
    const adminUser = new User({
      nom: 'Admin',
      prenom: 'Système',
      email: 'admin@fsb.edu.tn',
      motDePasse: 'password123',
      telephone: '+216 90 000 000',
      role: 'ADMIN',
      isActive: true
    });
    await adminUser.save();

    const teacherUser = new User({
      nom: 'Ben Ali',
      prenom: 'Karim',
      email: 'karim.benali@fsb.edu.tn',
      motDePasse: 'password123',
      telephone: '+216 91 111 111',
      role: 'ENSEIGNANT',
      isActive: true
    });
    await teacherUser.save();

    const staffUser = new User({
      nom: 'Trabelsi',
      prenom: 'Salma',
      email: 'salma.trabelsi@fsb.edu.tn',
      motDePasse: 'password123',
      telephone: '+216 92 222 222',
      role: 'AGENT_ADMINISTRATIF',
      isActive: true
    });
    await staffUser.save();

    const candidateUser = new User({
      nom: 'Ben Salah',
      prenom: 'Ahmed',
      email: 'ahmed.bensalah@gmail.com',
      motDePasse: 'password123',
      telephone: '+216 94 444 444',
      role: 'CANDIDAT',
      isActive: true
    });
    await candidateUser.save();

    const partnerUser = new User({
      nom: 'TechCorp',
      prenom: 'Contact',
      email: 'contact@techcorp.com',
      motDePasse: 'password123',
      telephone: '+216 95 555 555',
      role: 'PARTENAIRE',
      isActive: true
    });
    await partnerUser.save();

    console.log('✅ Created 5 users in User table');

    // Create test student using save() to trigger pre-save hooks
    const testStudent = new Student({
      nom: 'Dupont',
      prenom: 'Alice',
      email: 'alice.dupont@fsb.edu.tn',
      motDePasse: 'password123',
      telephone: '+216 93 333 333',
      CIN: '12345679',
      anneeUniversitaire: '2024-2025',
      statut: 'ACTIF',
      role: 'ETUDIANT',
      isActive: true
    });
    await testStudent.save();

    console.log('✅ Created 1 student in Student table');

    console.log('\n📋 Test Credentials:');
    console.log('─────────────────────────');
    console.log('Admin Account:');
    console.log('  Email: admin@fsb.edu.tn');
    console.log('  Password: password123\n');
    console.log('Teacher Account:');
    console.log('  Email: karim.benali@fsb.edu.tn');
    console.log('  Password: password123\n');
    console.log('Admin Staff Account:');
    console.log('  Email: salma.trabelsi@fsb.edu.tn');
    console.log('  Password: password123\n');
    console.log('Student Account:');
    console.log('  Email: alice.dupont@fsb.edu.tn');
    console.log('  Password: password123\n');
    console.log('Candidate Account:');
    console.log('  Email: ahmed.bensalah@gmail.com');
    console.log('  Password: password123\n');
    console.log('Partner Account:');
    console.log('  Email: contact@techcorp.com');
    console.log('  Password: password123\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

seedDatabase();
