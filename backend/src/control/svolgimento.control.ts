import {
  StatoElaborato,
  RiepilogoAttivitaStudenteDTO,
  QuesitoStudenteDTO,
  RispostaQuesito,
  SvolgimentoSessioneDTO,
  SalvataggioProgressoRispostaDTO,
  GDEValidationError,
  GDEStateTransitionError,
  QuesitoAttivita,
} from '../model';
import {
  SvolgimentoRepository,
  svolgimentoRepository,
} from '../model/svolgimento-repository';

export class SvolgimentoControl {
  constructor(private repo: SvolgimentoRepository = svolgimentoRepository) {}

  public sanitizzaQuesiti(quesitiRaw: unknown): QuesitoStudenteDTO[] {
    return this.repo.sanitizzaQuesiti(quesitiRaw);
  }

  private verificaEScaricaScadenza(
    avviatoAtStr: string | null,
    tempoLimiteMinuti: number,
    stato: StatoElaborato,
  ): boolean {
    if (!avviatoAtStr || stato !== StatoElaborato.IN_COMPILAZIONE) {
      return false;
    }
    const avviatoAt = new Date(avviatoAtStr);
    const scadenzaAt = new Date(
      avviatoAt.getTime() + tempoLimiteMinuti * 60_000,
    );
    return new Date() > scadenzaAt;
  }

  public async listaAttivitaStudente(
    studenteId: string,
  ): Promise<RiepilogoAttivitaStudenteDTO[]> {
    return this.repo.getAttivitaDisponibiliPerStudente(studenteId);
  }

  public async accediAttivitaConPin(
    studenteId: string,
    attivitaId: string,
    pinInserito: string,
  ): Promise<SvolgimentoSessioneDTO> {
    // 1. Verifica PIN e accesso attività
    await this.repo.getAttivitaDettaglioConVerificaPin(
      studenteId,
      attivitaId,
      pinInserito,
    );

    // 2. Creazione lazy o recupero elaborato
    let sessione = await this.repo.getOrCreateElaboratoLazy(
      studenteId,
      attivitaId,
    );

    // 3. Verifica timer server-side
    if (
      sessione.stato === StatoElaborato.IN_COMPILAZIONE &&
      this.verificaEScaricaScadenza(
        sessione.avviatoAt,
        sessione.tempoLimiteMinuti,
        sessione.stato,
      )
    ) {
      await this.repo.consegnaElaborato(
        sessione.elaboratoId,
        studenteId,
        'SCADENZA_TEMPO',
      );
      // Ricarica la sessione aggiornata dopo la consegna automatica per scadenza
      sessione = await this.repo.getOrCreateElaboratoLazy(
        studenteId,
        attivitaId,
      );
    }

    return sessione;
  }

