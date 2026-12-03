import { prisma } from './prisma';
import { mapPrismaError } from './errors';

export type StorageTransactionClient = Parameters<
  Parameters<typeof prisma.$transaction>[0]
>[0];

export async function withTransaction<T>(
  operation: (tx: StorageTransactionClient) => Promise<T>,
): Promise<T> {
  try {
    return await prisma.$transaction((tx) => operation(tx));
  } catch (error: unknown) {
    throw mapPrismaError(error);
  }
}
