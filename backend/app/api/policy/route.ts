export const runtime = 'nodejs';

import { getCatalogoPolicy } from '../../../src/control/AttivitaControl';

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

export async function GET() {
  try {
    const policies = await getCatalogoPolicy();
    return Response.json(policies, { status: 200, headers: corsHeaders() });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Errore imprevisto.';
    return Response.json(
      { error: message },
      { status: 500, headers: corsHeaders() },
    );
  }
}
