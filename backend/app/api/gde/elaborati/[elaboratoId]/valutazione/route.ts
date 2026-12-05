import { NextRequest, NextResponse } from 'next/server';
import { valutazioneControl } from '../../../../../../src/control/valutazione.control';
import type { ContestoUtenteAutenticato } from '../../../../../../src/control/valutazione.control';

export const runtime = 'nodejs';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ elaboratoId: string }> },
) {
  try {
    const { elaboratoId } = await params;
    const authHeader = request.headers.get('authorization');
    const roleHeader = request.headers.get('x-user-role') || 'DOCENTE';
    const userIdHeader = request.headers.get('x-user-id') || 'docente-test-id';
    const istitutoIdHeader =
      request.headers.get('x-istituto-id') || 'istituto-test-id';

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

    const utente: ContestoUtenteAutenticato = {
      id: userIdHeader,
      ruolo: roleHeader as ContestoUtenteAutenticato['ruolo'],
      istitutoId: istitutoIdHeader,
    };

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
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error: unknown) {
    const err = error as { statusCode?: number; message?: string };
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Errore interno del server.';

    return NextResponse.json(
      { error: 'VALUTAZIONE_ERROR', message },
      { status: statusCode, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ elaboratoId: string }> },
) {
  try {
    const { elaboratoId } = await params;
    const authHeader = request.headers.get('authorization');
    const roleHeader = request.headers.get('x-user-role') || 'DOCENTE';
    const userIdHeader = request.headers.get('x-user-id') || 'docente-test-id';
    const istitutoIdHeader =
      request.headers.get('x-istituto-id') || 'istituto-test-id';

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

    const utente: ContestoUtenteAutenticato = {
      id: userIdHeader,
      ruolo: roleHeader as ContestoUtenteAutenticato['ruolo'],
      istitutoId: istitutoIdHeader,
    };

    const valutazione = await valutazioneControl.consultaValutazione(
      elaboratoId,
      utente,
    );

    return NextResponse.json(valutazione, {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error: unknown) {
    const err = error as { statusCode?: number; message?: string };
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Errore interno del server.';

    return NextResponse.json(
      { error: 'VALUTAZIONE_ERROR', message },
      { status: statusCode, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
