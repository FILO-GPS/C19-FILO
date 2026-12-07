export const runtime = 'nodejs';

import {
  aggiornaAttivita,
  NotFoundError,
  StateConflictError,
  ValidationError,
} from '../../../../src/control/AttivitaControl';
import { richiediRuolo, AuthError } from '../../../../src/control/authGuard';
import { RuoloUtente } from '../../../../src/generated/prisma/client';
import { prisma } from '../../../../src/storage';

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

export async function GET(request: Request, context: RouteContext) {
  try {
    const utente = await richiediRuolo(
      request as unknown as Parameters<typeof richiediRuolo>[0],
      [RuoloUtente.DOCENTE],
    );
    const { id } = await context.params;
    const attivita = await prisma.attivitaDidattica.findUnique({
      where: { id },
      include: {
        aula: true,
        pinAttivita: true,
        policy: {
          include: {
            policy: true,
          },
        },
      },
    });

    if (!attivita) {
      throw new NotFoundError('Attività non trovata.');
    }
    if (attivita.docenteId !== utente.id) {
      throw new AuthError('Accesso non autorizzato all’attività.', 403);
    }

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

export async function PUT(request: Request, context: RouteContext) {
  try {
    const utente = await richiediRuolo(
      request as unknown as Parameters<typeof richiediRuolo>[0],
      [RuoloUtente.DOCENTE],
    );
    const { id } = await context.params;
    const body = (await request.json()) as Record<string, unknown>;
    const dto = { ...body };
    delete dto.docenteId;

    const aggiornata = await aggiornaAttivita(
      id,
      utente.id,
      dto as unknown as Parameters<typeof aggiornaAttivita>[2],
    );
    return Response.json(aggiornata, { status: 200 });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Errore imprevisto.';
    return Response.json(
      { error: message },
      { status: resolveErrorStatus(error) },
    );
  }
}
