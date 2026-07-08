import prisma from '../../config/prisma.js'
import bcrypt from 'bcrypt'

export const createUser = async (data) => {
    const { nom, prenom, email, motDePasse, role, telephone } = data

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({ where: { email } })
    if (existingUser) throw new Error('Email déjà utilisé')

    const hashedPassword = await bcrypt.hash(motDePasse, 10)

    const user = await prisma.user.create({
        data: {
            nom,
            prenom,
            email,
            motDePasse: hashedPassword,
            role: role || 'etudiant',
            telephone
        }
    })

    // Return user without password
    const { motDePasse: _, ...userWithoutPassword } = user
    return userWithoutPassword
}

export const getUsers = async () => {
    const users = await prisma.user.findMany()
    return users.map(user => {
        const { motDePasse, ...userWithoutPassword } = user
        return userWithoutPassword
    })
}

export const getUserById = async (id) => {
    const user = await prisma.user.findUnique({ where: { id } })
    if (!user) throw new Error('Utilisateur non trouvé')
    
    const { motDePasse, ...userWithoutPassword } = user
    return userWithoutPassword
}

export const updateUser = async (id, data) => {
    if (data.motDePasse) {
        data.motDePasse = await bcrypt.hash(data.motDePasse, 10)
    }

    const user = await prisma.user.update({
        where: { id },
        data
    })

    const { motDePasse, ...userWithoutPassword } = user
    return userWithoutPassword
}

export const deleteUser = async (id) => {
    const user = await prisma.user.delete({ where: { id } })
    if (!user) throw new Error('Utilisateur non trouvé')
    return { message: 'Utilisateur supprimé' }
}
