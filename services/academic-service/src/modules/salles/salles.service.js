import prisma from '../../config/prisma.js';

export const getSalles = async (filters = {}) => {
    const where = {};
    if (filters.type) where.type = filters.type;
    return await prisma.salle.findMany({ where });
};

export const createSalle = async (data) => {
    return await prisma.salle.create({ data });
};

export const getSalleById = async (id) => {
    const salle = await prisma.salle.findUnique({ where: { id } });
    if (!salle) throw new Error('Salle non trouvée');
    return salle;
};

export const updateSalle = async (id, data) => {
    return await prisma.salle.update({ where: { id }, data });
};

export const deleteSalle = async (id) => {
    return await prisma.salle.delete({ where: { id } });
};

export const getSallesDisponibles = async (dateHeure, duree, type = null) => {
    const start = new Date(dateHeure);
    const end = new Date(start.getTime() + duree * 60000);

    // Find all courses overlapping with this time
    const overlappingCours = await prisma.cours.findMany({
        where: {
            salleId: { not: null }
        },
        select: {
            salleId: true,
            dateHeure: true,
            duree: true
        }
    });

    const occupiedSalleIds = new Set();
    for (const cours of overlappingCours) {
        const coursStart = new Date(cours.dateHeure);
        const coursEnd = new Date(coursStart.getTime() + cours.duree * 60000);
        
        if (start < coursEnd && end > coursStart) {
            occupiedSalleIds.add(cours.salleId);
        }
    }

    // Now find all salles NOT in the occupied list
    const where = {
        id: { notIn: Array.from(occupiedSalleIds) }
    };
    if (type) {
        where.type = type;
    }

    return await prisma.salle.findMany({ where });
};
