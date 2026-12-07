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
    const studenteId = searchParams.get('studenteId');

    let whereClause = {};
    if (studenteId) {
      const auleStudente = await prisma.aulaStudente.findMany({
        where: { studenteId },
        select: { aulaId: true },
      });
      const aulaIds = auleStudente.map((as) => as.aulaId);
      whereClause = {
        OR: [
          { aulaId: { in: aulaIds } },
          { aula: { studenti: { some: { studenteId } } } },
        ],
      };
    }

    const attivita = await prisma.attivitaDidattica.findMany({
      where: whereClause,
      include: {
        aula: { include: { istituto: true } },
        docente: {
          select: { id: true, nome: true, cognome: true, email: true },
        },
        pinAttivita: true,
      },
      orderBy: { updatedAt: 'desc' },
    });

    return NextResponse.json(attivita, { status: 200, headers: corsHeaders });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Errore imprevisto.';
    return NextResponse.json(
      { error: message },
      { status: 500, headers: corsHeaders },
    );
  }
}
