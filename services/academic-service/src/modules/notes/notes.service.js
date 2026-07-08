import prisma from '../../config/prisma.js'

export const createNote = async (data) => {
    const note = await prisma.note.create({
        data
    })
    return note
}

export const getNotes = async (filters = {}) => {
    const where = {}
    if (filters.etudiantId) where.etudiantId = filters.etudiantId
    if (filters.coursId) where.coursId = filters.coursId
    if (filters.semestre) where.semestre = parseInt(filters.semestre)
    
    return await prisma.note.findMany({ where })
}

export const updateNote = async (id, data) => {
    const note = await prisma.note.update({
        where: { id },
        data
    })
    if (!note) throw new Error('Note non trouvée')
    return note
}

export const deleteNote = async (id) => {
    const note = await prisma.note.delete({ where: { id } })
    if (!note) throw new Error('Note non trouvée')
    return { message: 'Note supprimée' }
}

export const exportNotes = async (coursId) => {
    return await prisma.note.findMany({ 
        where: { coursId }
    })
}
