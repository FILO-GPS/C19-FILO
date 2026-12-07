export const runtime = 'nodejs';

import {
  creaAttivita,
  getAttivitaDocente,
  NotFoundError,
  StateConflictError,
  ValidationError,
} from '../../../../src/control/AttivitaControl';
import { richiediRuolo, AuthError } from '../../../../src/control/authGuard';
import { RuoloUtente } from '../../../../src/generated/prisma/client';

function resolveErrorStatus(error: unknown): number {
  if (error instanceof AuthError) return error.status;
  if (error instanceof NotFoundError) return 404;
  if (error instanceof StateConflictError) return 409;
  if (error instanceof ValidationError || error instanceof SyntaxError)
    return 400;
  return 500;
}

export async function OPTIONS() {
  return new Response(null, {
    status: 204,
  });
}

export async function GET(request: Request) {
  try {
    const utente = await richiediRuolo(
      request as unknown as Parameters<typeof richiediRuolo>[0],
      [RuoloUtente.DOCENTE],
    );
    const attivita = await getAttivitaDocente(utente.id);
    return Response.json(attivita, { status: 200 });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Errore imprevisto.';
    return Response.json(
      { error: message },
      { status: resolveErrorStatus(error) },
    );
  }
}

export async function POST(request: Request) {
  try {
    const utente = await richiediRuolo(
      request as unknown as Parameters<typeof richiediRuolo>[0],
      [RuoloUtente.DOCENTE],
    );
    const body = (await request.json()) as Record<string, unknown>;
    const attivita = await creaAttivita({
      ...body,
      docenteId: utente.id,
    } as unknown as Parameters<typeof creaAttivita>[0]);
    return Response.json(attivita, { status: 201 });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Errore imprevisto.';
    return Response.json(
      { error: message },
      { status: resolveErrorStatus(error) },
    );
  }
}
