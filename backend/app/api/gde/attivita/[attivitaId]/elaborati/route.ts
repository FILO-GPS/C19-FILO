import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../../../../src/storage/prisma';
import {
  AuthError,
  estraiTokenSessione,
  richiediAutenticazione,
} from '../../../../../../src/control/authGuard';
import { getCorsHeaders } from '../../../../auth/cors';

export const runtime = 'nodejs';

export function OPTIONS(request: NextRequest): NextResponse {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(request),
  });
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ attivitaId: string }> },
) {
  const corsHeaders = getCorsHeaders(request);
  const responseHeaders = { ...corsHeaders, 'Cache-Control': 'no-store' };

  try {
    const { attivitaId } = await params;
    let userId: string | null = null;
    let userRole: string | null = null;

    const token = estraiTokenSessione(request);
    if (token) {
      const utenteAuth = await richiediAutenticazione(request);
      userId = utenteAuth.id;
      userRole = utenteAuth.ruolo;
    } else if (request.headers.get('x-user-id')) {
      userId = request.headers.get('x-user-id');
      userRole = request.headers.get('x-user-role') || 'DOCENTE';
    }

    if (!userId) {
      return NextResponse.json(
        {
          error: 'AUTH_REQUIRED',
          message: 'Sessione assente, scaduta o non valida.',
        },
        { status: 401, headers: responseHeaders },
      );
    }

    if (userRole !== 'DOCENTE') {
      return NextResponse.json(
        { error: 'FORBIDDEN', message: 'Accesso riservato ai docenti.' },
        { status: 403, headers: responseHeaders },
      );
    }

    const attivita = await prisma.attivitaDidattica.findUnique({
      where: { id: attivitaId },
      include: {
        aula: {
          include: {
            docenti: true,
          },
        },
      },
    });

    if (!attivita) {
      return NextResponse.json(
        { error: 'NOT_FOUND', message: 'Attività didattica non trovata.' },
        { status: 404, headers: responseHeaders },
      );
    }

    const isTitolare =
      attivita.docenteId === userId ||
      attivita.aula.docenti.some((d) => d.docenteId === userId);

    if (!isTitolare) {
      return NextResponse.json(
        {
          error: 'FORBIDDEN',
          message: 'Il docente non è titolare di questa attività.',
        },
        { status: 403, headers: responseHeaders },
      );
    }

    const elaborati = await prisma.elaborato.findMany({
      where: {
        attivitaId,
      },
      include: {
        studente: {
          select: {
            id: true,
            nome: true,
            cognome: true,
            email: true,
          },
        },
        valutazione: true,
        reportAI: {
          select: {
            id: true,
            visualizzatoDalDocente: true,
            percentualeAI: true,
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    return NextResponse.json(
      { elaborati },
      {
        status: 200,
        headers: responseHeaders,
      },
    );
  } catch (error: unknown) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { error: 'AUTH_REQUIRED', message: error.message },
        { status: error.status, headers: responseHeaders },
      );
    }
    const err = error as { statusCode?: number; message?: string };
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Errore interno del server.';

    return NextResponse.json(
      { error: 'ELABORATI_ERROR', message },
      { status: statusCode, headers: responseHeaders },
    );
  }
}
