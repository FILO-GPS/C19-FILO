export const runtime = 'nodejs';

import { rilasciaAttivita } from '../../../../../src/control/AttivitaControl';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const { docenteId } = body;
    if (!docenteId) {
      return Response.json(
        { error: 'docenteId obbligatorio.' },
        { status: 400 },
      );
    }

    const rilasciata = await rilasciaAttivita(id, docenteId);
    return Response.json(rilasciata, { status: 200 });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Errore imprevisto.';
    return Response.json({ error: message }, { status: 400 });
  }
}
