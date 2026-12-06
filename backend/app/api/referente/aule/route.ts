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

    let whereIstituto = {};
    if (istitutoId) {
      whereIstituto = { id: istitutoId };
    } else if (referenteId) {
      const referente = await prisma.accountUtente.findUnique({
        where: { id: referenteId },
        select: { istitutoId: true },
      });
      if (referente?.istitutoId) {
        whereIstituto = { id: referente.istitutoId };
      }
    }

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
