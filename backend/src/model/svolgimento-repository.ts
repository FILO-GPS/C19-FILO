import { prisma } from '../storage/prisma';
import {
  withTransaction,
  StorageTransactionClient,
} from '../storage/transaction';
import {
  StatoElaborato,
  StatoAttivita,
  RiepilogoAttivitaStudenteDTO,
  QuesitoStudenteDTO,
  SvolgimentoSessioneDTO,
  RispostaQuesito,
  GDEValidationError,
  GDEContextError,
  GDEStateTransitionError,
} from './gde';
import { VINCOLI_DOMINIO, QuesitoAttivita } from './index';

export class SvolgimentoRepository {
  public sanitizzaQuesiti(quesitiRaw: unknown): QuesitoStudenteDTO[] {
    if (!Array.isArray(quesitiRaw)) {
      return [];
    }
    return (quesitiRaw as QuesitoAttivita[]).map((q) => {
      if (q.tipologia === 'RISPOSTA_MULTIPLA') {
        return {
          id: q.id,
          tipologia: q.tipologia,
          traccia: q.traccia,
          opzioni: q.opzioni,
        };
      }
      return {
        id: q.id,
        tipologia: q.tipologia,
        traccia: q.traccia,
      };
    });
  }

  public async getAttivitaDisponibiliPerStudente(
    studenteId: string,
  ): Promise<RiepilogoAttivitaStudenteDTO[]> {
    const iscrizioni = await prisma.aulaStudente.findMany({
      where: { studenteId },
      select: { aulaId: true },
    });
    const aulaIds = iscrizioni.map((i) => i.aulaId);
    if (aulaIds.length === 0) {
      return [];
    }
    const attivitaList = await prisma.attivitaDidattica.findMany({
      where: {
        aulaId: { in: aulaIds },
        stato: StatoAttivita.RILASCIATA,
      },
      include: {
        elaborati: {
          where: { studenteId },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    return attivitaList.map((att) => {
      const elaborato = att.elaborati[0] || null;
      return {
        attivitaId: att.id,
        titolo: att.titolo,
        descrizione: att.descrizione,
        obiettiviDidattici: att.obiettiviDidattici,
        tempoLimiteMinuti: att.tempoLimite,
        statoAttivita: att.stato,
        elaboratoId: elaborato?.id || null,
        statoElaborato: elaborato?.stato || null,
        avviatoAt: elaborato?.avviatoAt
          ? elaborato.avviatoAt.toISOString()
          : null,
        consegnatoAt: elaborato?.consegnatoAt
          ? elaborato.consegnatoAt.toISOString()
          : null,
        aulaId: att.aulaId,
      };
    });
  }

  public async getAttivitaDettaglioConVerificaPin(
    studenteId: string,
    attivitaId: string,
    pinInserito: string,
  ): Promise<{
    attivitaId: string;
    titolo: string;
    descrizione: string | null;
    tempoLimiteMinuti: number;
    quesiti: QuesitoStudenteDTO[];
  }> {
    if (!pinInserito || !VINCOLI_DOMINIO.PIN_REGEX.test(pinInserito)) {
      throw new GDEValidationError(
        'Formato PIN non valido (attese 6 cifre numeriche).',
        'GDE_PIN_INVALIDO',
      );
    }

    const attivita = await prisma.attivitaDidattica.findUnique({
      where: { id: attivitaId },
      include: {
        pinAttivita: true,
        aula: {
          include: {
            studenti: {
              where: { studenteId },
            },
          },
        },
      },
    });

    if (!attivita) {
      throw new GDEContextError(
        'Attività didattica non trovata.',
        'GDE_ATTIVITA_NON_TROVATA',
      );
    }

    if (attivita.aula.studenti.length === 0) {
      throw new GDEContextError(
        'Lo studente non è iscritto all’aula virtuale di questa attività.',
        'GDE_STUDENTE_NON_ISCRITTO',
      );
    }

    if (attivita.stato !== StatoAttivita.RILASCIATA) {
      throw new GDEContextError(
        'L’attività non è attualmente rilasciata.',
        'GDE_ATTIVITA_NON_RILASCIATA',
      );
    }

    if (!attivita.pinAttivita || attivita.pinAttivita.codice !== pinInserito) {
      throw new GDEValidationError(
        'Codice PIN non corretto.',
        'GDE_PIN_NON_CORRETTO',
      );
    }

    const quesitiSanitizzati = this.sanitizzaQuesiti(attivita.quesiti);

    return {
      attivitaId: attivita.id,
      titolo: attivita.titolo,
      descrizione: attivita.descrizione,
      tempoLimiteMinuti: attivita.tempoLimite,
      quesiti: quesitiSanitizzati,
    };
  }

  public async getOrCreateElaboratoLazy(
    studenteId: string,
    attivitaId: string,
  ): Promise<SvolgimentoSessioneDTO> {
    return withTransaction(async (tx: StorageTransactionClient) => {
      const attivita = await tx.attivitaDidattica.findUnique({
        where: { id: attivitaId },
        include: {
          policy: {
            include: {
              policy: true,
            },
          },
          aula: {
            include: {
              studenti: {
                where: { studenteId },
              },
            },
          },
        },
      });

      if (!attivita) {
        throw new GDEContextError(
          'Attività didattica non trovata.',
          'GDE_ATTIVITA_NON_TROVATA',
        );
      }

      if (attivita.aula.studenti.length === 0) {
        throw new GDEContextError(
          'Lo studente non è iscritto all’aula di questa attività.',
          'GDE_STUDENTE_NON_ISCRITTO',
        );
      }

      if (attivita.stato !== StatoAttivita.RILASCIATA) {
        throw new GDEContextError(
          'L’attività non è rilasciata.',
          'GDE_ATTIVITA_NON_RILASCIATA',
        );
      }

      let elaborato = await tx.elaborato.findUnique({
        where: {
          studenteId_attivitaId: {
            studenteId,
            attivitaId,
          },
        },
      });

      if (!elaborato) {
        elaborato = await tx.elaborato.create({
          data: {
            studenteId,
            attivitaId,
            stato: StatoElaborato.IN_COMPILAZIONE,
            avviatoAt: new Date(),
            contenuto: [],
          },
        });
      }

      const quesitiSanitizzati = this.sanitizzaQuesiti(attivita.quesiti);
      const risposte = Array.isArray(elaborato.contenuto)
        ? (elaborato.contenuto as unknown as RispostaQuesito[])
        : [];

      const avviatoAtDate = new Date(elaborato.avviatoAt);
      const tempoLimiteMs = attivita.tempoLimite * 60 * 1000;
      const scadenzaAtDate = new Date(avviatoAtDate.getTime() + tempoLimiteMs);
      const now = new Date();
      const tempoResiduoSecondi = Math.max(
        0,
        Math.floor((scadenzaAtDate.getTime() - now.getTime()) / 1000),
      );

      const policyList = (attivita.policy || []).map((ap) => ({
        id: ap.policy.id,
        nome: ap.policy.nome,
        descrizione: ap.policy.descrizione,
        criteri: ap.policy.criteri,
      }));

      return {
        elaboratoId: elaborato.id,
        attivitaId: attivita.id,
        titoloAttivita: attivita.titolo,
        descrizione: attivita.descrizione,
        stato: elaborato.stato,
        quesiti: quesitiSanitizzati,
        risposte,
        tempoLimiteMinuti: attivita.tempoLimite,
        avviatoAt: avviatoAtDate.toISOString(),
        scadenzaAt: scadenzaAtDate.toISOString(),
        tempoResiduoSecondi,
        consegnatoAt: elaborato.consegnatoAt
          ? elaborato.consegnatoAt.toISOString()
          : null,
        policy: policyList,
      };
    });
  }

  public async getElaboratoById(elaboratoId: string, studenteId: string) {
    const elaborato = await prisma.elaborato.findUnique({
      where: { id: elaboratoId },
      include: {
        attivita: {
          include: {
            policy: {
              include: {
                policy: true,
              },
            },
          },
        },
      },
    });

    if (!elaborato) {
      throw new GDEContextError(
        'Elaborato non trovato.',
        'GDE_ELABORATO_NON_TROVATO',
      );
    }

    if (elaborato.studenteId !== studenteId) {
      throw new GDEContextError(
        'Accesso non autorizzato all’elaborato.',
        'GDE_ACCESSO_NON_AUTORIZZATO',
      );
    }

    return elaborato;
  }

  public async salvaProgressivo(
    elaboratoId: string,
    studenteId: string,
    risposte: RispostaQuesito[],
  ): Promise<void> {
    await withTransaction(async (tx: StorageTransactionClient) => {
      const elaborato = await tx.elaborato.findUnique({
        where: { id: elaboratoId },
      });

      if (!elaborato) {
        throw new GDEContextError(
          'Elaborato non trovato.',
          'GDE_ELABORATO_NON_TROVATO',
        );
      }

      if (elaborato.studenteId !== studenteId) {
        throw new GDEContextError(
          'Accesso non autorizzato all’elaborato.',
          'GDE_ACCESSO_NON_AUTORIZZATO',
        );
      }

      if (elaborato.stato !== StatoElaborato.IN_COMPILAZIONE) {
        throw new GDEStateTransitionError(
          'Impossibile salvare: l’elaborato non è più in compilazione.',
          'GDE_STATO_NON_VALIDO',
        );
      }

      await tx.elaborato.update({
        where: { id: elaboratoId },
        data: {
          contenuto: risposte as unknown as object[],
        },
      });
    });
  }

  public async consegnaElaborato(
    elaboratoId: string,
    studenteId: string,
    modalitaConsegna: 'VOLONTARIA' | 'SCADENZA_TEMPO',
  ): Promise<void> {
    void modalitaConsegna;
    await withTransaction(async (tx: StorageTransactionClient) => {
      const elaborato = await tx.elaborato.findUnique({
        where: { id: elaboratoId },
        include: { attivita: true },
      });

      if (!elaborato) {
        throw new GDEContextError(
          'Elaborato non trovato.',
          'GDE_ELABORATO_NON_TROVATO',
        );
      }

      if (elaborato.studenteId !== studenteId) {
        throw new GDEContextError(
          'Accesso non autorizzato all’elaborato.',
          'GDE_ACCESSO_NON_AUTORIZZATO',
        );
      }

      if (elaborato.stato === StatoElaborato.CONSEGNATO) {
        return;
      }

      if (elaborato.stato !== StatoElaborato.IN_COMPILAZIONE) {
        throw new GDEStateTransitionError(
          `Impossibile consegnare un elaborato nello stato ${elaborato.stato}.`,
          'GDE_STATO_NON_VALIDO',
        );
      }

      await tx.elaborato.update({
        where: { id: elaboratoId },
        data: {
          stato: StatoElaborato.CONSEGNATO,
          consegnatoAt: new Date(),
        },
      });
    });
  }

  public async abbandonaElaborato(
    elaboratoId: string,
    studenteId: string,
  ): Promise<void> {
    await withTransaction(async (tx: StorageTransactionClient) => {
      const elaborato = await tx.elaborato.findUnique({
        where: { id: elaboratoId },
      });

      if (!elaborato) {
        throw new GDEContextError(
          'Elaborato non trovato.',
          'GDE_ELABORATO_NON_TROVATO',
        );
      }

      if (elaborato.studenteId !== studenteId) {
        throw new GDEContextError(
          'Accesso non autorizzato all’elaborato.',
          'GDE_ACCESSO_NON_AUTORIZZATO',
        );
      }

      if (elaborato.stato === StatoElaborato.ABBANDONATO) {
        return;
      }

      if (elaborato.stato !== StatoElaborato.IN_COMPILAZIONE) {
        throw new GDEStateTransitionError(
          `Impossibile abbandonare un elaborato nello stato ${elaborato.stato}.`,
          'GDE_STATO_NON_VALIDO',
        );
      }

      await tx.elaborato.update({
        where: { id: elaboratoId },
        data: {
          stato: StatoElaborato.ABBANDONATO,
        },
      });
    });
  }
}

export const svolgimentoRepository = new SvolgimentoRepository();
