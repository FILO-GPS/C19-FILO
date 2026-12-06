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

export async function POST(request: NextRequest): Promise<NextResponse> {
  const corsHeaders = getCorsHeaders(request);
  const token = estraiTokenSessione(request);

  if (token) {
    await gestoreAutenticazioneControl.effettuaLogout(token);
  }

  const response = NextResponse.json(
    { success: true, message: 'Logout effettuato con successo' },
    { status: 200, headers: corsHeaders },
  );

  response.cookies.set({
    name: 'filo_session',
    value: '',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });

  return response;
}
