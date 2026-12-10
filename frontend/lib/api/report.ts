import type { ReportIndividualeDTO } from '../../../backend/src/control/report.control';

const RAW_API_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:3001';
const API_BASE_URL = `${RAW_API_URL.replace(/\/api\/?$/, '')}/api`;

function getAuthHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  const token =
    typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

export async function fetchReportIndividuale(
  elaboratoId: string,
): Promise<ReportIndividualeDTO> {
  const response = await fetch(
    `${API_BASE_URL}/elaborati/${elaboratoId}/report`,
    {
      method: 'GET',
      headers: getAuthHeaders(),
      credentials: 'include',
    },
  );

  if (!response.ok) {
    const errorBody = await response
      .json()
      .catch(() => ({ error: 'Errore di comunicazione con il server.' }));
    throw new Error(errorBody.error || `Errore HTTP ${response.status}`);
  }

  return response.json();
}
export async function scaricaReportIndividuale(
  elaboratoId: string,
): Promise<ReportIndividualeDTO> {
  const response = await fetch(
    `${API_BASE_URL}/elaborati/${elaboratoId}/report`,
    {
      method: 'POST',
      headers: getAuthHeaders(),
      credentials: 'include',
    },
  );

  if (!response.ok) {
    const errorBody = await response
      .json()
      .catch(() => ({ error: 'Errore di comunicazione con il server.' }));
    throw new Error(errorBody.error || `Errore HTTP ${response.status}`);
  }

  return response.json();
}
export async function segnaReportVisualizzato(
  elaboratoId: string,
): Promise<ReportIndividualeDTO> {
  const response = await fetch(
    `${API_BASE_URL}/elaborati/${elaboratoId}/report`,
    {
      method: 'PATCH',
      headers: getAuthHeaders(),
      credentials: 'include',
    },
  );

  if (!response.ok) {
    const errorBody = await response
      .json()
      .catch(() => ({ error: 'Errore di comunicazione con il server.' }));
    throw new Error(errorBody.error || `Errore HTTP ${response.status}`);
  }

  return response.json();
}
