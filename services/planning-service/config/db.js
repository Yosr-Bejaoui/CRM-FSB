import { PrismaClient } from '@prisma/client';
import { createDataClient } from '@crm/database';

const prisma = createDataClient({
  PrismaClient,
  service: 'planning-service',
  models: ['cours', 'salle', 'sessionExamen', 'epreuve', 'surveillance']
});

export const connectDB = async () => {
  try {
    await prisma.$connect();
    console.log(`PostgreSQL Connected for planning-service`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

export default prisma;
