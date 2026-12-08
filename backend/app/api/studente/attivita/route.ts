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
    const utente = await richiediRuolo(request, [RuoloUtente.STUDENTE]);

    const { searchParams } = new URL(request.url);
    const studenteIdParam = searchParams.get('studenteId');
    if (studenteIdParam && studenteIdParam !== utente.id) {
      return NextResponse.json(
        {
          error:
            'Non sei autorizzato a visualizzare le attività di un altro studente.',
        },
        { status: 403, headers: corsHeaders },
      );
    }

    const auleStudente = await prisma.aulaStudente.findMany({
      where: { studenteId: utente.id },
      select: { aulaId: true },
    });
    const aulaIds = auleStudente.map((as) => as.aulaId);

    const attivita = await prisma.attivitaDidattica.findMany({
      where: {
        AND: [
          {
            OR: [{ pubblicata: true }, { stato: 'RILASCIATA' }],
          },
          {
            OR: [
              { aulaId: { in: aulaIds } },
              { aula: { studenti: { some: { studenteId: utente.id } } } },
            ],
          },
        ],
      },
      include: {
        aula: { include: { istituto: true } },
        docente: {
          select: { id: true, nome: true, cognome: true, email: true },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    return NextResponse.json(attivita, { status: 200, headers: corsHeaders });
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
