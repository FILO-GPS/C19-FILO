export const runtime = 'nodejs';

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../../../src/storage';
import { getCorsHeaders } from '../../../auth/cors';

export async function OPTIONS(request: NextRequest): Promise<NextResponse> {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(request),
  });
}

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(
  request: NextRequest,
  context: RouteContext,
): Promise<NextResponse> {
  const corsHeaders = getCorsHeaders(request);
  try {
    const { id } = await context.params;
    const aula = await prisma.aulaVirtuale.findUnique({
      where: { id },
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
        attivita: {
          include: {
            pinAttivita: true,
          },
          orderBy: { updatedAt: 'desc' },
        },
      },
    });

    if (!aula) {
      return NextResponse.json(
        { error: 'Aula virtuale non trovata.' },
        { status: 404, headers: corsHeaders },
      );
    }

    return NextResponse.json(aula, { status: 200, headers: corsHeaders });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Errore imprevisto.';
    return NextResponse.json(
      { error: message },
      { status: 500, headers: corsHeaders },
    );
  }
}
