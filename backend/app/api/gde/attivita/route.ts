export const runtime = 'nodejs';

import {
  creaAttivita,
  getAttivitaDocente,
} from '../../../../src/control/AttivitaControl';

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': 'http://localhost:3000',
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
}

export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: corsHeaders(),
  });
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const docenteId = url.searchParams.get('docenteId');
    if (!docenteId) {
      return Response.json(
        { error: 'Parametro docenteId obbligatorio.' },
        { status: 400, headers: corsHeaders() },
      );
    }
    const attivita = await getAttivitaDocente(docenteId);
    return Response.json(attivita, { status: 200, headers: corsHeaders() });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Errore imprevisto.';
    return Response.json(
      { error: message },
      { status: 500, headers: corsHeaders() },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const attivita = await creaAttivita(body);
    return Response.json(attivita, { status: 201, headers: corsHeaders() });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Errore imprevisto.';
    return Response.json(
      { error: message },
      { status: 400, headers: corsHeaders() },
    );
  }
}
