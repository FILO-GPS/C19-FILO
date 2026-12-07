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
    const email =
      typeof body === 'object' &&
      body !== null &&
      'email' in body &&
      typeof body.email === 'string'
        ? body.email
        : '';

    const result = await gestorePrimoAccessoControl.richiediPin(email);
    return NextResponse.json(result, { status: 200, headers: corsHeaders });
  } catch (error: unknown) {
    const message =
      error instanceof Error
        ? error.message
        : 'Errore durante la richiesta del PIN';
    return NextResponse.json(
      { success: false, message },
      { status: 400, headers: corsHeaders },
    );
  }
}
