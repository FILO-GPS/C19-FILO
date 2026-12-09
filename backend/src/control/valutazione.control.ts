import type { StatoElaborato, RuoloUtente } from '../model';
import { valutazioneStorage as defaultValutazioneStorage } from '../storage/valutazione.storage';

export interface ContestoUtenteAutenticato {
  id: string;
  ruolo: RuoloUtente;
  istitutoId: string | null;
}

export interface InputSalvataggioValutazioneDTO {
  votoFinale?: number | null;
  commentoEsplicativo?: string | null;
  correzioni?: string | null;
  analisiAI?: string | null;
  isBozza: boolean;
}

export interface RisultatoValutazioneDTO {
  id: string;
  votoFinale: number | null;
  commentoEsplicativo: string | null;
  correzioni: string | null;
  analisiAI: string | null;
  bozza: boolean;
  elaboratoId: string;
  statoElaborato: StatoElaborato;
  updatedAt: string;
}

export interface ElaboratoValutazioneRecord {
  id: string;
  stato: StatoElaborato;
  studenteId: string;
  docenteId?: string;
  aulaId: string;
  reportAI: {
    visualizzatoDalDocente: boolean;
  } | null;
  valutazione?: {
    id: string;
    votoFinale: number | null;
    commentoEsplicativo: string | null;
    correzioni: string | null;
    analisiAI: string | null;
    bozza: boolean;
    updatedAt: Date | string;
  } | null;
  [key: string]: unknown;
}
export interface DettaglioElaboratoCompletoDTO {
  id: string;
  stato: StatoElaborato;
  avviatoAt: string;
  consegnatoAt: string | null;
  studente: {
    id: string;
    nome: string;
    cognome: string;
  };
  aula: {
    id: string;
    classe: number;
    sezione: string;
  };
  attivita: {
    id: string;
    titolo: string;
    quesiti: unknown;
  };
  contenuto: unknown;
}

export interface StorageValutazionePort {
  getElaboratoPerValutazione(
    elaboratoId: string,
  ): Promise<ElaboratoValutazioneRecord | null>;
  getDettaglioElaboratoCompleto(
    elaboratoId: string,
  ): Promise<DettaglioElaboratoCompletoDTO | null>;
  upsertValutazione(
    elaboratoId: string,
    data: InputSalvataggioValutazioneDTO,
    nuovoStatoElaborato: StatoElaborato,
  ): Promise<RisultatoValutazioneDTO>;
  getValutazione(elaboratoId: string): Promise<RisultatoValutazioneDTO | null>;
  isDocenteAssociatoAdAula(docenteId: string, aulaId: string): Promise<boolean>;
}

