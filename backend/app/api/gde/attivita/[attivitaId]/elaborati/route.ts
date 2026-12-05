import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../../../../src/storage/prisma';

export const runtime = 'nodejs';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ attivitaId: string }> },
) {
  try {
    const { attivitaId } = await params;
    const authHeader = request.headers.get('authorization');
    const roleHeader = request.headers.get('x-user-role') || 'DOCENTE';
    const userIdHeader = request.headers.get('x-user-id') || 'docente-test-id';

    if (
      !authHeader &&
      !request.headers.get('cookie') &&
      !request.headers.get('x-user-id')
    ) {
      return NextResponse.json(
        {
          error: 'AUTH_REQUIRED',
          message: 'Sessione assente, scaduta o non valida.',
        },
        { status: 401, headers: { 'Cache-Control': 'no-store' } },
      );
    }

    if (roleHeader !== 'DOCENTE') {
      return NextResponse.json(
        { error: 'FORBIDDEN', message: 'Accesso riservato ai docenti.' },
        { status: 403, headers: { 'Cache-Control': 'no-store' } },
      );
    }

    // Verifica che l'attività esista e appartenga al docente o alla sua aula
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
        { status: 404, headers: { 'Cache-Control': 'no-store' } },
      );
    }

    const isTitolare =
      attivita.docenteId === userIdHeader ||
      attivita.aula.docenti.some((d) => d.docenteId === userIdHeader);

    if (!isTitolare) {
      return NextResponse.json(
        {
          error: 'FORBIDDEN',
          message: 'Il docente non è titolare di questa attività.',
        },
        { status: 403, headers: { 'Cache-Control': 'no-store' } },
      );
    }

    // Recupera gli elaborati consegnati o valutati per questa attività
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
        headers: { 'Cache-Control': 'no-store' },
      },
    );
  } catch (error: unknown) {
    const err = error as { statusCode?: number; message?: string };
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Errore interno del server.';

    return NextResponse.json(
      { error: 'ELABORATI_ERROR', message },
      { status: statusCode, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
