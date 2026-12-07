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
    const istituti = await prisma.istituto.findMany({
      include: {
        utenti: {
          select: {
            id: true,
            nome: true,
            cognome: true,
            email: true,
            ruolo: true,
            statoAttivazione: true,
          },
        },
        aule: { include: { attivita: true } },
      },
      orderBy: { nome: 'asc' },
    });

    return NextResponse.json(istituti, { status: 200, headers: corsHeaders });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Errore imprevisto.';
    return NextResponse.json(
      { error: message },
      { status: 500, headers: corsHeaders },
    );
  }
}
