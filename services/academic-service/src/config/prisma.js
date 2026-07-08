import { PrismaClient } from '@prisma/client'
import { createDataClient } from '@crm/database'

const prisma = createDataClient({
  PrismaClient,
  service: 'academic',
  models: ['cours', 'note', 'absence'],
})

export default prisma
