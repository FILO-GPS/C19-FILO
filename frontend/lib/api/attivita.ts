export interface AulaVirtualeItem {
  id: string;
  classe: number;
  sezione: string;
  istituto?: { nome: string };
}

export type PolicyCodice = 'P01' | 'P04' | 'P05';

export interface PolicyCatalogoItem {
  id: string;
  codice: PolicyCodice;
  nome: string;
  descrizione: string;
  criteri?: string;
}

export interface QuesitoAttivitaPayload {
  id: string;
  tipologia: 'RISPOSTA_APERTA' | 'RISPOSTA_MULTIPLA';
  traccia: string;
  opzioni?: string[];
  indiceRispostaCorretta?: number;
}

export interface CreaAttivitaPayload {
  titolo: string;
  descrizione?: string;
  obiettiviDidattici: string;
  tempoLimite: number;
  aulaId: string;
  quesiti: QuesitoAttivitaPayload[];
  policyIds?: string[];
}

export interface AggiornaAttivitaPayload {
  titolo?: string;
  descrizione?: string;
  obiettiviDidattici?: string;
  tempoLimite?: number;
  quesiti?: QuesitoAttivitaPayload[];
  policyIds?: string[];
}

export interface AttivitaResponse {
  id: string;
  titolo: string;
  descrizione?: string | null;
  obiettiviDidattici: string;
  tempoLimite: number;
  pubblicata: boolean;
  stato: 'NON_PUBBLICATA' | 'RILASCIATA';
  aulaId: string;
  docenteId: string;
  quesiti: QuesitoAttivitaPayload[];
  aula?: AulaVirtualeItem;
  pinAttivita?: { codice: string } | null;
  policy?: Array<{
    policyId: string;
    policy: PolicyCatalogoItem;
  }>;
}

function getBaseUrl(): string {
  return process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001/api';
}

function getAuthHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }
  return headers;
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

export async function fetchAuleDocente(): Promise<AulaVirtualeItem[]> {
  const response = await fetch(`${getBaseUrl()}/gde/aule`, {
    method: 'GET',
    headers: getAuthHeaders(),
    credentials: 'include',
  });
  const data = await handleResponse<
    { aule?: AulaVirtualeItem[] } | AulaVirtualeItem[]
  >(response);
  if (Array.isArray(data)) return data;
  return Array.isArray(data?.aule) ? data.aule : [];
}

export async function fetchCatalogoPolicy(): Promise<PolicyCatalogoItem[]> {
  const response = await fetch(`${getBaseUrl()}/policy`, {
    method: 'GET',
    headers: getAuthHeaders(),
    credentials: 'include',
  });
  const data = await handleResponse<
    | PolicyCatalogoItem[]
    | { policies?: PolicyCatalogoItem[]; data?: PolicyCatalogoItem[] }
  >(response);

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.policies)) return data.policies;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

export async function fetchAttivitaDocente(): Promise<AttivitaResponse[]> {
  const response = await fetch(`${getBaseUrl()}/gde/attivita`, {
    method: 'GET',
    headers: getAuthHeaders(),
    credentials: 'include',
  });
  return handleResponse<AttivitaResponse[]>(response);
}

export async function fetchDettaglioAttivita(
  id: string,
): Promise<AttivitaResponse> {
  const response = await fetch(`${getBaseUrl()}/attivita/${id}`, {
    method: 'GET',
    headers: getAuthHeaders(),
    credentials: 'include',
  });
  return handleResponse<AttivitaResponse>(response);
}

export async function creaAttivita(
  payload: CreaAttivitaPayload,
): Promise<AttivitaResponse> {
  const response = await fetch(`${getBaseUrl()}/gde/attivita`, {
    method: 'POST',
    headers: getAuthHeaders(),
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  return handleResponse<AttivitaResponse>(response);
}

export async function aggiornaAttivita(
  id: string,
  payload: AggiornaAttivitaPayload,
): Promise<AttivitaResponse> {
  const response = await fetch(`${getBaseUrl()}/attivita/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  return handleResponse<AttivitaResponse>(response);
}

export async function rilasciaAttivita(id: string): Promise<AttivitaResponse> {
  const response = await fetch(`${getBaseUrl()}/gde/attivita/${id}/rilascia`, {
    method: 'POST',
    headers: getAuthHeaders(),
    credentials: 'include',
  });
  return handleResponse<AttivitaResponse>(response);
}
