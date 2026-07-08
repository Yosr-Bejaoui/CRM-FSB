import prisma from '../../config/prisma.js'

export const createAbsence = async (data) => {
    const absence = await prisma.absence.create({
        data
    })
    return absence
}

export const getAbsences = async (filters = {}) => {
    const where = {}
    if (filters.etudiantId) where.etudiantId = filters.etudiantId
    if (filters.coursId) where.coursId = filters.coursId
    
    return await prisma.absence.findMany({ where })
}

export const updateAbsence = async (id, data) => {
    const absence = await prisma.absence.update({
        where: { id },
        data
    })
    if (!absence) throw new Error('Absence non trouvée')
    return absence
}

export const deleteAbsence = async (id) => {
    const absence = await prisma.absence.delete({ where: { id } })
    if (!absence) throw new Error('Absence non trouvée')
    return { message: 'Absence supprimée' }
}
