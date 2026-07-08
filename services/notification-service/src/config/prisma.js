import { PrismaClient } from '@prisma/client'
import { createDataClient } from '@crm/database'

const prisma = createDataClient({
  PrismaClient,
  service: 'notification',
  models: ['alert'],
})

export default prisma
