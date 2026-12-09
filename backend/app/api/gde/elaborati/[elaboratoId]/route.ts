import { NextRequest, NextResponse } from 'next/server';
import {
  ValutazioneControl,
  type ContestoUtenteAutenticato,
} from '../../../../../src/control/valutazione.control';
import {
  AuthError,
  estraiTokenSessione,
  richiediAutenticazione,
} from '../../../../../src/control/authGuard';
import { getCorsHeaders } from '../../../auth/cors';

export const runtime = 'nodejs';

const valutazioneControl = new ValutazioneControl();

export function OPTIONS(request: NextRequest): NextResponse {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(request),
  });
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ elaboratoId: string }> },
) {
  const corsHeaders = getCorsHeaders(request);
  const responseHeaders = { ...corsHeaders, 'Cache-Control': 'no-store' };

  try {
    const { elaboratoId } = await params;

    let utente: ContestoUtenteAutenticato | null = null;
    const token = estraiTokenSessione(request);

    if (token) {
      const utenteAuth = await richiediAutenticazione(request);
      utente = {
        id: utenteAuth.id,
        ruolo: utenteAuth.ruolo as ContestoUtenteAutenticato['ruolo'],
        istitutoId:
          'istitutoId' in utenteAuth
            ? ((utenteAuth.istitutoId as string | null) ?? null)
            : null,
      };
    } else if (request.headers.get('x-user-id')) {
      utente = {
        id: request.headers.get('x-user-id') as string,
        ruolo: (request.headers.get('x-user-role') ||
          'DOCENTE') as ContestoUtenteAutenticato['ruolo'],
        istitutoId: request.headers.get('x-istituto-id') || null,
      };
    }

    if (!utente) {
      return NextResponse.json(
        {
          error: 'AUTH_REQUIRED',
          message: 'Sessione assente, scaduta o non valida.',
        },
        { status: 401, headers: responseHeaders },
      );
    }

    const dettaglio = await valutazioneControl.getDettaglioElaborato(
      elaboratoId,
      utente,
    );

    return NextResponse.json(dettaglio, {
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
      { error: 'DETTAGLIO_ELABORATO_ERROR', message },
      { status: statusCode, headers: responseHeaders },
    );
  }
}
