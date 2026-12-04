import { prisma } from './prisma';
import { AccountUtente, PinAccesso } from '../generated/prisma/client';

export class PrimoAccessoStorage {
  async findAccountByEmail(
    email: string,
  ): Promise<(AccountUtente & { pinAccesso: PinAccesso | null }) | null> {
    return prisma.accountUtente.findUnique({
      where: { email },
      include: { pinAccesso: true },
    });
  }

  async upsertPin(
    accountId: string,
    pin: string,
    scadenza: Date,
  ): Promise<void> {
    await prisma.pinAccesso.upsert({
      where: { accountId },
      update: { pin, scadenza, invalidato: false },
      create: { accountId, pin, scadenza, invalidato: false },
    });
  }

  async resetTentativi(accountId: string): Promise<void> {
    await prisma.accountUtente.update({
      where: { id: accountId },
      data: { tentativiFalliti: 0 },
    });
  }

  async incrementTentativi(
    accountId: string,
  ): Promise<{ tentativiFalliti: number; invalidato: boolean }> {
    const account = await prisma.accountUtente.findUnique({
      where: { id: accountId },
    });
    const tentativiFalliti = (account?.tentativiFalliti ?? 0) + 1;
    const invalidato = tentativiFalliti >= 3;

    await prisma.accountUtente.update({
      where: { id: accountId },
      data: { tentativiFalliti },
    });

    if (invalidato) {
      await prisma.pinAccesso.updateMany({
        where: { accountId },
        data: { invalidato: true },
      });
    }

    return { tentativiFalliti, invalidato };
  }

  async activateAccountAndInvalidatePin(
    accountId: string,
    passwordHash: string,
  ): Promise<void> {
    await prisma.$transaction(async (tx) => {
      await tx.accountUtente.update({
        where: { id: accountId },
        data: {
          passwordHash,
          statoAttivazione: true,
          tentativiFalliti: 0,
        },
      });

      await tx.pinAccesso.update({
        where: { accountId },
        data: { invalidato: true },
      });
    });
  }
}

export const primoAccessoStorage = new PrimoAccessoStorage();
