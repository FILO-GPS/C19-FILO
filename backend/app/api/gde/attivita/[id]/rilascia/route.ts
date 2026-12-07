export const runtime = 'nodejs';

import {
  rilasciaAttivita,
  NotFoundError,
  StateConflictError,
  ValidationError,
} from '../../../../../../src/control/AttivitaControl';
import {
  richiediRuolo,
  AuthError,
} from '../../../../../../src/control/authGuard';
import { RuoloUtente } from '../../../../../../src/generated/prisma/client';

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

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const utente = await richiediRuolo(
      request as unknown as Parameters<typeof richiediRuolo>[0],
      [RuoloUtente.DOCENTE],
    );
    const { id } = await context.params;

    const rilasciata = await rilasciaAttivita(id, utente.id);
    return Response.json(rilasciata, { status: 200 });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Errore imprevisto.';
    return Response.json(
      { error: message },
      { status: resolveErrorStatus(error) },
    );
  }
}
