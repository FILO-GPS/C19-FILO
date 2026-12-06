export const runtime = 'nodejs';

import { aggiornaAttivita } from '../../../../src/control/AttivitaControl';
import { prisma } from '../../../../src/storage';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, context: RouteContext) {
  try {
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
      return Response.json({ error: 'Attività non trovata.' }, { status: 404 });
    }

    return Response.json(attivita, { status: 200 });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Errore imprevisto.';
    return Response.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const { docenteId, ...dto } = body;
    if (!docenteId) {
      return Response.json(
        { error: 'docenteId obbligatorio nel corpo della richiesta.' },
        { status: 400 },
      );
    }

    const aggiornata = await aggiornaAttivita(id, docenteId, dto);
    return Response.json(aggiornata, { status: 200 });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Errore imprevisto.';
    return Response.json({ error: message }, { status: 400 });
  }
}
