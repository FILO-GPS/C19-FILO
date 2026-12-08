export const runtime = 'nodejs';

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../../../../src/storage';
import { richiediRuolo } from '../../../../../../src/control/authGuard';
import { RuoloUtente } from '../../../../../../src/generated/prisma/client';
import { getCorsHeaders } from '../../../../auth/cors';

export async function OPTIONS(request: NextRequest): Promise<NextResponse> {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(request),
  });
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  const corsHeaders = getCorsHeaders(request);
  try {
    const utente = await richiediRuolo(request, [RuoloUtente.STUDENTE]);
    const { id } = await context.params;
    if (!id) {
      return NextResponse.json(
        { error: 'ID attività obbligatorio.' },
        { status: 400, headers: corsHeaders },
      );
    }

    const body = await request.json().catch(() => ({}));
    const pinInserito =
      (body as { pin?: string; pinSblocco?: string }).pin ||
      (body as { pin?: string; pinSblocco?: string }).pinSblocco;
    if (
      !pinInserito ||
      typeof pinInserito !== 'string' ||
      pinInserito.trim() === ''
    ) {
      return NextResponse.json(
        { error: 'Codice PIN obbligatorio.' },
        { status: 400, headers: corsHeaders },
      );
    }

    const auleStudente = await prisma.aulaStudente.findMany({
      where: { studenteId: utente.id },
      select: { aulaId: true },
    });
    const aulaIds = auleStudente.map((as) => as.aulaId);

    const attivitaAutorizzata = await prisma.attivitaDidattica.findFirst({
      where: {
        id,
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
      select: { id: true },
    });

    if (!attivitaAutorizzata) {
      return NextResponse.json(
        {
          success: false,
          error:
            'Attività non trovata, non ancora rilasciata o non appartenente alle tue aule.',
        },
        { status: 403, headers: corsHeaders },
      );
    }

    const pinRecord = await prisma.pinAttivita.findUnique({
      where: { attivitaId: id },
    });

    if (!pinRecord || pinRecord.codice !== pinInserito.trim()) {
      return NextResponse.json(
        { success: false, error: 'Codice PIN non valido.' },
        { status: 400, headers: corsHeaders },
      );
    }

    return NextResponse.json(
      { success: true, message: 'PIN verificato con successo.' },
      { status: 200, headers: corsHeaders },
    );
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
