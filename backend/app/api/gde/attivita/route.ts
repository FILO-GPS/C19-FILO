export const runtime = 'nodejs';

import { NextRequest, NextResponse } from 'next/server';
import {
  creaAttivita,
  getAttivitaDocente,
  NotFoundError,
  StateConflictError,
  ValidationError,
} from '../../../../src/control/AttivitaControl';
import { richiediRuolo, AuthError } from '../../../../src/control/authGuard';
import { RuoloUtente } from '../../../../src/generated/prisma/client';
import { getCorsHeaders } from '../../auth/cors';

function resolveErrorStatus(error: unknown): number {
  if (error instanceof AuthError) return error.status;
  if (error instanceof NotFoundError) return 404;
  if (error instanceof StateConflictError) return 409;
  if (error instanceof ValidationError || error instanceof SyntaxError)
    return 400;
  return 500;
}

export async function OPTIONS(request: NextRequest): Promise<NextResponse> {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(request),
  });
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const corsHeaders = getCorsHeaders(request);
  try {
    const utente = await richiediRuolo(request, [
      RuoloUtente.DOCENTE,
      RuoloUtente.REFERENTE_ISTITUTO,
      RuoloUtente.GESTORE_FILO,
    ]);

    const url = new URL(request.url);
    const docenteIdParam = url.searchParams.get('docenteId');

    if (
      utente.ruolo === RuoloUtente.DOCENTE &&
      docenteIdParam &&
      docenteIdParam !== utente.id
    ) {
      return NextResponse.json(
        {
          error:
            'Non sei autorizzato a visualizzare le attività di un altro docente.',
        },
        { status: 403, headers: corsHeaders },
      );
    }

    const targetDocenteId =
      utente.ruolo === RuoloUtente.DOCENTE
        ? utente.id
        : docenteIdParam || utente.id;

    const attivita = await getAttivitaDocente(targetDocenteId);
    return NextResponse.json(attivita, { status: 200, headers: corsHeaders });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Errore imprevisto.';
    return NextResponse.json(
      { error: message },
      { status: resolveErrorStatus(error), headers: corsHeaders },
    );
  }
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const corsHeaders = getCorsHeaders(request);
  try {
    const utente = await richiediRuolo(request, [
      RuoloUtente.DOCENTE,
      RuoloUtente.REFERENTE_ISTITUTO,
      RuoloUtente.GESTORE_FILO,
    ]);

    const rawBody = await request.json();
    const body =
      typeof rawBody === 'object' && rawBody !== null
        ? (rawBody as Record<string, unknown>)
        : {};

    if (
      utente.ruolo === RuoloUtente.DOCENTE &&
      typeof body.docenteId === 'string' &&
      body.docenteId !== utente.id
    ) {
      return NextResponse.json(
        {
          error: 'Non sei autorizzato a creare attività per un altro docente.',
        },
        { status: 403, headers: corsHeaders },
      );
    }

    const payload = {
      ...body,
      docenteId:
        utente.ruolo === RuoloUtente.DOCENTE
          ? utente.id
          : typeof body.docenteId === 'string' && body.docenteId
            ? body.docenteId
            : utente.id,
    };

    const attivita = await creaAttivita(
      payload as Parameters<typeof creaAttivita>[0],
    );
    return NextResponse.json(attivita, { status: 201, headers: corsHeaders });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Errore imprevisto.';
    return NextResponse.json(
      { error: message },
      { status: resolveErrorStatus(error), headers: corsHeaders },
    );
  }
}