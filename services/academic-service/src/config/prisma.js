import pkg from '@prisma/client';
const { PrismaClient } = pkg;
import { createDataClient } from '@crm/database'

const prisma = createDataClient({
  PrismaClient,
  service: 'academic',
  models: ['cours', 'note', 'absence'],
})

export default prisma
