export const runtime = 'nodejs';

import {
  creaAttivita,
  getAttivitaDocente,
} from '../../../src/control/AttivitaControl';

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const docenteId = url.searchParams.get('docenteId');
    if (!docenteId) {
      return Response.json(
        { error: 'Parametro docenteId obbligatorio.' },
        { status: 400 },
      );
    }
    const attivita = await getAttivitaDocente(docenteId);
    return Response.json(attivita, { status: 200 });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Errore imprevisto.';
    return Response.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const attivita = await creaAttivita(body);
    return Response.json(attivita, { status: 201 });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Errore imprevisto.';
    return Response.json({ error: message }, { status: 400 });
  }
}
