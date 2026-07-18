import prisma from '../../config/prisma.js'
import { checkConflicts } from './conflict.service.js'

export const createCours = async (data) => {
    await checkConflicts(data.dateHeure, data.duree, data.enseignantId, data.groupeId, data.salleId);

    const cours = await prisma.cours.create({
        data
    })
    return cours
}

export const getCours = async (filters = {}) => {
    const where = {}
    if (filters.enseignantId) where.enseignantId = filters.enseignantId
    if (filters.groupeId) where.groupeId = filters.groupeId
    if (filters.niveauId) where.niveauId = filters.niveauId
    if (filters.type) where.type = filters.type
    
    return await prisma.cours.findMany({ where })
}

export const getCoursById = async (id) => {
    const cours = await prisma.cours.findUnique({ where: { id } })
    if (!cours) throw new Error('Cours non trouvé')
    return cours
}

export const updateCours = async (id, data) => {
    const existingCours = await getCoursById(id);
    const dateHeure = data.dateHeure || existingCours.dateHeure;
    const duree = data.duree || existingCours.duree;
    const enseignantId = data.enseignantId || existingCours.enseignantId;
    const groupeId = data.groupeId || existingCours.groupeId;
    const salleId = data.salleId !== undefined ? data.salleId : existingCours.salleId;

    await checkConflicts(dateHeure, duree, enseignantId, groupeId, salleId, id);

    const cours = await prisma.cours.update({
        where: { id },
        data
    })
    if (!cours) throw new Error('Cours non trouvé')
    return cours
}

export const deleteCours = async (id) => {
    const cours = await prisma.cours.delete({ where: { id } })
    if (!cours) throw new Error('Cours non trouvé')
    return { message: 'Cours supprimé' }
}
