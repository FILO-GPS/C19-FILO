import { NextRequest, NextResponse } from 'next/server';
import { valutazioneControl } from '../../../../../../src/control/valutazione.control';
import type { ContestoUtenteAutenticato } from '../../../../../../src/control/valutazione.control';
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

async function risolviContestoUtente(
  request: NextRequest,
): Promise<ContestoUtenteAutenticato | null> {
  const token = estraiTokenSessione(request);
  if (token) {
    const utenteAuth = await richiediAutenticazione(request);
    return {
      id: utenteAuth.id,
      ruolo: utenteAuth.ruolo,
      istitutoId: utenteAuth.istitutoId ?? null,
    };
  }

  const userIdHeader = request.headers.get('x-user-id');
  if (userIdHeader) {
    return {
      id: userIdHeader,
      ruolo: (request.headers.get('x-user-role') ||
        'DOCENTE') as ContestoUtenteAutenticato['ruolo'],
      istitutoId: request.headers.get('x-istituto-id') || null,
    };
  }

  return null;
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ elaboratoId: string }> },
) {
  const corsHeaders = getCorsHeaders(request);
  const responseHeaders = { ...corsHeaders, 'Cache-Control': 'no-store' };

  try {
    const { elaboratoId } = await params;
    const utente = await risolviContestoUtente(request);

    if (!utente) {
      return NextResponse.json(
        {
          error: 'AUTH_REQUIRED',
          message: 'Sessione assente, scaduta o non valida.',
        },
        { status: 401, headers: responseHeaders },
      );
    }

    const body = (await request.json()) as Record<string, unknown>;
    const risultato = await valutazioneControl.salvaOAggiornaValutazione(
      elaboratoId,
      {
        votoFinale:
          body.votoFinale !== undefined
            ? (body.votoFinale as number | null)
            : undefined,
        commentoEsplicativo: body.commentoEsplicativo as string | undefined,
        correzioni: body.correzioni as string | undefined,
        analisiAI: body.analisiAI as string | undefined,
        isBozza: Boolean(body.isBozza),
      },
      utente,
    );

    return NextResponse.json(risultato, {
      status: 200,
      headers: responseHeaders,
    });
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
      { error: 'VALUTAZIONE_ERROR', message },
      { status: statusCode, headers: responseHeaders },
    );
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ elaboratoId: string }> },
) {
  const corsHeaders = getCorsHeaders(request);
  const responseHeaders = { ...corsHeaders, 'Cache-Control': 'no-store' };

  try {
    const { elaboratoId } = await params;
    const utente = await risolviContestoUtente(request);

    if (!utente) {
      return NextResponse.json(
        {
          error: 'AUTH_REQUIRED',
          message: 'Sessione assente, scaduta o non valida.',
        },
        { status: 401, headers: responseHeaders },
      );
    }

    const valutazione = await valutazioneControl.consultaValutazione(
      elaboratoId,
      utente,
    );

    return NextResponse.json(valutazione, {
      status: 200,
      headers: responseHeaders,
    });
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
      { error: 'VALUTAZIONE_ERROR', message },
      { status: statusCode, headers: responseHeaders },
    );
  }
}
