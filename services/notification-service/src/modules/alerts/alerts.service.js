import prisma from '../../config/prisma.js'

export const createAlert = async (data) => {
    const alert = await prisma.alert.create({
        data
    })
    return alert
}

export const getAlerts = async (filters = {}) => {
    const where = {}
    if (filters.groupeId) where.groupeId = filters.groupeId
    if (filters.enseignantId) where.enseignantId = filters.enseignantId
    if (filters.type) where.type = filters.type
    if (filters.search) {
        where.OR = [
            { titre: { contains: filters.search } },
            { contenu: { contains: filters.search } }
        ]
    }
    
    const page = parseInt(filters.page) || 1
    const limit = parseInt(filters.limit) || 10
    const skip = (page - 1) * limit
    
    const [alerts, total] = await Promise.all([
        prisma.alert.findMany({
            where,
            skip,
            take: limit,
            orderBy: { createdAt: 'desc' }
        }),
        prisma.alert.count({ where })
    ])
    
    return { alerts, total, page, limit, totalPages: Math.ceil(total / limit) }
}

export const updateAlert = async (id, data) => {
    const alert = await prisma.alert.update({
        where: { id },
        data
    })
    if (!alert) throw new Error('Alerte non trouvée')
    return alert
}

export const deleteAlert = async (id) => {
    const alert = await prisma.alert.delete({ where: { id } })
    if (!alert) throw new Error('Alerte non trouvée')
    return { message: 'Alerte supprimée' }
}
