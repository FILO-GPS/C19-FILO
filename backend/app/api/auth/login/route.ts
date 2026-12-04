import { NextRequest, NextResponse } from 'next/server';
import { gestoreAutenticazioneControl } from '../../../../src/control/gestoreAutenticazioneControl';
import { getCorsHeaders } from '../cors';

export function OPTIONS(request: NextRequest): NextResponse {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(request),
  });
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const corsHeaders = getCorsHeaders(request);

  try {
    const body: unknown = await request.json();
    const email =
      typeof body === 'object' &&
      body !== null &&
      'email' in body &&
      typeof body.email === 'string'
        ? body.email
        : '';
    const password =
      typeof body === 'object' &&
      body !== null &&
      'password' in body &&
      typeof body.password === 'string'
        ? body.password
        : '';

    const result = await gestoreAutenticazioneControl.effettuaLogin(
      email,
      password,
    );

    const response = NextResponse.json(result, {
      status: 200,
      headers: corsHeaders,
    });

    if (result.tokenSessione) {
      response.cookies.set({
        name: 'filo_session',
        value: result.tokenSessione,
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 8 * 60 * 60, // 8 hours
      });
    }

    return response;
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Credenziali non valide';
    const status = message === 'Compila questo campo' ? 400 : 401;
    return NextResponse.json(
      { success: false, message },
      { status, headers: corsHeaders },
    );
  }
}
