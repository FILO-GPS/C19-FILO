import type {
  EsitoInterazione,
  RuoloUtente,
  SceltaSocratica,
  StatoElaborato,
} from '../model';
import { reportStorage as defaultReportStorage } from '../storage/report.storage';

export interface ContestoUtenteAutenticato {
  id: string;
  ruolo: RuoloUtente;
  istitutoId: string | null;
}

export interface DettaglioInterazioneReportDTO {
  id: string;
  servizioAI: string;
  esitoInterazione: EsitoInterazione;
  sceltaSocratica: SceltaSocratica | null;
  timestamp: string;
  testoOriginale: string;
  testoRiformulato: string | null;
}

export interface MetricheUtilizzoAIDTO {
  totaleInterazioni: number;
  interazioniConformi: number;
  interazioniNonConformi: number;
  suggerimentiAccettati: number;
  suggerimentiIgnorati: number;
  promptRiformulati: number;
  sbloccatiPerAnomalia: number;
  percentualeAI: number;
}

export interface ReportIndividualeDTO {
  reportId: string;
  elaboratoId: string;
  statoElaborato: StatoElaborato;
  visualizzatoDalDocente: boolean;
  scaricato: boolean;
  studente: { id: string; nome: string; cognome: string };
  attivita: { id: string; titolo: string };
  aula: { id: string; classe: number; sezione: string };
  contenutoReport: string;
  metriche: MetricheUtilizzoAIDTO;
  interazioni: DettaglioInterazioneReportDTO[];
  aggiornatoAt: string;
}

const UUID_V4_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export interface PromptRecord {
  id: string;
  testoOriginale: string;
  testoRiformulato: string | null;
  [key: string]: unknown;
}

export interface InterazioneRecord {
  id: string;
  servizioAI: string;
  esitoInterazione: EsitoInterazione;
  sceltaSocratica: SceltaSocratica | null;
  timestamp: Date | string;
  prompt?: PromptRecord | null;
  [key: string]: unknown;
}

export interface ReportAIRecord {
  id: string;
  elaboratoId: string;
  contenutoReport: string;
  percentualeAI: number;
  visualizzatoDalDocente: boolean;
  scaricato: boolean;
  updatedAt: Date | string;
  interazioni?: InterazioneRecord[];
  [key: string]: unknown;
}

export interface StudenteRecord {
  id: string;
  nome: string;
  cognome: string;
  [key: string]: unknown;
}

export interface AulaRecord {
  id: string;
  classe: number;
  sezione: string;
  [key: string]: unknown;
}

export interface AttivitaRecord {
  id: string;
  titolo: string;
  aula: AulaRecord;
  [key: string]: unknown;
}

export interface ElaboratoConDettagliRecord {
  id: string;
  stato: StatoElaborato;
  studente: StudenteRecord;
  attivita: AttivitaRecord;
  reportAI: ReportAIRecord | null;
  [key: string]: unknown;
}

export interface StorageReportPort {
  getElaboratoConDettagli(
    elaboratoId: string,
  ): Promise<ElaboratoConDettagliRecord | null>;
  upsertReportIniziale(elaboratoId: string): Promise<ReportAIRecord>;
  updateReportAggiornato(
    reportId: string,
    contenutoReport: string,
    percentualeAI: number,
  ): Promise<ReportAIRecord>;
  segnaReportVisualizzato(
    reportId: string,
    visualizzatoDalDocente: boolean,
  ): Promise<ReportAIRecord>;
  segnaReportScaricato(
    reportId: string,
    scaricato: boolean,
  ): Promise<ReportAIRecord>;
  isDocenteAssociatoAdAula(docenteId: string, aulaId: string): Promise<boolean>;
}

export class ReportControl {
  constructor(
    private storage: StorageReportPort = defaultReportStorage as unknown as StorageReportPort,
  ) {}

  private validaUuid(id: string): boolean {
    return UUID_V4_REGEX.test(id);
  }

