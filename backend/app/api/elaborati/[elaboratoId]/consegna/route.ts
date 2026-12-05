import { NextRequest, NextResponse } from 'next/server';
import { svolgimentoControl } from '../../../../../src/control';
import {
  GDEValidationError,
  GDEContextError,
  GDEStateTransitionError,
} from '../../../../../src/model';

export const runtime = 'nodejs';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ elaboratoId: string }> },
): Promise<NextResponse> {
  try {
    const authHeader = request.headers.get('authorization');
    const cookieHeader = request.headers.get('cookie');
    const userIdHeader = request.headers.get('x-user-id');
    const roleHeader = request.headers.get('x-user-role');

    if (!authHeader && !cookieHeader && !userIdHeader) {
      return NextResponse.json(
        {
          error: 'Unauthorized',
          message: 'Sessione assente, scaduta o non valida.',
        },
        { status: 401, headers: { 'Cache-Control': 'no-store' } },
      );
    }

    if (!roleHeader || roleHeader !== 'STUDENTE') {
      return NextResponse.json(
        {
          error: 'Forbidden',
          message: 'Accesso consentito solo agli studenti.',
        },
        { status: 403, headers: { 'Cache-Control': 'no-store' } },
      );
    }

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

    let automaticoPerScadenza: boolean | undefined = undefined;
    try {
      const jsonBody = await request.json();
      if (
        jsonBody &&
        typeof jsonBody === 'object' &&
        !Array.isArray(jsonBody)
      ) {
        const bodyObj = jsonBody as Record<string, unknown>;
        if (typeof bodyObj.automaticoPerScadenza === 'boolean') {
          automaticoPerScadenza = bodyObj.automaticoPerScadenza;
        }
      }
    } catch {
      // Body vuoto o assente è consentito per la consegna volontaria
    }

    const studenteId = userIdHeader || 'studente-test-id';

    const risultato = await svolgimentoControl.consegnaElaborato({
      elaboratoId,
      studenteId,
      automaticoPerScadenza,
    });

    return NextResponse.json(risultato, {
      status: 200,
      headers: {
        'Cache-Control': 'no-store',
      },
    });
  } catch (err: unknown) {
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
