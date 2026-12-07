import type { ReportIndividualeDTO } from '../../../backend/src/control/report.control';

export async function fetchReportIndividuale(
  elaboratoId: string,
): Promise<ReportIndividualeDTO> {
  const baseUrl =
    process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001/api';
  const response = await fetch(`${baseUrl}/elaborati/${elaboratoId}/report`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
  });

  if (!response.ok) {
    const errorBody = await response
      .json()
      .catch(() => ({ error: 'Errore di comunicazione con il server.' }));
    throw new Error(errorBody.error || `Errore HTTP ${response.status}`);
  }

  return response.json();
}
