import { PrismaClient } from '@prisma/client';
import { createDataClient } from '@crm/database';

const prisma = createDataClient({
  PrismaClient,
  service: 'partenariats-service',
  models: ['partenaire', 'offreStage', 'candidatureStage', 'opportunite']
});

export const connectDB = async () => {
  try {
    await prisma.$connect();
    console.log(`PostgreSQL Connected for partenariats-service`);
  } catch (error) {
    console.warn(`[partenariats] MongoDB unavailable, running without DB: ${error.message}`);
  }
};

export default prisma;
