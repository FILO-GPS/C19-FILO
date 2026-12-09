import { prisma } from './prisma';
import type { StatoElaborato } from '../model';
import type {
  InputSalvataggioValutazioneDTO,
  RisultatoValutazioneDTO,
  ElaboratoValutazioneRecord,
  DettaglioElaboratoCompletoDTO,
} from '../control/valutazione.control';

export const valutazioneStorage = {
  async getElaboratoPerValutazione(
    elaboratoId: string,
  ): Promise<ElaboratoValutazioneRecord | null> {
    try {
      const elaborato = await prisma.elaborato.findUnique({
        where: { id: elaboratoId },
        include: {
          attivita: {
            include: {
              aula: true,
            },
          },
          reportAI: true,
          valutazione: true,
        },
      });

      if (!elaborato) {
        return null;
      }

      return {
        id: elaborato.id,
        stato: elaborato.stato as StatoElaborato,
        studenteId: elaborato.studenteId,
        docenteId: elaborato.attivita.docenteId,
        aulaId: elaborato.attivita.aulaId,
        reportAI: elaborato.reportAI
          ? {
              visualizzatoDalDocente: Boolean(
                elaborato.reportAI.visualizzatoDalDocente,
              ),
            }
          : null,
        valutazione: elaborato.valutazione
          ? {
              id: elaborato.valutazione.id,
              votoFinale: elaborato.valutazione.votoFinale
                ? Number(elaborato.valutazione.votoFinale)
                : null,
              commentoEsplicativo: elaborato.valutazione.commentoEsplicativo,
              correzioni: elaborato.valutazione.correzioni,
              analisiAI: elaborato.valutazione.analisiAI,
              bozza: Boolean(elaborato.valutazione.bozza),
              updatedAt: elaborato.valutazione.updatedAt,
            }
          : null,
      };
    } catch {
      return null;
    }
  },

  async getDettaglioElaboratoCompleto(
    elaboratoId: string,
  ): Promise<DettaglioElaboratoCompletoDTO | null> {
    try {
      const elaborato = await prisma.elaborato.findUnique({
        where: { id: elaboratoId },
        include: {
          studente: {
            select: {
              id: true,
              nome: true,
              cognome: true,
            },
          },
          attivita: {
            include: {
              aula: {
                select: {
                  id: true,
                  classe: true,
                  sezione: true,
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
        id: elaborato.id,
        stato: elaborato.stato as StatoElaborato,
        avviatoAt: elaborato.avviatoAt.toISOString(),
        consegnatoAt: elaborato.consegnatoAt
          ? elaborato.consegnatoAt.toISOString()
          : null,
        studente: {
          id: elaborato.studente.id,
          nome: elaborato.studente.nome,
          cognome: elaborato.studente.cognome,
        },
        aula: {
          id: elaborato.attivita.aula.id,
          classe: elaborato.attivita.aula.classe,
          sezione: elaborato.attivita.aula.sezione,
        },
        attivita: {
          id: elaborato.attivita.id,
          titolo: elaborato.attivita.titolo,
          quesiti: elaborato.attivita.quesiti,
        },
        contenuto: elaborato.contenuto,
      };
    } catch {
      return null;
    }
  },

  async upsertValutazione(
    elaboratoId: string,
    data: InputSalvataggioValutazioneDTO,
    nuovoStatoElaborato: StatoElaborato,
  ): Promise<RisultatoValutazioneDTO> {
    const isBozza = Boolean(data.isBozza);
    const votoDecimal =
      data.votoFinale !== undefined && data.votoFinale !== null
        ? data.votoFinale
        : null;

    const savedValutazione = await prisma.$transaction(async (tx) => {
      await tx.elaborato.update({
        where: { id: elaboratoId },
        data: {
          stato: nuovoStatoElaborato,
        },
      });

      return await tx.valutazioneElaborato.upsert({
        where: { elaboratoId },
        create: {
          elaboratoId,
          votoFinale: votoDecimal,
          commentoEsplicativo: data.commentoEsplicativo || null,
          correzioni: data.correzioni || null,
          analisiAI: data.analisiAI || null,
          bozza: isBozza,
        },
        update: {
          votoFinale: votoDecimal,
          commentoEsplicativo: data.commentoEsplicativo || null,
          correzioni: data.correzioni || null,
          analisiAI: data.analisiAI || null,
          bozza: isBozza,
        },
      });
    });

    return {
      id: savedValutazione.id,
      votoFinale: savedValutazione.votoFinale
        ? Number(savedValutazione.votoFinale)
        : null,
      commentoEsplicativo: savedValutazione.commentoEsplicativo,
      correzioni: savedValutazione.correzioni,
      analisiAI: savedValutazione.analisiAI,
      bozza: Boolean(savedValutazione.bozza),
      elaboratoId: savedValutazione.elaboratoId,
      statoElaborato: nuovoStatoElaborato,
      updatedAt: savedValutazione.updatedAt.toISOString(),
    };
  },

  async getValutazione(
    elaboratoId: string,
  ): Promise<RisultatoValutazioneDTO | null> {
    try {
      const elaborato = await prisma.elaborato.findUnique({
        where: { id: elaboratoId },
        include: {
          valutazione: true,
        },
      });

      if (!elaborato || !elaborato.valutazione) {
        return null;
      }

      const val = elaborato.valutazione;
      return {
        id: val.id,
        votoFinale: val.votoFinale ? Number(val.votoFinale) : null,
        commentoEsplicativo: val.commentoEsplicativo,
        correzioni: val.correzioni,
        analisiAI: val.analisiAI,
        bozza: Boolean(val.bozza),
        elaboratoId: val.elaboratoId,
        statoElaborato: elaborato.stato as StatoElaborato,
        updatedAt: val.updatedAt.toISOString(),
      };
    } catch {
      return null;
    }
  },

  async isDocenteAssociatoAdAula(
    docenteId: string,
    aulaId: string,
  ): Promise<boolean> {
    try {
      const associazione = await prisma.aulaDocente.findUnique({
        where: {
          aulaId_docenteId: {
            aulaId,
            docenteId,
          },
        },
      });
      if (associazione) {
        return true;
      }
      const attivita = await prisma.attivitaDidattica.findFirst({
        where: {
          aulaId,
          docenteId,
        },
      });
      return Boolean(attivita);
    } catch {
      return false;
    }
  },
};
