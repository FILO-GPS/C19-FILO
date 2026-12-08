import type {
  RisultatoValutazioneDTO,
  InputSalvataggioValutazioneDTO,
} from '../../../backend/src/control/valutazione.control';

export async function fetchValutazione(
  elaboratoId: string,
  token?: string,
): Promise<RisultatoValutazioneDTO> {
  const baseUrl =
    process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001/api';
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(
    `${baseUrl}/gde/elaborati/${elaboratoId}/valutazione`,
    {
      method: 'GET',
      headers,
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
  const baseUrl =
    process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001/api';
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(
    `${baseUrl}/gde/elaborati/${elaboratoId}/valutazione`,
    {
      method: 'POST',
      headers,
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