  public async recuperaSessioneElaborato(
    studenteId: string,
    elaboratoId: string,
  ): Promise<SvolgimentoSessioneDTO> {
    const elaborato = await this.repo.getElaboratoById(elaboratoId, studenteId);
    const attivita = elaborato.attivita;

    const avviatoAtDate = elaborato.avviatoAt
      ? new Date(elaborato.avviatoAt)
      : new Date();
    const tempoLimiteMs = attivita.tempoLimite * 60 * 1000;
    const scadenzaAtDate = new Date(avviatoAtDate.getTime() + tempoLimiteMs);
    const now = new Date();

    let statoCorrente = elaborato.stato;
    if (
      statoCorrente === StatoElaborato.IN_COMPILAZIONE &&
      now > scadenzaAtDate
    ) {
      await this.repo.consegnaElaborato(
        elaborato.id,
        studenteId,
        'SCADENZA_TEMPO',
      );
      statoCorrente = StatoElaborato.CONSEGNATO;
    }

    const quesitiSanitizzati = this.repo.sanitizzaQuesiti(attivita.quesiti);
    const risposte = Array.isArray(elaborato.contenuto)
      ? (elaborato.contenuto as unknown as RispostaQuesito[])
      : [];
    const tempoResiduoSecondi =
      statoCorrente === StatoElaborato.IN_COMPILAZIONE
        ? Math.max(
            0,
            Math.floor((scadenzaAtDate.getTime() - now.getTime()) / 1000),
          )
        : 0;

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
      stato: statoCorrente,
      quesiti: quesitiSanitizzati,
      risposte,
      tempoLimiteMinuti: attivita.tempoLimite,
      avviatoAt: avviatoAtDate.toISOString(),
      scadenzaAt: scadenzaAtDate.toISOString(),
      tempoResiduoSecondi,
      consegnatoAt: elaborato.consegnatoAt
        ? elaborato.consegnatoAt.toISOString()
        : statoCorrente === StatoElaborato.CONSEGNATO
          ? new Date().toISOString()
          : null,
      policy: policyList,
    };
  }

  public async salvaProgresso(
    studenteId: string,
    elaboratoId: string,
    risposte: RispostaQuesito[],
  ): Promise<SalvataggioProgressoRispostaDTO> {
    // 1. Verifica che l'Elaborato esista e appartenga allo studente (GDEContextError se assente/non autorizzato)
    const elaborato = await this.repo.getElaboratoById(elaboratoId, studenteId);
    const attivita = elaborato.attivita;

    // 2. Verifica che lo stato sia IN_COMPILAZIONE (GDEStateTransitionError se già consegnato o abbandonato)
    if (elaborato.stato !== StatoElaborato.IN_COMPILAZIONE) {
      throw new GDEStateTransitionError(
        'Impossibile salvare il progresso: l’elaborato non è in compilazione.',
        'GDE_STATO_NON_VALIDO',
      );
    }

    // 3. Verifica il timer server-side (now >= scadenzaAt)
    const avviatoAtDate = elaborato.avviatoAt
      ? new Date(elaborato.avviatoAt)
      : new Date();
    const tempoLimiteMs = attivita.tempoLimite * 60 * 1000;
    const scadenzaAtDate = new Date(avviatoAtDate.getTime() + tempoLimiteMs);
    const now = new Date();

    if (now >= scadenzaAtDate) {
      await this.repo.consegnaElaborato(
        elaboratoId,
        studenteId,
        'SCADENZA_TEMPO',
      );
      throw new GDEStateTransitionError(
        'Tempo scaduto per il completamento dell’attività.',
        'GDE_TEMPO_SCADUTO',
      );
    }

    // 4. Valida ogni elemento di risposte rispetto ai quesiti dell'attività
    const quesitiList = Array.isArray(attivita.quesiti)
      ? (attivita.quesiti as unknown as QuesitoAttivita[])
      : [];
    const quesitiMap = new Map<string, QuesitoAttivita>();
    for (const q of quesitiList) {
      quesitiMap.set(q.id, q);
    }

    if (!Array.isArray(risposte)) {
      throw new GDEValidationError(
        'Le risposte devono essere un array.',
        'GDE_VALIDAZIONE_FALLITA',
      );
    }

    for (const r of risposte) {
      if (!r || typeof r.quesitoId !== 'string') {
        throw new GDEValidationError(
          'Formato risposta non valido.',
          'GDE_VALIDAZIONE_FALLITA',
        );
      }

      const quesito = quesitiMap.get(r.quesitoId);
      if (!quesito) {
        throw new GDEValidationError(
          `Quesito con ID ${r.quesitoId} non trovato nell’attività.`,
          'GDE_VALIDAZIONE_FALLITA',
        );
      }

      if (quesito.tipologia === 'RISPOSTA_APERTA') {
        if (typeof r.valore !== 'string') {
          throw new GDEValidationError(
            `Il valore per il quesito ${r.quesitoId} deve essere una stringa.`,
            'GDE_VALIDAZIONE_FALLITA',
          );
        }
      } else if (quesito.tipologia === 'RISPOSTA_MULTIPLA') {
        if (typeof r.valore !== 'number' || !Number.isInteger(r.valore)) {
          throw new GDEValidationError(
            `Il valore per il quesito multiplo ${r.quesitoId} deve essere un numero intero.`,
            'GDE_VALIDAZIONE_FALLITA',
          );
        }
        const opzioni = quesito.opzioni || [];
        if (r.valore < 0 || r.valore >= opzioni.length) {
          throw new GDEValidationError(
            `Il valore per il quesito multiplo ${r.quesitoId} è fuori intervallo (0..${opzioni.length - 1}).`,
            'GDE_VALIDAZIONE_FALLITA',
          );
        }
      } else {
        throw new GDEValidationError(
          `Tipologia quesito non supportata: ${String((quesito as { tipologia?: unknown }).tipologia)}`,
          'GDE_VALIDAZIONE_FALLITA',
        );
      }
    }

    // 5. Persisti le risposte tramite il metodo transazionale del repository e restituisci il DTO di conferma salvataggio
    await this.repo.salvaProgressivo(elaboratoId, studenteId, risposte);

    const tempoResiduoSecondi = Math.max(
      0,
      Math.floor((scadenzaAtDate.getTime() - now.getTime()) / 1000),
    );

    return {
      elaboratoId: elaborato.id,
      stato: StatoElaborato.IN_COMPILAZIONE,
      risposte,
      tempoResiduoSecondi,
      salvatoAt: new Date().toISOString(),
    };
  }
  public async consegnaElaborato(params: {
    elaboratoId: string;
    studenteId: string;
    automaticoPerScadenza?: boolean;
  }): Promise<SvolgimentoSessioneDTO> {
    const elaborato = await this.repo.getElaboratoById(
      params.elaboratoId,
      params.studenteId,
    );
    const attivita = elaborato.attivita;

    if (elaborato.stato === StatoElaborato.CONSEGNATO) {
      return this.recuperaSessioneElaborato(
        params.studenteId,
        params.elaboratoId,
      );
    }

    if (elaborato.stato === StatoElaborato.ABBANDONATO) {
      throw new GDEStateTransitionError(
        'Impossibile consegnare un elaborato già abbandonato.',
        'GDE_STATO_NON_VALIDO',
      );
    }

    const avviatoAtDate = elaborato.avviatoAt
      ? new Date(elaborato.avviatoAt)
      : new Date();
    const tempoLimiteMs = attivita.tempoLimite * 60 * 1000;
    const scadenzaAtDate = new Date(avviatoAtDate.getTime() + tempoLimiteMs);
    const now = new Date();

    const tempoScaduto = now >= scadenzaAtDate;
    const modalitaConsegna =
      params.automaticoPerScadenza || tempoScaduto
        ? 'SCADENZA_TEMPO'
        : 'VOLONTARIA';

    await this.repo.consegnaElaborato(
      params.elaboratoId,
      params.studenteId,
      modalitaConsegna,
    );

    return this.recuperaSessioneElaborato(
      params.studenteId,
      params.elaboratoId,
    );
  }

  public async abbandonaAttivita(params: {
    elaboratoId: string;
    studenteId: string;
  }): Promise<{
    elaboratoId: string;
    stato: StatoElaborato;
    abbandonatoAt: string;
  }> {
    const elaborato = await this.repo.getElaboratoById(
      params.elaboratoId,
      params.studenteId,
    );

    if (
      elaborato.stato === StatoElaborato.CONSEGNATO ||
      elaborato.stato === StatoElaborato.ABBANDONATO
    ) {
      throw new GDEStateTransitionError(
        `Impossibile abbandonare un elaborato nello stato ${elaborato.stato}.`,
        'GDE_STATO_NON_VALIDO',
      );
    }

    if (elaborato.stato !== StatoElaborato.IN_COMPILAZIONE) {
      throw new GDEStateTransitionError(
        `Impossibile abbandonare un elaborato nello stato ${elaborato.stato}.`,
        'GDE_STATO_NON_VALIDO',
      );
    }

    await this.repo.abbandonaElaborato(params.elaboratoId, params.studenteId);

    return {
      elaboratoId: elaborato.id,
      stato: StatoElaborato.ABBANDONATO,
      abbandonatoAt: new Date().toISOString(),
    };
  }
}

export const svolgimentoControl = new SvolgimentoControl();
