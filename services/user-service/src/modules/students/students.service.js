import prisma from '../../config/prisma.js'
import bcrypt from 'bcrypt'

export const createStudent = async (data) => {
    const { nom, prenom, email, motDePasse, CIN, telephone, groupeId, anneeUniversitaire } = data

    // Check if email already exists
    const existingStudent = await prisma.student.findUnique({ where: { email } })
    if (existingStudent) throw new Error('Email déjà utilisé')

    const hashedPassword = await bcrypt.hash(motDePasse, 10)

    const student = await prisma.student.create({
        data: {
            nom,
            prenom,
            email,
            motDePasse: hashedPassword,
            CIN,
            telephone,
            groupeId,
            anneeUniversitaire
        }
    })

    // Return student without password
    const { motDePasse: _, ...studentWithoutPassword } = student
    return studentWithoutPassword
}

export const getStudents = async () => {
    const students = await prisma.student.findMany()
    return students.map(student => {
        const { motDePasse, ...studentWithoutPassword } = student
        return studentWithoutPassword
    })
}

export const getStudentById = async (id) => {
    const student = await prisma.student.findUnique({ where: { id } })
    if (!student) throw new Error('Étudiant non trouvé')
    
    const { motDePasse, ...studentWithoutPassword } = student
    return studentWithoutPassword
}

export const updateStudent = async (id, data) => {
    if (data.motDePasse) {
        data.motDePasse = await bcrypt.hash(data.motDePasse, 10)
    }

    const student = await prisma.student.update({
        where: { id },
        data
    })

    const { motDePasse, ...studentWithoutPassword } = student
    return studentWithoutPassword
}

export const deleteStudent = async (id) => {
    const student = await prisma.student.delete({ where: { id } })
    if (!student) throw new Error('Étudiant non trouvé')
    return { message: 'Étudiant supprimé' }
}
