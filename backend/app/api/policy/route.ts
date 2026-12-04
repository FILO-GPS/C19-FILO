export const runtime = 'nodejs';

import { getCatalogoPolicy } from '../../../src/control/AttivitaControl';

export async function GET() {
  try {
    const policies = await getCatalogoPolicy();
    return Response.json(policies, { status: 200 });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Errore imprevisto.';
    return Response.json({ error: message }, { status: 500 });
  }
}
