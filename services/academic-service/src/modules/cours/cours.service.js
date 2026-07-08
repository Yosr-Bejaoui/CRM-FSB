import prisma from '../../config/prisma.js'

export const createCours = async (data) => {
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
