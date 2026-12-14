import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import 'dotenv/config'; // Ensures process.env.DATABASE_URL is ready

// 1. Initialize the Prisma 7 Adapter
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });

// 2. Pass the adapter to the client
const prisma = new PrismaClient({
  adapter,
  omit: { notification: { eventKey: true } },
});

export default prisma;
