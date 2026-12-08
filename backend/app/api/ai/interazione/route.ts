import { NextRequest, NextResponse } from 'next/server';
import { gipControl } from '../../../../src/control';
import {
  SceltaSocratica,
  GIPContextError,
  GIPValidationError,
} from '../../../../src/model';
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
    const registroId = body.registroId;
    const sceltaSocratica = body.sceltaSocratica;
    const testoRiformulato = body.testoRiformulato;

    if (typeof registroId !== 'string' || registroId.trim() === '') {
      return NextResponse.json(
        {
          error: 'INVALID_REGISTRO_ID',
          message: 'registroId deve essere una stringa non vuota',
        },
        { status: 400, headers: responseHeaders },
      );
    }

    const valuteScelte = Object.values(SceltaSocratica) as unknown[];
    if (!valuteScelte.includes(sceltaSocratica)) {
      return NextResponse.json(
        {
          error: 'INVALID_SCELTA_SOCRATICA',
          message: 'sceltaSocratica non valida',
        },
        { status: 400, headers: responseHeaders },
      );
    }

    if (
      testoRiformulato !== undefined &&
      testoRiformulato !== null &&
      typeof testoRiformulato !== 'string'
    ) {
      return NextResponse.json(
        {
          error: 'INVALID_TESTO_RIFORMULATO',
          message: 'testoRiformulato deve essere stringa, null o undefined',
        },
        { status: 400, headers: responseHeaders },
      );
    }

    await gipControl.registraDecisioneStudente({
      registroId,
      sceltaSocratica: sceltaSocratica as SceltaSocratica,
      testoRiformulato: testoRiformulato as string | null | undefined,
    });

    return NextResponse.json(
      { ok: true, registroId },
      { status: 200, headers: responseHeaders },
    );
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
        error: 'INTERNAL_ERROR',
        message: err instanceof Error ? err.message : 'Errore imprevisto',
      },
      { status: 500, headers: responseHeaders },
    );
  }
}
