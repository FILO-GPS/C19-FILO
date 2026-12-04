import { NextRequest, NextResponse } from 'next/server';
import { gestorePrimoAccessoControl } from '../../../../../src/control/gestorePrimoAccessoControl';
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
    const record =
      typeof body === 'object' && body !== null
        ? (body as Record<string, unknown>)
        : {};
    const email = typeof record.email === 'string' ? record.email : '';
    const pin = typeof record.pin === 'string' ? record.pin : '';
    const nuovaPassword =
      typeof record.nuovaPassword === 'string' ? record.nuovaPassword : '';
    const confermaPassword =
      typeof record.confermaPassword === 'string'
        ? record.confermaPassword
        : '';

    const result = await gestorePrimoAccessoControl.impostaPassword(
      email,
      pin,
      nuovaPassword,
      confermaPassword,
    );
    return NextResponse.json(result, { status: 200, headers: corsHeaders });
  } catch (error: unknown) {
    const message =
      error instanceof Error
        ? error.message
        : "Errore durante l'attivazione dell'account";
    return NextResponse.json(
      { success: false, message },
      { status: 400, headers: corsHeaders },
    );
  }
}
