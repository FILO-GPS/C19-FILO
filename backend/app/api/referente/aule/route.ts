export const runtime = 'nodejs';

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../../src/storage';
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
    const { searchParams } = new URL(request.url);
    const istitutoId = searchParams.get('istitutoId');
    const referenteId = searchParams.get('referenteId');

    let targetIstitutoId = istitutoId;

    if (!targetIstitutoId && referenteId) {
      const referente = await prisma.accountUtente.findUnique({
        where: { id: referenteId },
        select: { istitutoId: true, ruolo: true },
      });
      if (
        referente &&
        referente.ruolo === 'REFERENTE_ISTITUTO' &&
        referente.istitutoId
      ) {
        targetIstitutoId = referente.istitutoId;
      }
    }

    const authHeader = request.headers.get('authorization');
    if (!targetIstitutoId && authHeader) {
      const token = authHeader.replace('Bearer ', '').trim();
      const sessione = await prisma.sessioneUtente.findUnique({
        where: { tokenSessione: token },
        include: { account: { select: { istitutoId: true, ruolo: true } } },
      });
      if (
        sessione?.account &&
        sessione.account.ruolo === 'REFERENTE_ISTITUTO' &&
        sessione.account.istitutoId
      ) {
        targetIstitutoId = sessione.account.istitutoId;
      }
    }

    const whereIstituto = targetIstitutoId
      ? { istitutoId: targetIstitutoId }
      : {};

    const aule = await prisma.aulaVirtuale.findMany({
      where: whereIstituto,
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
      orderBy: { classe: 'asc' },
    });

    return NextResponse.json(aule, { status: 200, headers: corsHeaders });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Errore imprevisto.';
    return NextResponse.json(
      { error: message },
      { status: 500, headers: corsHeaders },
    );
  }
}
