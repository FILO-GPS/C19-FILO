import { NextRequest, NextResponse } from 'next/server';
import { svolgimentoControl } from '../../../../../src/control';
import {
  GDEValidationError,
  GDEContextError,
  GDEStateTransitionError,
  RispostaQuesito,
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

export async function PATCH(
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

    let jsonBody: unknown;
    try {
      jsonBody = await request.json();
    } catch {
      return NextResponse.json(
        { error: 'Bad Request', message: 'Richiesta JSON malformata.' },
        { status: 400, headers: responseHeaders },
      );
    }

    if (!jsonBody || typeof jsonBody !== 'object' || Array.isArray(jsonBody)) {
      return NextResponse.json(
        { error: 'Bad Request', message: 'Body della richiesta non valido.' },
        { status: 400, headers: responseHeaders },
      );
    }

    const bodyObj = jsonBody as Record<string, unknown>;
    const risposteRaw = bodyObj.risposte;

    if (!Array.isArray(risposteRaw)) {
      return NextResponse.json(
        {
          error: 'Bad Request',
          message: 'Il campo risposte deve essere un array.',
        },
        { status: 400, headers: responseHeaders },
      );
    }

    const risultato = await svolgimentoControl.salvaProgresso(
      studenteId,
      elaboratoId,
      risposteRaw as RispostaQuesito[],
    );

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
