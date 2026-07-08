import { PrismaClient } from '@prisma/client'
import { createDataClient } from '@crm/database'

const prisma = createDataClient({
  PrismaClient,
  service: 'user',
  models: ['user', 'student', 'enseignant'],
})

export default prisma
