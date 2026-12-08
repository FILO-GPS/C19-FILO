import { NextRequest, NextResponse } from 'next/server';
import { svolgimentoControl } from '../../../src/control';
import {
  GDEValidationError,
  GDEContextError,
  GDEStateTransitionError,
} from '../../../src/model';
import { AuthError, richiediRuolo } from '../../../src/control/authGuard';
import { getCorsHeaders } from '../auth/cors';

export const runtime = 'nodejs';

export function OPTIONS(request: NextRequest): NextResponse {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(request),
  });
}

export async function GET(request: NextRequest) {
  const corsHeaders = getCorsHeaders(request);
  const responseHeaders = { ...corsHeaders, 'Cache-Control': 'no-store' };

  try {
    const utente = await richiediRuolo(request, ['STUDENTE']);
    const studenteId = utente.id;

    const attivita = await svolgimentoControl.listaAttivitaStudente(studenteId);

    return NextResponse.json(
      { attivita },
      {
        status: 200,
        headers: responseHeaders,
      },
    );
  } catch (error: unknown) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        {
          error: error.status === 401 ? 'Unauthorized' : 'Forbidden',
          message: error.message,
        },
        { status: error.status, headers: responseHeaders },
      );
    }
    if (error instanceof GDEValidationError) {
      return NextResponse.json(
        { error: error.name, message: error.message },
        { status: 400, headers: responseHeaders },
      );
    }
    if (error instanceof GDEContextError) {
      return NextResponse.json(
        { error: error.name, message: error.message },
        { status: 404, headers: responseHeaders },
      );
    }
    if (error instanceof GDEStateTransitionError) {
      return NextResponse.json(
        { error: error.name, message: error.message },
        { status: 409, headers: responseHeaders },
      );
    }

    const err = error as { message?: string };
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        message: err.message || 'Errore interno del server.',
      },
      { status: 500, headers: responseHeaders },
    );
  }
}
