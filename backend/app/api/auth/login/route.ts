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

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: 'Richiesta JSON non valida' },
      { status: 400, headers: corsHeaders },
    );
  }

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

  try {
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
    const message = error instanceof Error ? error.message : '';
    let status = 500;
    let clientMessage = 'Errore interno del server';

    if (
      message === 'Compila questo campo' ||
      message === 'Formato e-mail non valido' ||
      message === 'La password deve contenere almeno 8 caratteri' ||
      message === 'La password non può superare i 64 caratteri'
    ) {
      status = 400;
      clientMessage = message;
    } else if (message === 'Credenziali non valide') {
      status = 401;
      clientMessage = message;
    }

    return NextResponse.json(
      { success: false, message: clientMessage },
      { status, headers: corsHeaders },
    );
  }
}
