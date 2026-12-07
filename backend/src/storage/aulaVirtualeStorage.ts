import { prisma } from './prisma';
import { RuoloUtente } from '../generated/prisma/client';

export interface UtenteInputDTO {
  email: string;
  nome: string;
  cognome: string;
}

export interface CreaAulaInputDTO {
  istitutoId: string;
  classe: number;
  sezione: string;
  studenti: UtenteInputDTO[];
  docenti: UtenteInputDTO[];
}

export class AulaVirtualeStorage {
  async findAulaByIstitutoClasseSezione(
    istitutoId: string,
    classe: number,
    sezione: string,
  ) {
    return prisma.aulaVirtuale.findUnique({
      where: {
        istitutoId_classe_sezione: {
          istitutoId,
          classe,
          sezione,
        },
      },
    });
  }

  async creaAulaVirtualeTransazionale(data: CreaAulaInputDTO): Promise<{
    aulaId: string;
    classe: number;
    sezione: string;
    notificheDaInviare: Array<{ email: string; pin: string }>;
  }> {
    const cleanSezione = data.sezione.trim().toUpperCase();

    return prisma.$transaction(async (tx) => {
      // 1. Verifica duplicato aula
      const existingAula = await tx.aulaVirtuale.findUnique({
        where: {
          istitutoId_classe_sezione: {
            istitutoId: data.istitutoId,
            classe: data.classe,
            sezione: cleanSezione,
          },
        },
      });

      if (existingAula) {
        throw new Error(
          "L'aula virtuale con questa classe e sezione esiste già nell'istituto.",
        );
      }

      const notificheDaInviare: Array<{ email: string; pin: string }> = [];

      // Helper per processare utenti (studenti o docenti)
      async function processUsers(
        utentiInput: UtenteInputDTO[],
        ruoloTarget: RuoloUtente,
      ) {
        const ids: string[] = [];

        for (const u of utentiInput) {
          const emailClean = u.email.trim().toLowerCase();
          const nomeClean = u.nome.trim();
          const cognomeClean = u.cognome.trim();

          let account = await tx.accountUtente.findUnique({
            where: { email: emailClean },
            include: { pinAccesso: true },
          });

          if (account) {
            // Verifica conflitti istituto o ruolo
            if (account.istitutoId && account.istitutoId !== data.istitutoId) {
              throw new Error(
                `L'utente ${emailClean} appartiene già a un altro istituto.`,
              );
            }
            if (account.ruolo !== ruoloTarget) {
              throw new Error(
                `L'utente ${emailClean} ha un ruolo incompatibile (${account.ruolo}).`,
              );
            }

            // Se l'utente non ha istitutoId, lo associamo
            if (!account.istitutoId) {
              account = await tx.accountUtente.update({
                where: { id: account.id },
                data: { istitutoId: data.istitutoId },
                include: { pinAccesso: true },
              });
            }

            notificheDaInviare.push({ email: emailClean, pin: '' });
            ids.push(account.id);
          } else {
            // Crea nuovo account didattico
            const newAccount = await tx.accountUtente.create({
              data: {
                email: emailClean,
                nome:
                  nomeClean ||
                  (ruoloTarget === RuoloUtente.DOCENTE
                    ? 'Docente'
                    : 'Studente'),
                cognome: cognomeClean || 'Nuovo',
                ruolo: ruoloTarget,
                statoAttivazione: false,
                istitutoId: data.istitutoId,
              },
            });

            // Genera PIN e crea pinAccesso se account non attivo
            const pin = Math.floor(100000 + Math.random() * 900000).toString();
            const scadenza = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 giorni

            await tx.pinAccesso.upsert({
              where: { accountId: newAccount.id },
              update: { pin, scadenza, invalidato: false },
              create: {
                accountId: newAccount.id,
                pin,
                scadenza,
                invalidato: false,
              },
            });

            notificheDaInviare.push({ email: emailClean, pin });
            ids.push(newAccount.id);
          }
        }

        return ids;
      }

      const studenteIds = await processUsers(
        data.studenti,
        RuoloUtente.STUDENTE,
      );
      const docenteIds = await processUsers(data.docenti, RuoloUtente.DOCENTE);

      // 2. Crea AulaVirtuale
      const nuovaAula = await tx.aulaVirtuale.create({
        data: {
          classe: data.classe,
          sezione: cleanSezione,
          istitutoId: data.istitutoId,
        },
      });

      // 3. Crea associazioni AulaStudente e AulaDocente
      if (studenteIds.length > 0) {
        await tx.aulaStudente.createMany({
          data: studenteIds.map((studenteId) => ({
            aulaId: nuovaAula.id,
            studenteId,
          })),
          skipDuplicates: true,
        });
      }

      if (docenteIds.length > 0) {
        await tx.aulaDocente.createMany({
          data: docenteIds.map((docenteId) => ({
            aulaId: nuovaAula.id,
            docenteId,
          })),
          skipDuplicates: true,
        });
      }

      return {
        aulaId: nuovaAula.id,
        classe: nuovaAula.classe,
        sezione: nuovaAula.sezione,
        notificheDaInviare,
      };
    });
  }
}

export const aulaVirtualeStorage = new AulaVirtualeStorage();
