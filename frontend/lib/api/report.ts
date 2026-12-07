import type { ReportIndividualeDTO } from '../../../backend/src/control/report.control';

export async function fetchReportIndividuale(
  elaboratoId: string,
): Promise<ReportIndividualeDTO> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
  const baseUrl = apiUrl.replace(/\/api\/?$/, '');
  const response = await fetch(
    `${baseUrl}/api/elaborati/${elaboratoId}/report`,
    {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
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
