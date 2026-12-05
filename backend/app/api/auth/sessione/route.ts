import { NextRequest, NextResponse } from 'next/server';
import { gestoreAutenticazioneControl } from '../../../../src/control/gestoreAutenticazioneControl';
import { estraiTokenSessione } from '../../../../src/control/authGuard';
import { getCorsHeaders } from '../cors';

export function OPTIONS(request: NextRequest): NextResponse {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(request),
  });
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const corsHeaders = getCorsHeaders(request);
  const token = estraiTokenSessione(request);

  if (!token) {
    return NextResponse.json(
      { autenticato: false },
      { status: 401, headers: corsHeaders },
    );
  }

  const res = await gestoreAutenticazioneControl.verificaSessione(token);
  if (!res.valido || !res.utente) {
    return NextResponse.json(
      { autenticato: false },
      { status: 401, headers: corsHeaders },
    );
  }

  return NextResponse.json(
    { autenticato: true, utente: res.utente },
    { status: 200, headers: corsHeaders },
  );
}
