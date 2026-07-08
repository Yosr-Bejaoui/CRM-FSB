import prisma from '../../config/prisma.js'
import bcrypt from 'bcrypt'

export const createEnseignant = async (data) => {
    const { nom, prenom, email, motDePasse, grade, departementId, chargeHoraire, telephone } = data

    const existing = await prisma.enseignant.findUnique({ where: { email } })
    if (existing) throw new Error('Email déjà utilisé')

    const hashedPassword = await bcrypt.hash(motDePasse, 10)

    const enseignant = await prisma.enseignant.create({
        data: {
            nom,
            prenom,
            email,
            motDePasse: hashedPassword,
            grade,
            departementId,
            chargeHoraire,
            telephone
        }
    })

    // Return enseignant without password
    const { motDePasse: _, ...enseignantWithoutPassword } = enseignant
    return enseignantWithoutPassword
}

export const getEnseignants = async () => {
    const enseignants = await prisma.enseignant.findMany()
    return enseignants.map(enseignant => {
        const { motDePasse, ...enseignantWithoutPassword } = enseignant
        return enseignantWithoutPassword
    })
}

export const getEnseignantById = async (id) => {
    const enseignant = await prisma.enseignant.findUnique({ where: { id } })
    if (!enseignant) throw new Error('Enseignant non trouvé')
    
    const { motDePasse, ...enseignantWithoutPassword } = enseignant
    return enseignantWithoutPassword
}

export const updateEnseignant = async (id, data) => {
    if (data.motDePasse) {
        data.motDePasse = await bcrypt.hash(data.motDePasse, 10)
    }

    const enseignant = await prisma.enseignant.update({
        where: { id },
        data
    })

    const { motDePasse, ...enseignantWithoutPassword } = enseignant
    return enseignantWithoutPassword
}

export const deleteEnseignant = async (id) => {
    const enseignant = await prisma.enseignant.delete({ where: { id } })
    if (!enseignant) throw new Error('Enseignant non trouvé')
    return { message: 'Enseignant supprimé' }
}
