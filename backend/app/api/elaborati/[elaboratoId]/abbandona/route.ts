import { NextRequest, NextResponse } from 'next/server';
import { svolgimentoControl } from '../../../../../src/control';
import {
  GDEValidationError,
  GDEContextError,
  GDEStateTransitionError,
} from '../../../../../src/model';
import { AuthError, richiediRuolo } from '../../../../../src/control/authGuard';

export const runtime = 'nodejs';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ elaboratoId: string }> },
): Promise<NextResponse> {
  try {
    const utente = await richiediRuolo(request, ['STUDENTE']);
    const studenteId = utente.id;

    const { elaboratoId } = await params;

    if (
      !elaboratoId ||
      typeof elaboratoId !== 'string' ||
      elaboratoId.trim() === ''
    ) {
      return NextResponse.json(
        { error: 'Bad Request', message: 'ID elaborato non valido.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } },
      );
    }

    const risultato = await svolgimentoControl.abbandonaAttivita({
      elaboratoId,
      studenteId,
    });

    return NextResponse.json(risultato, {
      status: 200,
      headers: {
        'Cache-Control': 'no-store',
      },
    });
  } catch (err: unknown) {
    if (err instanceof AuthError) {
      return NextResponse.json(
        {
          error: err.status === 401 ? 'Unauthorized' : 'Forbidden',
          message: err.message,
        },
        { status: err.status, headers: { 'Cache-Control': 'no-store' } },
      );
    }
    if (err instanceof GDEValidationError) {
      return NextResponse.json(
        { error: err.name, message: err.message },
        { status: 400, headers: { 'Cache-Control': 'no-store' } },
      );
    }
    if (err instanceof GDEContextError) {
      return NextResponse.json(
        { error: err.name, message: err.message },
        { status: 404, headers: { 'Cache-Control': 'no-store' } },
      );
    }
    if (err instanceof GDEStateTransitionError) {
      return NextResponse.json(
        { error: err.name, message: err.message },
        { status: 409, headers: { 'Cache-Control': 'no-store' } },
      );
    }

    const errorMessage =
      err instanceof Error ? err.message : 'Errore interno del server.';
    return NextResponse.json(
      { error: 'Internal Server Error', message: errorMessage },
      { status: 500, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
