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
      RuoloUtente.REFERENTE_ISTITUTO,
      RuoloUtente.GESTORE_FILO,
      RuoloUtente.DOCENTE,
    ]);

    const { searchParams } = new URL(request.url);
    const istitutoIdParam = searchParams.get('istitutoId');
    const referenteIdParam = searchParams.get('referenteId');

    const targetIstitutoId =
      istitutoIdParam ||
      referenteIdParam ||
      (utente.ruolo === 'REFERENTE_ISTITUTO' ? utente.istitutoId : null);

    if (!targetIstitutoId) {
      return NextResponse.json([], { status: 200, headers: corsHeaders });
    }

    const aule = await prisma.aulaVirtuale.findMany({
      where: { istitutoId: targetIstitutoId },
      include: {
        istituto: true,
        docenti: {
          include: {
            docente: {
              select: { id: true, nome: true, cognome: true, email: true },
            },
          },
        },
        studenti: {
          include: {
            studente: {
              select: { id: true, nome: true, cognome: true, email: true },
            },
          },
        },
        attivita: true,
      },
      orderBy: [{ classe: 'asc' }, { sezione: 'asc' }],
    });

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
