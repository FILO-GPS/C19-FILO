import { NextRequest, NextResponse } from 'next/server';
import { gestorePrimoAccessoControl } from '../../../../../src/control/gestorePrimoAccessoControl';

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body: unknown = await request.json();
    const record =
      typeof body === 'object' && body !== null
        ? (body as Record<string, unknown>)
        : {};
    const email = typeof record.email === 'string' ? record.email : '';
    const pin = typeof record.pin === 'string' ? record.pin : '';

    const result = await gestorePrimoAccessoControl.verificaPin(email, pin);
    return NextResponse.json(result, { status: 200 });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'PIN errato o scaduto';
    return NextResponse.json({ success: false, message }, { status: 400 });
  }
}
