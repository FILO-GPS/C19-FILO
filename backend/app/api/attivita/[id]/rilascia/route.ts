export const runtime = 'nodejs';

import { rilasciaAttivita } from '../../../../../src/control/AttivitaControl';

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

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await request.json().catch(() => ({}));
    const { docenteId } = body;
    if (!docenteId) {
      return Response.json(
        { error: 'docenteId obbligatorio.' },
        { status: 400, headers: corsHeaders() },
      );
    }

    const rilasciata = await rilasciaAttivita(id, docenteId);
    return Response.json(rilasciata, { status: 200, headers: corsHeaders() });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Errore imprevisto.';
    return Response.json(
      { error: message },
      { status: 400, headers: corsHeaders() },
    );
  }
}
