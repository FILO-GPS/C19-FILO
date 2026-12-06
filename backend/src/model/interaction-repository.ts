import { prisma } from '../storage/prisma';
import {
  withTransaction,
  StorageTransactionClient,
} from '../storage/transaction';
import { EsitoInterazione, SceltaSocratica } from './gip';

export interface DettaglioElaboratoAttivitaPolicy {
  elaboratoId: string;
  studenteId: string;
  attivitaId: string;
  titoloAttivita: string;
  policyList: {
    id: string;
    nome: string;
    criteri: string;
  }[];
}

export class InteractionRepository {
  async recuperaElaboratoAttivitaPolicy(
    elaboratoId: string,
  ): Promise<DettaglioElaboratoAttivitaPolicy | null> {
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
      return null;
    }

    return {
      elaboratoId: elaborato.id,
      studenteId: elaborato.studenteId,
      attivitaId: elaborato.attivitaId,
      titoloAttivita: elaborato.attivita.titolo,
      policyList: elaborato.attivita.policy.map((ap) => ({
        id: ap.policy.id,
        nome: ap.policy.nome,
        criteri: ap.policy.criteri,
      })),
    };
  }

  async tracciaInterazioneAI(params: {
    elaboratoId: string;
    servizioAI?: string;
    esitoInterazione: EsitoInterazione;
    sceltaSocratica?: SceltaSocratica | null;
    testoOriginale: string;
    testoRiformulato?: string | null;
    timestamp?: Date;
  }): Promise<{ reportId: string; registroId: string; promptId: string }> {
    return withTransaction(async (tx: StorageTransactionClient) => {
      // a) upsert su ReportAI per elaboratoId
      const reportAI = await tx.reportAI.upsert({
        where: { elaboratoId: params.elaboratoId },
        create: {
          elaboratoId: params.elaboratoId,
          contenutoReport: '',
          percentualeAI: 0,
          visualizzatoDalDocente: false,
          scaricato: false,
        },
        update: {},
      });

      const servizioAI = params.servizioAI ?? 'ChatGPT';
      const sceltaSocraticaValida =
        params.esitoInterazione === EsitoInterazione.CONFORME ||
        params.esitoInterazione === EsitoInterazione.SBLOCCATO_ANOMALIA
          ? null
          : (params.sceltaSocratica ?? null);

      // b) create su RegistroInterazioniAI
      const registro = await tx.registroInterazioniAI.create({
        data: {
          reportId: reportAI.id,
          servizioAI,
          esitoInterazione: params.esitoInterazione,
          sceltaSocratica: sceltaSocraticaValida,
          timestamp: params.timestamp ?? new Date(),
        },
      });

      // c) create su Prompt
      const prompt = await tx.prompt.create({
        data: {
          registroId: registro.id,
          testoOriginale: params.testoOriginale,
          testoRiformulato: params.testoRiformulato ?? null,
        },
      });

      return {
        reportId: reportAI.id,
        registroId: registro.id,
        promptId: prompt.id,
      };
    });
  }

  async aggiornaDecisioneInterazione(params: {
    registroId: string;
    esitoInterazione: EsitoInterazione;
    sceltaSocratica: SceltaSocratica;
    testoRiformulato?: string | null;
  }): Promise<void> {
    await withTransaction(async (tx: StorageTransactionClient) => {
      const sceltaSocraticaValida =
        params.esitoInterazione === EsitoInterazione.CONFORME ||
        params.esitoInterazione === EsitoInterazione.SBLOCCATO_ANOMALIA
          ? null
          : params.sceltaSocratica;

      await tx.registroInterazioniAI.update({
        where: { id: params.registroId },
        data: {
          esitoInterazione: params.esitoInterazione,
          sceltaSocratica: sceltaSocraticaValida,
        },
      });

      if (params.testoRiformulato !== undefined) {
        await tx.prompt.update({
          where: { registroId: params.registroId },
          data: {
            testoRiformulato: params.testoRiformulato,
          },
        });
      }
    });
  }
}

export const interactionRepository = new InteractionRepository();
