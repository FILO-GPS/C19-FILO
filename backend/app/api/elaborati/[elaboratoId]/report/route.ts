import { reportControl } from '../../../../../src/control/report.control';
import type { ContestoUtenteAutenticato } from '../../../../../src/control/report.control';
import { AuthError, richiediRuolo } from '../../../../../src/control/authGuard';
import { NextRequest, NextResponse } from 'next/server';
import { getCorsHeaders } from '../../../auth/cors';

export const runtime = 'nodejs';

export function OPTIONS(request: NextRequest): NextResponse {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(request),
  });
}

export async function GET(
  request: NextRequest | Request,
  { params }: { params: Promise<{ elaboratoId: string }> },
) {
  const nextReq =
    request instanceof NextRequest ? request : new NextRequest(request);
  const responseHeaders = {
    ...getCorsHeaders(nextReq),
    'Cache-Control': 'no-store',
  };

  try {
    const { elaboratoId } = await params;

    const utenteAuth = await richiediRuolo(nextReq, ['DOCENTE']);

    const utente: ContestoUtenteAutenticato = {
      id: utenteAuth.id,
      ruolo: utenteAuth.ruolo,
      istitutoId: utenteAuth.istitutoId ?? 'istituto-test-id',
    };

    const report = await reportControl.generaOConsultaReportIndividuale(
      elaboratoId,
      utente,
    );

    return NextResponse.json(report, {
      status: 200,
      headers: responseHeaders,
    });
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

    const err = error as { statusCode?: number; message?: string };
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Errore interno del server.';

    return NextResponse.json(
      { error: message },
      {
        status: statusCode,
        headers: responseHeaders,
      },
    );
  }
}

export async function POST(
  request: NextRequest | Request,
  { params }: { params: Promise<{ elaboratoId: string }> },
) {
  const nextReq =
    request instanceof NextRequest ? request : new NextRequest(request);
  const responseHeaders = {
    ...getCorsHeaders(nextReq),
    'Cache-Control': 'no-store',
  };

  try {
    const { elaboratoId } = await params;

    const utenteAuth = await richiediRuolo(nextReq, ['DOCENTE']);

    const utente: ContestoUtenteAutenticato = {
      id: utenteAuth.id,
      ruolo: utenteAuth.ruolo,
      istitutoId: utenteAuth.istitutoId ?? 'istituto-test-id',
    };

    const report = await reportControl.segnaReportScaricatoDocente(
      elaboratoId,
      utente,
    );

    return NextResponse.json(report, {
      status: 200,
      headers: responseHeaders,
    });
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

    const err = error as { statusCode?: number; message?: string };
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Errore interno del server.';

    return NextResponse.json(
      { error: message },
      {
        status: statusCode,
        headers: responseHeaders,
      },
    );
  }
}
export async function PATCH(
  request: NextRequest | Request,
  { params }: { params: Promise<{ elaboratoId: string }> },
) {
  const nextReq =
    request instanceof NextRequest ? request : new NextRequest(request);
  const responseHeaders = {
    ...getCorsHeaders(nextReq),
    'Cache-Control': 'no-store',
  };

  try {
    const { elaboratoId } = await params;

    const utenteAuth = await richiediRuolo(nextReq, ['DOCENTE']);

    const utente: ContestoUtenteAutenticato = {
      id: utenteAuth.id,
      ruolo: utenteAuth.ruolo,
      istitutoId: utenteAuth.istitutoId ?? 'istituto-test-id',
    };

    const report = await reportControl.segnaReportVisualizzatoDocente(
      elaboratoId,
      utente,
    );

    return NextResponse.json(report, {
      status: 200,
      headers: responseHeaders,
    });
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

    const err = error as { statusCode?: number; message?: string };
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Errore interno del server.';

    return NextResponse.json(
      { error: message },
      {
        status: statusCode,
        headers: responseHeaders,
      },
    );
  }
}
