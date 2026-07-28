import pkg from '@prisma/client';
const { PrismaClient } = pkg;
import { createDataClient } from '@crm/database'

const prisma = createDataClient({
  PrismaClient,
  service: 'notification',
  models: ['alert'],
})

export default prisma
