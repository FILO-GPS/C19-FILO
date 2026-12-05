export type StatoElaborato =
  'IN_COMPILAZIONE' | 'CONSEGNATO' | 'ABBANDONATO' | 'VALUTATO';

export interface QuesitoStudenteDTO {
  id: string;
  tipologia: 'RISPOSTA_APERTA' | 'RISPOSTA_MULTIPLA';
  traccia: string;
  opzioni?: string[];
}

export interface RiepilogoAttivitaStudenteDTO {
  attivitaId: string;
  titolo: string;
  descrizione: string | null;
  obiettiviDidattici: string;
  tempoLimiteMinuti: number;
  statoAttivita: string;
  elaboratoId: string | null;
  statoElaborato: StatoElaborato | null;
  avviatoAt: string | null;
  consegnatoAt: string | null;
  aulaId: string;
}

export interface RispostaQuesito {
  quesitoId: string;
  valore: string | number;
}

export interface SvolgimentoSessioneDTO {
  elaboratoId: string;
  attivitaId: string;
  titoloAttivita: string;
  descrizione: string | null;
  stato: StatoElaborato;
  quesiti: QuesitoStudenteDTO[];
  risposte: RispostaQuesito[];
  tempoLimiteMinuti: number;
  avviatoAt: string;
  scadenzaAt: string;
  tempoResiduoSecondi: number;
  consegnatoAt: string | null;
}

export interface SalvataggioProgressivoPayload {
  elaboratoId: string;
  studenteId: string;
  risposte: RispostaQuesito[];
}

export interface SalvataggioProgressoRispostaDTO {
  elaboratoId: string;
  stato: StatoElaborato;
  risposte: RispostaQuesito[];
  tempoResiduoSecondi: number;
  salvatoAt: string;
}

export interface ConsegnaAttivitaPayload {
  elaboratoId: string;
  studenteId: string;
  modalitaConsegna: 'VOLONTARIA' | 'SCADENZA_TEMPO';
}

export interface AbbandonoAttivitaPayload {
  elaboratoId: string;
  studenteId: string;
}

function getBaseUrl(): string {
  return process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001/api';
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const errorBody = await response
      .json()
      .catch(() => ({ error: 'Errore di comunicazione con il server.' }));
    throw new Error(errorBody.error || `Errore HTTP ${response.status}`);
  }
  return response.json();
}

/**
 * 1. GET /api/attivita
 * Elenca le attività didattiche disponibili per lo studente autenticato.
 */
export async function fetchListaAttivita(): Promise<
  RiepilogoAttivitaStudenteDTO[]
> {
  const baseUrl = getBaseUrl();
  const response = await fetch(`${baseUrl}/attivita`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
  });
  return handleResponse<RiepilogoAttivitaStudenteDTO[]>(response);
}

/**
 * 2. POST /api/attivita/[attivitaId]/accedi
 * Accede all'attività inserendo il PIN (creazione lazy o recupero elaborato).
 */
export async function accediAttivita(
  attivitaId: string,
  pin: string,
): Promise<SvolgimentoSessioneDTO> {
  const baseUrl = getBaseUrl();
  const response = await fetch(`${baseUrl}/attivita/${attivitaId}/accedi`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify({ pin }),
  });
  return handleResponse<SvolgimentoSessioneDTO>(response);
}

/**
 * 3. GET /api/elaborati/[elaboratoId]
 * Recupera la sessione di svolgimento attiva dell'elaborato.
 */
export async function fetchSessioneElaborato(
  elaboratoId: string,
): Promise<SvolgimentoSessioneDTO> {
  const baseUrl = getBaseUrl();
  const response = await fetch(`${baseUrl}/elaborati/${elaboratoId}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
  });
  return handleResponse<SvolgimentoSessioneDTO>(response);
}

/**
 * 4. POST /api/elaborati/[elaboratoId]/salva
 * Salvataggio progressivo delle risposte in compilazione.
 */
export async function salvaProgressoElaborato(
  elaboratoId: string,
  risposte: RispostaQuesito[],
): Promise<SalvataggioProgressoRispostaDTO> {
  const baseUrl = getBaseUrl();
  const response = await fetch(`${baseUrl}/elaborati/${elaboratoId}/salva`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify({ risposte }),
  });
  return handleResponse<SalvataggioProgressoRispostaDTO>(response);
}

/**
 * 5. POST /api/elaborati/[elaboratoId]/consegna
 * Consegna volontaria o automatica per scadenza tempo dell'elaborato.
 */
export async function consegnaElaborato(
  elaboratoId: string,
  automaticoPerScadenza?: boolean,
): Promise<SvolgimentoSessioneDTO> {
  const baseUrl = getBaseUrl();
  const response = await fetch(`${baseUrl}/elaborati/${elaboratoId}/consegna`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify({ automaticoPerScadenza: !!automaticoPerScadenza }),
  });
  return handleResponse<SvolgimentoSessioneDTO>(response);
}

/**
 * 6. POST /api/elaborati/[elaboratoId]/abbandona
 * Abbandono dell'attività in corso.
 */
export async function abbandonaElaborato(
  elaboratoId: string,
): Promise<{
  elaboratoId: string;
  stato: StatoElaborato;
  abbandonatoAt: string;
}> {
  const baseUrl = getBaseUrl();
  const response = await fetch(
    `${baseUrl}/elaborati/${elaboratoId}/abbandona`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    },
  );
  return handleResponse<{
    elaboratoId: string;
    stato: StatoElaborato;
    abbandonatoAt: string;
  }>(response);
}
