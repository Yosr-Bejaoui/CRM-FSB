import { fixtures, IDS, MOCK_PASSWORD_HASH } from '../src/fixtures.js'

/**
 * Postgres seed script (future use).
 * Run after: npx prisma migrate dev
 * Command: npx prisma db seed
 */
export async function seed(prisma) {
  await prisma.departement.create({
    data: {
      id: IDS.departement,
      nom: 'Informatique',
    },
  })

  await prisma.niveau.create({
    data: {
      id: IDS.niveau,
      libelle: 'Licence 3',
    },
  })

  await prisma.groupe.create({
    data: {
      id: IDS.groupe,
      nom: 'L3 Info G1',
      niveauId: IDS.niveau,
    },
  })

  for (const user of fixtures.user) {
    await prisma.user.create({ data: user })
  }

  for (const enseignant of fixtures.enseignant) {
    await prisma.enseignant.create({ data: enseignant })
  }

  for (const student of fixtures.student) {
    await prisma.student.create({ data: student })
  }

  for (const coursItem of fixtures.cours) {
    await prisma.cours.create({ data: coursItem })
  }

  for (const note of fixtures.note) {
    await prisma.note.create({ data: note })
  }

  for (const absence of fixtures.absence) {
    await prisma.absence.create({ data: absence })
  }

  for (const alert of fixtures.alert) {
    await prisma.alert.create({ data: alert })
  }

  console.log('Postgres seed completed with mock fixtures.')
}

export { MOCK_PASSWORD_HASH, IDS, fixtures }
