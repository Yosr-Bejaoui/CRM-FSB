import mongoose from 'mongoose';

const getCollection = (name) => mongoose.connection.db.collection(name);

export const getStats = async (_req, res) => {
  try {
    const [studentCount, alertCount, pendingFormsCount, docCount, candidatCount, absencesCount] = await Promise.all([
      getCollection('Student').countDocuments({ isActive: true }),
      getCollection('Alert').countDocuments({ isActive: true }),
      getCollection('forms').countDocuments({ statut: 'actif' }),
      getCollection('documents').countDocuments({}),
      getCollection('candidats').countDocuments({}),
      getCollection('Absence').countDocuments({}),
    ]);
    res.json({
      studentCount,
      alertCount,
      pendingFormsCount,
      docCount,
      candidatCount,
      absencesCount,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getAlerts = async (req, res) => {
  try {
    const { userId } = req.query;
    const alerts = await getCollection('Alert').find({ isActive: true }).sort({ createdAt: -1 }).limit(50).toArray();
    res.json(alerts.map((a) => ({
      ...a,
      _id: a._id.toString(),
      readBy: (a.readBy || []).map(String),
      read: userId ? (a.readBy || []).map(String).includes(userId) : false,
    })));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const markAlertAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ message: 'userId is required' });
    let oid;
    try { oid = new mongoose.Types.ObjectId(id); } catch { oid = null; }
    const result = await getCollection('Alert').updateOne(
      { $or: [{ _id: oid }, { _id: id }] },
      { $addToSet: { readBy: userId } },
    );
    if (result.matchedCount === 0) return res.status(404).json({ message: 'Alerte non trouvée' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const markAllAlertsAsRead = async (req, res) => {
  try {
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ message: 'userId is required' });
    await getCollection('Alert').updateMany(
      { isActive: true },
      { $addToSet: { readBy: userId } },
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getStudentProfile = async (req, res) => {
  try {
    const { studentId } = req.params;
    let oid;
    try { oid = new mongoose.Types.ObjectId(studentId); } catch { oid = null; }

    const matchFilter = oid ? { etudiantId: studentId } : { etudiantId: studentId };

    const [student, notes, absences, alerts] = await Promise.all([
      getCollection('Student').findOne({
        $or: [{ _id: oid }, { _id: studentId }],
      }),
      getCollection('Note').find(matchFilter).sort({ createdAt: -1 }).toArray(),
      getCollection('Absence').find(matchFilter).sort({ date: -1 }).toArray(),
      getCollection('Alert').find({
        isActive: true,
        $or: [
          { groupeId: { $exists: true } },
        ],
      }).sort({ createdAt: -1 }).toArray(),
    ]);

    if (!student) {
      return res.status(404).json({ message: 'Étudiant non trouvé' });
    }

    const groupeIdStr = student.groupeId ? String(student.groupeId) : null;
    const matchingAlerts = alerts.filter((a) => {
      if (!groupeIdStr) return false;
      return String(a.groupeId) === groupeIdStr;
    });

    const coursDocs = await getCollection('Cours').find({}).toArray();
    const coursMap = {};
    for (const c of coursDocs) {
      coursMap[String(c._id)] = c.intitule || 'Cours';
    }

    const enrichedNotes = notes.map((n) => ({
      ...n,
      _id: n._id?.toString(),
      coursIntitule: coursMap[String(n.coursId)] || '—',
    }));

    const enrichedAbsences = absences.map((a) => ({
      ...a,
      _id: a._id?.toString(),
      coursIntitule: coursMap[String(a.coursId)] || '—',
    }));

    const enrichedAlerts = matchingAlerts.map((a) => ({
      ...a,
      _id: a._id?.toString(),
    }));

    const { motDePasse, ...studentData } = student;
    studentData._id = studentData._id?.toString();

    res.json({
      student: studentData,
      notes: enrichedNotes,
      absences: enrichedAbsences,
      alerts: enrichedAlerts,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
