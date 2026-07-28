import prisma from '../../config/prisma.js'
import bcrypt from 'bcrypt'

export const createStudent = async (data) => {
    const { nom, prenom, email, motDePasse, CIN, telephone, groupeId, anneeUniversitaire, specialite, niveau, statut, moyenne } = data

    if (!nom || !prenom || !email) throw new Error('Nom, prénom et email sont obligatoires')

    const existingStudent = await prisma.student.findUnique({ where: { email } })
    if (existingStudent) throw new Error('Email déjà utilisé')

    const hashedPassword = await bcrypt.hash(motDePasse || 'etudiant123', 10)

    const student = await prisma.student.create({
        data: {
            nom,
            prenom,
            email,
            motDePasse: hashedPassword,
            CIN: CIN || null,
            telephone: telephone || null,
            groupeId: groupeId || null,
            anneeUniversitaire: anneeUniversitaire || null,
            specialite: specialite || null,
            niveau: niveau || null,
            statut: statut || 'ACTIF',
            moyenne: moyenne != null ? parseFloat(moyenne) : null,
        }
    })

    const { motDePasse: _, ...studentWithoutPassword } = student
    return studentWithoutPassword
}

export const getGroupes = async () => {
    const groupes = await prisma.groupe.findMany()
    return groupes.map(({ id, nom }) => ({ id, nom }))
}

export const getStudents = async () => {
    const [students, groupes] = await Promise.all([
        prisma.student.findMany(),
        prisma.groupe.findMany()
    ])
    const groupeMap = Object.fromEntries(groupes.map(g => [g.id, g.nom]))
    return students.map(student => {
        const { motDePasse, ...rest } = student
        return {
            ...rest,
            groupeId: rest.groupeId ? { id: rest.groupeId, nom: groupeMap[rest.groupeId] || '—' } : null
        }
    })
}

export const getStudentById = async (id) => {
    const student = await prisma.student.findUnique({ where: { id } })
    if (!student) throw new Error('Étudiant non trouvé')
    
    const { motDePasse, ...studentWithoutPassword } = student
    return studentWithoutPassword
}

export const updateStudent = async (id, data) => {
    const allowed = {};
    if (data.nom !== undefined) allowed.nom = String(data.nom);
    if (data.prenom !== undefined) allowed.prenom = String(data.prenom);
    if (data.email !== undefined) allowed.email = String(data.email);
    if (data.telephone !== undefined) allowed.telephone = String(data.telephone);
    if (data.CIN !== undefined) allowed.CIN = String(data.CIN);
    if (data.specialite !== undefined) allowed.specialite = String(data.specialite);
    if (data.niveau !== undefined) allowed.niveau = String(data.niveau);
    if (data.anneeUniversitaire !== undefined) allowed.anneeUniversitaire = String(data.anneeUniversitaire);
    if (data.statut !== undefined) allowed.statut = String(data.statut);
    if (data.groupeId !== undefined) allowed.groupeId = String(data.groupeId);
    if (data.moyenne !== undefined) allowed.moyenne = parseFloat(data.moyenne) || 0;
    if (data.absences !== undefined) allowed.absences = parseInt(data.absences, 10) || 0;
    if (data.credits !== undefined) allowed.credits = parseInt(data.credits, 10) || 0;
    if (data.isActive !== undefined) allowed.isActive = Boolean(data.isActive);
    if (data.motDePasse) allowed.motDePasse = await bcrypt.hash(data.motDePasse, 10);

    const student = await prisma.student.update({
        where: { id },
        data: allowed,
    });

    const { motDePasse: _, ...studentWithoutPassword } = student;
    return studentWithoutPassword;
}

export const deleteStudent = async (id) => {
    const student = await prisma.student.delete({ where: { id } })
    if (!student) throw new Error('Étudiant non trouvé')
    return { message: 'Étudiant supprimé' }
}
