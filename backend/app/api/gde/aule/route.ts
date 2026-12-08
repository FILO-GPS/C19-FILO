export const runtime = 'nodejs';

import { prisma } from '../../../../src/storage';
import { richiediRuolo, AuthError } from '../../../../src/control/authGuard';
import { RuoloUtente } from '../../../../src/generated/prisma/client';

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
    const docenteId = utente.id;

    let aule: Array<Record<string, unknown>> = [];
    if (docenteId) {
      const relazioni = await prisma.aulaDocente.findMany({
        where: { docenteId },
        include: { aula: { include: { istituto: true } } },
      });
      aule = relazioni.map((r) => r.aula);
    }

    return Response.json({ aule }, { status: 200 });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Errore imprevisto.';
    const status = error instanceof AuthError ? error.status : 500;
    return Response.json({ error: message }, { status });
  }
}
