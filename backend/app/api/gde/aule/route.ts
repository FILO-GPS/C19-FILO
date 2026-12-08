export const runtime = 'nodejs';

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../../src/storage';
import { richiediRuolo } from '../../../../src/control/authGuard';
import { RuoloUtente } from '../../../../src/generated/prisma/client';
import { getCorsHeaders } from '../../auth/cors';

export async function OPTIONS(request: NextRequest): Promise<NextResponse> {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(request),
  });
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const corsHeaders = getCorsHeaders(request);
  try {
    const utente = await richiediRuolo(request, [
      RuoloUtente.DOCENTE,
      RuoloUtente.REFERENTE_ISTITUTO,
      RuoloUtente.GESTORE_FILO,
    ]);

    const { searchParams } = new URL(request.url);
    const docenteIdParam = searchParams.get('docenteId');
    const targetDocenteId =
      docenteIdParam || (utente.ruolo === 'DOCENTE' ? utente.id : null);

    let aule: Array<Record<string, unknown>> = [];
    if (targetDocenteId) {
      const relazioni = await prisma.aulaDocente.findMany({
        where: { docenteId: targetDocenteId },
        include: { aula: { include: { istituto: true } } },
      });
      aule = relazioni.map((r) => r.aula);
    } else if (utente.ruolo === 'REFERENTE_ISTITUTO' && utente.istitutoId) {
      aule = await prisma.aulaVirtuale.findMany({
        where: { istitutoId: utente.istitutoId },
        include: { istituto: true },
      });
    } else if (utente.ruolo === 'GESTORE_FILO') {
      aule = await prisma.aulaVirtuale.findMany({
        include: { istituto: true },
      });
    }

    return NextResponse.json(aule, { status: 200, headers: corsHeaders });
  } catch (error: unknown) {
    const status = (error as { status?: number }).status ?? 400;
    const message =
      error instanceof Error ? error.message : 'Errore imprevisto.';
    return NextResponse.json(
      { error: message },
      {
        status: status === 401 || status === 403 ? status : 400,
        headers: corsHeaders,
      },
    );
  }
}
