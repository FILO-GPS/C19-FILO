import { prisma } from '../storage/prisma';
import { mapPrismaError } from '../storage/errors';

export const reportStorage = {
  async getElaboratoConDettagli(elaboratoId: string) {
    try {
      return await prisma.elaborato.findUnique({
        where: { id: elaboratoId },
        include: {
          studente: true,
          attivita: {
            include: {
              aula: {
                include: {
                  docenti: true,
                },
              },
            },
          },
          reportAI: {
            include: {
              interazioni: {
                include: {
                  prompt: true,
                },
                orderBy: {
                  timestamp: 'asc',
                },
              },
            },
          },
        },
      });
    } catch (error) {
      throw mapPrismaError(error);
    }
  },

  async upsertReportIniziale(elaboratoId: string) {
    try {
      return await prisma.reportAI.upsert({
        where: { elaboratoId },
        update: {},
        create: {
          elaboratoId,
          contenutoReport: '',
          percentualeAI: 0,
          visualizzatoDalDocente: false,
          scaricato: false,
        },
        include: {
          interazioni: {
            include: {
              prompt: true,
            },
            orderBy: {
              timestamp: 'asc',
            },
          },
        },
      });
    } catch (error) {
      throw mapPrismaError(error);
    }
  },

  async updateReportAggiornato(
    reportId: string,
    contenutoReport: string,
    percentualeAI: number,
  ) {
    try {
      return await prisma.reportAI.update({
        where: { id: reportId },
        data: {
          contenutoReport,
          percentualeAI,
        },
        include: {
          interazioni: {
            include: {
              prompt: true,
            },
            orderBy: {
              timestamp: 'asc',
            },
          },
        },
      });
    } catch (error) {
      throw mapPrismaError(error);
    }
  },

  async segnaReportVisualizzato(
    reportId: string,
    visualizzatoDalDocente: boolean,
  ) {
    try {
      return await prisma.reportAI.update({
        where: { id: reportId },
        data: {
          visualizzatoDalDocente,
        },
        include: {
          interazioni: {
            include: {
              prompt: true,
            },
            orderBy: {
              timestamp: 'asc',
            },
          },
        },
      });
    } catch (error) {
      throw mapPrismaError(error);
    }
  },

  async segnaReportScaricato(reportId: string, scaricato: boolean) {
    try {
      return await prisma.reportAI.update({
        where: { id: reportId },
        data: {
          scaricato,
        },
        include: {
          interazioni: {
            include: {
              prompt: true,
            },
            orderBy: {
              timestamp: 'asc',
            },
          },
        },
      });
    } catch (error) {
      throw mapPrismaError(error);
    }
  },

  async isDocenteAssociatoAdAula(
    docenteId: string,
    aulaId: string,
  ): Promise<boolean> {
    try {
      const assoc = await prisma.aulaDocente.findUnique({
        where: {
          aulaId_docenteId: {
            aulaId,
            docenteId,
          },
        },
      });
      return !!assoc;
    } catch (error) {
      throw mapPrismaError(error);
    }
  },
};