  async generaOConsultaReportIndividuale(
    elaboratoId: string,
    utente: ContestoUtenteAutenticato,
  ): Promise<ReportIndividualeDTO> {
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

    const elaborato = await this.storage.getElaboratoConDettagli(elaboratoId);
    if (!elaborato) {
      const err = new Error('Elaborato non trovato.');
      (err as unknown as { statusCode: number }).statusCode = 404;
      throw err;
    }

    const aulaId = elaborato.attivita.aula.id;
    const associato = await this.storage.isDocenteAssociatoAdAula(
      utente.id,
      aulaId,
    );
    if (!associato) {
      const err = new Error(
        'Docente non associato all’aula virtuale dell’attività.',
      );
      (err as unknown as { statusCode: number }).statusCode = 403;
      throw err;
    }

    let reportRecord = elaborato.reportAI;
    if (!reportRecord) {
      reportRecord = await this.storage.upsertReportIniziale(elaboratoId);
    }

    const interazioniRaw = reportRecord.interazioni || [];
    const totaleInterazioni = interazioniRaw.length;

    let interazioniConformi = 0;
    let interazioniNonConformi = 0;
    let suggerimentiAccettati = 0;
    let suggerimentiIgnorati = 0;
    let promptRiformulati = 0;
    let sbloccatiPerAnomalia = 0;

    const interazioniDTO: DettaglioInterazioneReportDTO[] = interazioniRaw.map(
      (interazione) => {
        if (interazione.esitoInterazione === 'CONFORME') {
          interazioniConformi++;
        } else {
          interazioniNonConformi++;
        }

        if (interazione.sceltaSocratica === 'ACCETTA_SUGGERIMENTO') {
          suggerimentiAccettati++;
        } else if (interazione.sceltaSocratica === 'IGNORA_E_PROCEDI') {
          suggerimentiIgnorati++;
        } else if (interazione.sceltaSocratica === 'RIFORMULA_TU') {
          promptRiformulati++;
        }

        if (interazione.esitoInterazione === 'SBLOCCATO_ANOMALIA') {
          sbloccatiPerAnomalia++;
        }

        const promptObj = interazione.prompt;
        const timestampVal = interazione.timestamp;
        const timestampStr =
          timestampVal instanceof Date
            ? timestampVal.toISOString()
            : String(timestampVal);

        return {
          id: String(interazione.id),
          servizioAI: String(interazione.servizioAI),
          esitoInterazione: interazione.esitoInterazione as EsitoInterazione,
          sceltaSocratica:
            (interazione.sceltaSocratica as SceltaSocratica) ?? null,
          timestamp: timestampStr,
          testoOriginale: promptObj?.testoOriginale
            ? String(promptObj.testoOriginale)
            : '',
          testoRiformulato: promptObj?.testoRiformulato
            ? String(promptObj.testoRiformulato)
            : null,
        };
      },
    );

    let percentualeAI = 0;
    if (totaleInterazioni > 0) {
      percentualeAI = Math.min(
        100,
        Math.round((interazioniNonConformi / totaleInterazioni) * 100 * 10) /
          10,
      );
    }

    let contenutoReport = '';
    const studenteObj = elaborato.studente;
    const attivitaObj = elaborato.attivita;
    if (totaleInterazioni === 0) {
      contenutoReport =
        "Nel report non risultano interazioni con strumenti di IA durante l'attività.";
    } else {
      contenutoReport = `Report di utilizzo IA per ${studenteObj.nome} ${studenteObj.cognome} sull'attività "${attivitaObj.titolo}". Totale interazioni: ${totaleInterazioni}. Interazioni conformi: ${interazioniConformi}, non conformi: ${interazioniNonConformi}. Percentuale di utilizzo anomalo/AI: ${percentualeAI}%.`;
    }

    const updatedReport = await this.storage.updateReportAggiornato(
      String(reportRecord.id),
      contenutoReport,
      percentualeAI,
    );

    const metriche: MetricheUtilizzoAIDTO = {
      totaleInterazioni,
      interazioniConformi,
      interazioniNonConformi,
      suggerimentiAccettati,
      suggerimentiIgnorati,
      promptRiformulati,
      sbloccatiPerAnomalia,
      percentualeAI,
    };

    const aulaObj = attivitaObj.aula;
    const updatedAtVal = updatedReport.updatedAt;
    const updatedAtStr =
      updatedAtVal instanceof Date
        ? updatedAtVal.toISOString()
        : String(updatedAtVal);

    return {
      reportId: String(updatedReport.id),
      elaboratoId: String(elaborato.id),
      statoElaborato: elaborato.stato as StatoElaborato,
      visualizzatoDalDocente: Boolean(updatedReport.visualizzatoDalDocente),
      scaricato: Boolean(updatedReport.scaricato),
      studente: {
        id: String(studenteObj.id),
        nome: String(studenteObj.nome),
        cognome: String(studenteObj.cognome),
      },
      attivita: {
        id: String(attivitaObj.id),
        titolo: String(attivitaObj.titolo),
      },
      aula: {
        id: String(aulaObj.id),
        classe: Number(aulaObj.classe),
        sezione: String(aulaObj.sezione),
      },
      contenutoReport: String(updatedReport.contenutoReport),
      metriche,
      interazioni: interazioniDTO,
      aggiornatoAt: updatedAtStr,
    };
  }

