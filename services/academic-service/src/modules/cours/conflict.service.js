import prisma from '../../config/prisma.js';

/**
 * Checks if a new course schedule conflicts with existing ones.
 * @param {Date} dateHeure - Start time of the course
 * @param {number} duree - Duration in minutes
 * @param {string} enseignantId - ID of the teacher
 * @param {string} groupeId - ID of the student group
 * @param {string} salleId - ID of the room (optional)
 * @param {string} excludeCoursId - ID of the course to exclude (useful for updates)
 * @throws {Error} if a conflict is detected
 */
export const checkConflicts = async (dateHeure, duree, enseignantId, groupeId, salleId, excludeCoursId = null) => {
    const start1 = new Date(dateHeure);
    const end1 = new Date(start1.getTime() + duree * 60000);

    // Build the query to find potential overlaps
    // We fetch courses for the same teacher, same group, or same room
    const whereClause = {
        OR: [
            { enseignantId },
            { groupeId }
        ]
    };
    if (salleId) {
        whereClause.OR.push({ salleId });
    }
    if (excludeCoursId) {
        whereClause.id = { not: excludeCoursId };
    }

    const potentialConflicts = await prisma.cours.findMany({
        where: whereClause
    });

    for (const cours of potentialConflicts) {
        const start2 = new Date(cours.dateHeure);
        const end2 = new Date(start2.getTime() + cours.duree * 60000);

        // Check for time overlap
        if (start1 < end2 && end1 > start2) {
            if (salleId && cours.salleId === salleId) {
                throw new Error('Conflit détecté: La salle est déjà occupée sur ce créneau.');
            }
            if (cours.enseignantId === enseignantId) {
                throw new Error('Conflit détecté: L\'enseignant est déjà affecté à un autre cours sur ce créneau.');
            }
            if (cours.groupeId === groupeId) {
                throw new Error('Conflit détecté: Le groupe a déjà un cours programmé sur ce créneau (Chevauchement horaire).');
            }
        }
    }

    return true; // No conflicts
};