const UUID_V4_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export class ValutazioneControl {
  constructor(
    private storage: StorageValutazionePort = defaultValutazioneStorage as unknown as StorageValutazionePort,
  ) {}

  private validaUuid(id: string): boolean {
    return UUID_V4_REGEX.test(id);
  }

  async salvaOAggiornaValutazione(
    elaboratoId: string,
    input: InputSalvataggioValutazioneDTO,
    utente: ContestoUtenteAutenticato,
  ): Promise<RisultatoValutazioneDTO> {
    if (!elaboratoId || !this.validaUuid(elaboratoId)) {
      const err = new Error('ID elaborato non valido (richiesto UUID v4).');
      (err as unknown as { statusCode: number }).statusCode = 400;
      throw err;
    }

    if (!utente || !utente.id || utente.ruolo !== 'DOCENTE') {
      const err = new Error(
        'Accesso non autorizzato (ruolo DOCENTE richiesto).',
      );
      (err as unknown as { statusCode: number }).statusCode = 403;
      throw err;
    }

    const elaborato =
      await this.storage.getElaboratoPerValutazione(elaboratoId);
    if (!elaborato) {
      const err = new Error('Elaborato non trovato.');
      (err as unknown as { statusCode: number }).statusCode = 404;
      throw err;
    }

    const associato = await this.storage.isDocenteAssociatoAdAula(
      utente.id,
      elaborato.aulaId,
    );
    if (!associato) {
      const err = new Error('Il docente non è autorizzato per questa aula.');
      (err as unknown as { statusCode: number }).statusCode = 403;
      throw err;
    }

    if (elaborato.stato !== 'CONSEGNATO' && elaborato.stato !== 'VALUTATO') {
      const err = new Error(
        'Impossibile valutare un elaborato non ancora consegnato.',
      );
      (err as unknown as { statusCode: number }).statusCode = 409;
      throw err;
    }

    const reportAI = elaborato.reportAI;
    if (!reportAI || reportAI.visualizzatoDalDocente !== true) {
      const err = new Error(
        'Presa visione del report AI obbligatoria prima di procedere con la valutazione.',
      );
      (err as unknown as { statusCode: number }).statusCode = 403;
      throw err;
    }

    const isBozza = Boolean(input.isBozza);

    if (!isBozza) {
      if (
        input.votoFinale === undefined ||
        input.votoFinale === null ||
        isNaN(Number(input.votoFinale))
      ) {
        const err = new Error('Il voto finale è obbligatorio.');
        (err as unknown as { statusCode: number }).statusCode = 400;
        throw err;
      }

      const votoNum = Number(input.votoFinale);
      if (votoNum < 0 || votoNum > 10) {
        const err = new Error(
          'Il voto finale deve essere compreso tra 0 e 10.',
        );
        (err as unknown as { statusCode: number }).statusCode = 400;
        throw err;
      }

      const decimalPart = votoNum.toString().split('.')[1];
      if (decimalPart && decimalPart.length > 2) {
        const err = new Error(
          'Il voto finale può avere al massimo 2 cifre decimali.',
        );
        (err as unknown as { statusCode: number }).statusCode = 400;
        throw err;
      }

      if (
        !input.commentoEsplicativo ||
        typeof input.commentoEsplicativo !== 'string' ||
        input.commentoEsplicativo.trim() === ''
      ) {
        const err = new Error('Il commento esplicativo è obbligatorio.');
        (err as unknown as { statusCode: number }).statusCode = 400;
        throw err;
      }
      if (input.commentoEsplicativo.length > 500) {
        const err = new Error(
          'Il commento esplicativo non può superare i 500 caratteri.',
        );
        (err as unknown as { statusCode: number }).statusCode = 400;
        throw err;
      }

      if (
        !input.analisiAI ||
        typeof input.analisiAI !== 'string' ||
        input.analisiAI.trim() === ''
      ) {
        const err = new Error("L'analisi sull'uso dell'AI è obbligatoria.");
        (err as unknown as { statusCode: number }).statusCode = 400;
        throw err;
      }
      if (input.analisiAI.length > 1000) {
        const err = new Error(
          "L'analisi sull'uso dell'AI non può superare i 1000 caratteri.",
        );
        (err as unknown as { statusCode: number }).statusCode = 400;
        throw err;
      }

      if (
        input.correzioni &&
        typeof input.correzioni === 'string' &&
        input.correzioni.length > 2000
      ) {
        const err = new Error(
          'Le correzioni non possono superare i 2000 caratteri.',
        );
        (err as unknown as { statusCode: number }).statusCode = 400;
        throw err;
      }
    }

    const nuovoStatoElaborato: StatoElaborato = isBozza
      ? elaborato.stato
      : 'VALUTATO';

    return await this.storage.upsertValutazione(
      elaboratoId,
      input,
      nuovoStatoElaborato,
    );
  }
  async getDettaglioElaborato(
    elaboratoId: string,
    utente: ContestoUtenteAutenticato,
  ): Promise<DettaglioElaboratoCompletoDTO> {
    if (!elaboratoId || !this.validaUuid(elaboratoId)) {
      const err = new Error('ID elaborato non valido (richiesto UUID v4).');
      (err as unknown as { statusCode: number }).statusCode = 400;
      throw err;
    }

    if (!utente || !utente.id || utente.ruolo !== 'DOCENTE') {
      const err = new Error(
        'Accesso non autorizzato (ruolo DOCENTE richiesto).',
      );
      (err as unknown as { statusCode: number }).statusCode = 403;
      throw err;
    }

    const dettaglio =
      await this.storage.getDettaglioElaboratoCompleto(elaboratoId);
    if (!dettaglio) {
      const err = new Error('Elaborato non trovato.');
      (err as unknown as { statusCode: number }).statusCode = 404;
      throw err;
    }

    const associato = await this.storage.isDocenteAssociatoAdAula(
      utente.id,
      dettaglio.aula.id,
    );
    if (!associato) {
      const err = new Error('Il docente non è autorizzato per questa aula.');
      (err as unknown as { statusCode: number }).statusCode = 403;
      throw err;
    }

    return dettaglio;
  }

  async consultaValutazione(
    elaboratoId: string,
    utente: ContestoUtenteAutenticato,
  ): Promise<RisultatoValutazioneDTO> {
    if (!elaboratoId || !this.validaUuid(elaboratoId)) {
      const err = new Error('ID elaborato non valido (richiesto UUID v4).');
      (err as unknown as { statusCode: number }).statusCode = 400;
      throw err;
    }

    if (!utente || !utente.id) {
      const err = new Error('Accesso non autorizzato.');
      (err as unknown as { statusCode: number }).statusCode = 403;
      throw err;
    }

    const elaborato =
      await this.storage.getElaboratoPerValutazione(elaboratoId);
    if (!elaborato) {
      const err = new Error('Elaborato non trovato.');
      (err as unknown as { statusCode: number }).statusCode = 404;
      throw err;
    }

    if (utente.ruolo === 'STUDENTE' && elaborato.studenteId !== utente.id) {
      const err = new Error(
        'Accesso non autorizzato alla valutazione di questo elaborato.',
      );
      (err as unknown as { statusCode: number }).statusCode = 403;
      throw err;
    }

    if (utente.ruolo === 'DOCENTE') {
      const associato = await this.storage.isDocenteAssociatoAdAula(
        utente.id,
        elaborato.aulaId,
      );
      if (!associato) {
        const err = new Error('Il docente non è autorizzato per questa aula.');
        (err as unknown as { statusCode: number }).statusCode = 403;
        throw err;
      }
    }

    const valutazione = await this.storage.getValutazione(elaboratoId);
    if (!valutazione) {
      const err = new Error(
        'Valutazione non ancora disponibile per questo elaborato.',
      );
      (err as unknown as { statusCode: number }).statusCode = 404;
      throw err;
    }

    if (utente.ruolo === 'STUDENTE' && valutazione.bozza) {
      const err = new Error(
        'La valutazione è ancora in bozza e non consultabile dallo studente.',
      );
      (err as unknown as { statusCode: number }).statusCode = 403;
      throw err;
    }

    return valutazione;
  }
}

export const valutazioneControl = new ValutazioneControl(
  defaultValutazioneStorage,
);
