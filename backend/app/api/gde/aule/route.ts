export const runtime = 'nodejs';

import { prisma } from '../../../../src/storage';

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

    let aule: Array<Record<string, unknown>> = [];
    if (docenteId) {
      const relazioni = await prisma.aulaDocente.findMany({
        where: { docenteId },
        include: { aula: { include: { istituto: true } } },
      });
      aule = relazioni.map((r) => r.aula);
    }

    if (!docenteId || aule.length === 0) {
      aule = await prisma.aulaVirtuale.findMany({
        include: { istituto: true },
      });
    }

    return Response.json(aule, { status: 200, headers: corsHeaders() });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Errore imprevisto.';
    return Response.json(
      { error: message },
      { status: 500, headers: corsHeaders() },
    );
  }
}
