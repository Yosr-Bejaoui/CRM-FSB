import prisma from '../config/db.js';

export const getCoursPlanning = async (req, res) => {
  try {
    const { enseignantId, salleId, groupeId } = req.query;
    
    // Build filter dynamically
    const filter = {};
    if (enseignantId) filter.enseignantId = enseignantId;
    if (salleId) filter.salleId = salleId;
    if (groupeId) filter.groupeId = groupeId;

    const cours = await prisma.cours.findMany({
      where: filter,
      include: {
        enseignant: true,
        salle: true,
        groupe: true
      },
      orderBy: {
        dateHeure: 'asc'
      }
    });

    res.status(200).json(cours);
  } catch (error) {
    console.error('Error fetching cours planning:', error);
    res.status(500).json({ error: 'Failed to fetch cours planning' });
  }
};

export const createCoursPlanning = async (req, res) => {
  try {
    const { intitule, type, dateHeure, duree, enseignantId, groupeId, salleId } = req.body;

    // Optional: Add logic to check for room/teacher conflicts here
    
    const newCours = await prisma.cours.create({
      data: {
        intitule,
        type,
        dateHeure: new Date(dateHeure),
        duree,
        enseignantId,
        groupeId,
        salleId
      }
    });

    res.status(201).json(newCours);
  } catch (error) {
    console.error('Error creating cours planning:', error);
    res.status(500).json({ error: 'Failed to create cours planning' });
  }
};
