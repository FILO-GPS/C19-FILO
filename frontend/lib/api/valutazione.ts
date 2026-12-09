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
  statoElaborato: 'CONSEGNATO' | 'VALUTATO';
  updatedAt: string;
}

export interface DettaglioElaboratoCompletoDTO {
  id: string;
  stato: string;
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

const RAW_API_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:3001';
const API_BASE_URL = `${RAW_API_URL.replace(/\/api\/?$/, '')}/api`;

function getAuthHeaders(token?: string): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  const resolvedToken =
    token ??
    (typeof window !== 'undefined' ? localStorage.getItem('token') : null);
  if (resolvedToken) {
    headers['Authorization'] = `Bearer ${resolvedToken}`;
  }
  return headers;
}

export async function fetchValutazione(
  elaboratoId: string,
  token?: string,
): Promise<RisultatoValutazioneDTO> {
  const response = await fetch(
    `${API_BASE_URL}/gde/elaborati/${elaboratoId}/valutazione`,
    {
      method: 'GET',
      headers: getAuthHeaders(token),
      credentials: 'include',
    },
  );

  const data = await response.json();
  if (!response.ok) {
    throw new Error(
      data.message || 'Errore durante il recupero della valutazione.',
    );
  }

  return data as RisultatoValutazioneDTO;
}

export async function salvaValutazione(
  elaboratoId: string,
  payload: InputSalvataggioValutazioneDTO,
  token?: string,
): Promise<RisultatoValutazioneDTO> {
  const response = await fetch(
    `${API_BASE_URL}/gde/elaborati/${elaboratoId}/valutazione`,
    {
      method: 'POST',
      headers: getAuthHeaders(token),
      credentials: 'include',
      body: JSON.stringify(payload),
    },
  );

  const data = await response.json();
  if (!response.ok) {
    throw new Error(
      data.message || 'Errore durante il salvataggio della valutazione.',
    );
  }

  return data as RisultatoValutazioneDTO;
}

export async function fetchDettaglioElaborato(
  elaboratoId: string,
  token?: string,
): Promise<DettaglioElaboratoCompletoDTO> {
  const response = await fetch(`${API_BASE_URL}/gde/elaborati/${elaboratoId}`, {
    method: 'GET',
    headers: getAuthHeaders(token),
    credentials: 'include',
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(
      data.message ||
        "Errore durante il recupero del dettaglio dell'elaborato.",
    );
  }

  return data as DettaglioElaboratoCompletoDTO;
}
