export const runtime = 'nodejs';

import { NextRequest, NextResponse } from 'next/server';
import { rilasciaAttivita } from '../../../../../../src/control/AttivitaControl';
import { richiediRuolo } from '../../../../../../src/control/authGuard';
import { RuoloUtente } from '../../../../../../src/generated/prisma/client';
import { getCorsHeaders } from '../../../../auth/cors';

export async function OPTIONS(request: NextRequest): Promise<NextResponse> {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(request),
  });
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ attivitaId: string }> },
): Promise<NextResponse> {
  const corsHeaders = getCorsHeaders(request);
  try {
    const utente = await richiediRuolo(request, [
      RuoloUtente.DOCENTE,
      RuoloUtente.REFERENTE_ISTITUTO,
      RuoloUtente.GESTORE_FILO,
    ]);
    const { attivitaId } = await context.params;
    if (!attivitaId) {
      return NextResponse.json(
        { error: 'ID attività obbligatorio.' },
        { status: 400, headers: corsHeaders },
      );
    }

    const attivita = await rilasciaAttivita(attivitaId, utente.id);
    const pinCodice = attivita.pinAttivita?.codice ?? null;
    const responsePayload = {
      ...attivita,
      pinSblocco: pinCodice,
    };

    return NextResponse.json(responsePayload, {
      status: 200,
      headers: corsHeaders,
    });
  } catch (error: unknown) {
    const status = (error as { status?: number }).status ?? 400;
    const message =
      error instanceof Error ? error.message : 'Errore imprevisto.';
    return NextResponse.json(
      { error: message },
      {
        status: status === 401 || status === 403 ? status : 400,
        headers: corsHeaders,
      },
    );
  }
}
