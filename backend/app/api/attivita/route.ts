import { NextRequest, NextResponse } from 'next/server';
import { svolgimentoControl } from '../../../src/control';
import {
  GDEValidationError,
  GDEContextError,
  GDEStateTransitionError,
} from '../../../src/model';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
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

    const studenteId = userIdHeader || 'studente-test-id';

    const attivita = await svolgimentoControl.listaAttivitaStudente(studenteId);

    return NextResponse.json(
      { attivita },
      {
        status: 200,
        headers: {
          'Cache-Control': 'no-store',
        },
      },
    );
  } catch (error: unknown) {
    if (error instanceof GDEValidationError) {
      return NextResponse.json(
        { error: error.name, message: error.message },
        { status: 400, headers: { 'Cache-Control': 'no-store' } },
      );
    }
    if (error instanceof GDEContextError) {
      return NextResponse.json(
        { error: error.name, message: error.message },
        { status: 404, headers: { 'Cache-Control': 'no-store' } },
      );
    }
    if (error instanceof GDEStateTransitionError) {
      return NextResponse.json(
        { error: error.name, message: error.message },
        { status: 409, headers: { 'Cache-Control': 'no-store' } },
      );
    }

    const err = error as { message?: string };
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        message: err.message || 'Errore interno del server.',
      },
      { status: 500, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
