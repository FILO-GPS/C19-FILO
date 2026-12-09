import { NextRequest, NextResponse } from 'next/server';
import { svolgimentoControl } from '../../../../../src/control';
import {
  GDEValidationError,
  GDEContextError,
  GDEStateTransitionError,
} from '../../../../../src/model';
import { AuthError, richiediRuolo } from '../../../../../src/control/authGuard';
import { getCorsHeaders } from '../../../auth/cors';

export const runtime = 'nodejs';

export function OPTIONS(request: NextRequest): NextResponse {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(request),
  });
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ elaboratoId: string }> },
): Promise<NextResponse> {
  const responseHeaders = {
    ...getCorsHeaders(request),
    'Cache-Control': 'no-store',
  };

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
        { status: 400, headers: responseHeaders },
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

    const risultato = await svolgimentoControl.consegnaElaborato({
      elaboratoId,
      studenteId,
      automaticoPerScadenza,
    });

    return NextResponse.json(risultato, {
      status: 200,
      headers: responseHeaders,
    });
  } catch (err: unknown) {
    if (err instanceof AuthError) {
      return NextResponse.json(
        {
          error: err.status === 401 ? 'Unauthorized' : 'Forbidden',
          message: err.message,
        },
        { status: err.status, headers: responseHeaders },
      );
    }
    if (err instanceof GDEValidationError) {
      return NextResponse.json(
        { error: err.name, message: err.message },
        { status: 400, headers: responseHeaders },
      );
    }
    if (err instanceof GDEContextError) {
      return NextResponse.json(
        { error: err.name, message: err.message },
        { status: 404, headers: responseHeaders },
      );
    }
    if (err instanceof GDEStateTransitionError) {
      return NextResponse.json(
        { error: err.name, message: err.message },
        { status: 409, headers: responseHeaders },
      );
    }

    const errorMessage =
      err instanceof Error ? err.message : 'Errore interno del server.';
    return NextResponse.json(
      { error: 'Internal Server Error', message: errorMessage },
      { status: 500, headers: responseHeaders },
    );
  }
}
