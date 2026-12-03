import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';

const globalForStorage = globalThis as typeof globalThis & {
  __filoPgPool?: Pool;
  __filoPrismaClient?: PrismaClient;
};

function createPrismaClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      'Variabile d’ambiente DATABASE_URL non configurata per lo Storage.',
    );
  }

  const pool = globalForStorage.__filoPgPool ?? new Pool({ connectionString });
  if (process.env.NODE_ENV !== 'production') {
    globalForStorage.__filoPgPool = pool;
  }

  const adapter = new PrismaPg(pool);
  return new PrismaClient({ adapter });
}

export const prisma: PrismaClient =
  globalForStorage.__filoPrismaClient ?? createPrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForStorage.__filoPrismaClient = prisma;
}

export async function disconnectStorage(): Promise<void> {
  await prisma.$disconnect();
  if (globalForStorage.__filoPgPool) {
    await globalForStorage.__filoPgPool.end();
    globalForStorage.__filoPgPool = undefined;
  }
  globalForStorage.__filoPrismaClient = undefined;
}
