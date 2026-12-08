import { NextRequest, NextResponse } from 'next/server';
import { gipControl } from '../../../../src/control';
import { GIPContextError, GIPValidationError } from '../../../../src/model';
import { getCorsHeaders } from '../../auth/cors';

export const runtime = 'nodejs';

export async function OPTIONS(request: NextRequest): Promise<NextResponse> {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(request),
  });
}

export async function POST(request: NextRequest) {
  const corsHeaders = getCorsHeaders(request);
  const responseHeaders = { ...corsHeaders, 'Cache-Control': 'no-store' };

  try {
    let jsonBody: unknown;
    try {
      jsonBody = await request.json();
    } catch {
      return NextResponse.json(
        {
          error: 'INVALID_JSON',
          message: 'Payload JSON non valido o malformato',
        },
        { status: 400, headers: responseHeaders },
      );
    }

    if (!jsonBody || typeof jsonBody !== 'object') {
      return NextResponse.json(
        {
          error: 'INVALID_PAYLOAD',
          message: 'Il payload deve essere un oggetto JSON',
        },
        { status: 400, headers: responseHeaders },
      );
    }

    const body = jsonBody as Record<string, unknown>;
    const elaboratoId = body.elaboratoId;
    const testoOriginale = body.testoOriginale;
    const servizioAI = body.servizioAI;

    if (typeof elaboratoId !== 'string' || elaboratoId.trim() === '') {
      return NextResponse.json(
        {
          error: 'INVALID_ELABORATO_ID',
          message: 'elaboratoId deve essere una stringa non vuota',
        },
        { status: 400, headers: responseHeaders },
      );
    }

    if (typeof testoOriginale !== 'string' || testoOriginale.trim() === '') {
      return NextResponse.json(
        {
          error: 'INVALID_TESTO_ORIGINALE',
          message: 'testoOriginale deve essere una stringa non vuota',
        },
        { status: 400, headers: responseHeaders },
      );
    }

    if (
      servizioAI !== undefined &&
      servizioAI !== null &&
      typeof servizioAI !== 'string'
    ) {
      return NextResponse.json(
        {
          error: 'INVALID_SERVIZIO_AI',
          message: 'servizioAI deve essere una stringa se fornito',
        },
        { status: 400, headers: responseHeaders },
      );
    }

    const risultato = await gipControl.analizzaPrompt({
      elaboratoId,
      testoOriginale,
      servizioAI: servizioAI as string | undefined,
    });

    return NextResponse.json(risultato, {
      status: 200,
      headers: responseHeaders,
    });
  } catch (err) {
    if (err instanceof GIPContextError) {
      return NextResponse.json(
        { error: err.name, message: err.message },
        { status: 404, headers: responseHeaders },
      );
    }
    if (err instanceof GIPValidationError) {
      return NextResponse.json(
        { error: err.name, message: err.message },
        { status: 400, headers: responseHeaders },
      );
    }
    return NextResponse.json(
      {
        conforme: true,
        esitoInterazione: 'SBLOCCATO_ANOMALIA',
        suggerimentoSocratico: null,
        registroId: 'fail-open-fallback-id',
        reportId: 'fail-open-fallback-report',
      },
      { status: 200, headers: responseHeaders },
    );
  }
}
