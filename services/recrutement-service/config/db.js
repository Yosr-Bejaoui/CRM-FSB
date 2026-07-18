import { PrismaClient } from '@prisma/client';
import { createDataClient } from '@crm/database';

const prisma = createDataClient({
  PrismaClient,
  service: 'recrutement-service',
  models: ['poste', 'candidature', 'docCandidature', 'evaluationResult']
});

export const connectDB = async () => {
  try {
    await prisma.$connect();
    console.log(`PostgreSQL Connected for recrutement-service`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

export default prisma;