  async segnaReportVisualizzatoDocente(
    elaboratoId: string,
    utente: ContestoUtenteAutenticato,
  ): Promise<ReportIndividualeDTO> {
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

    const elaborato = await this.storage.getElaboratoConDettagli(elaboratoId);
    if (!elaborato) {
      const err = new Error('Elaborato non trovato.');
      (err as unknown as { statusCode: number }).statusCode = 404;
      throw err;
    }

    const aulaId = elaborato.attivita.aula.id;
    const associato = await this.storage.isDocenteAssociatoAdAula(
      utente.id,
      aulaId,
    );
    if (!associato) {
      const err = new Error(
        'Docente non associato all’aula virtuale dell’attività.',
      );
      (err as unknown as { statusCode: number }).statusCode = 403;
      throw err;
    }

    let reportRecord = elaborato.reportAI;
    if (!reportRecord) {
      reportRecord = await this.storage.upsertReportIniziale(elaboratoId);
    }

    await this.storage.segnaReportVisualizzato(String(reportRecord.id), true);

    return this.generaOConsultaReportIndividuale(elaboratoId, utente);
  }

  async segnaReportScaricatoDocente(
    elaboratoId: string,
    utente: ContestoUtenteAutenticato,
  ): Promise<ReportIndividualeDTO> {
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

    const elaborato = await this.storage.getElaboratoConDettagli(elaboratoId);
    if (!elaborato) {
      const err = new Error('Elaborato non trovato.');
      (err as unknown as { statusCode: number }).statusCode = 404;
      throw err;
    }

    const aulaId = elaborato.attivita.aula.id;
    const associato = await this.storage.isDocenteAssociatoAdAula(
      utente.id,
      aulaId,
    );
    if (!associato) {
      const err = new Error(
        'Docente non associato all’aula virtuale dell’attività.',
      );
      (err as unknown as { statusCode: number }).statusCode = 403;
      throw err;
    }

    let reportRecord = elaborato.reportAI;
    if (!reportRecord) {
      reportRecord = await this.storage.upsertReportIniziale(elaboratoId);
    }

    await this.storage.segnaReportScaricato(String(reportRecord.id), true);

    return this.generaOConsultaReportIndividuale(elaboratoId, utente);
  }

  async verificaPresaVisioneReport(elaboratoId: string): Promise<boolean> {
    if (!elaboratoId || !this.validaUuid(elaboratoId)) {
      return false;
    }
    const elaborato = await this.storage.getElaboratoConDettagli(elaboratoId);
    if (!elaborato || !elaborato.reportAI) {
      return false;
    }
    const reportObj = elaborato.reportAI;
    return reportObj.visualizzatoDalDocente === true;
  }
}

export const reportControl = new ReportControl();
