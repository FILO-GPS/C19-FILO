export const runtime = 'nodejs';

import { NextRequest, NextResponse } from 'next/server';
import {
  DEFAULT_POLICIES,
  getCatalogoPolicy,
} from '../../../src/control/AttivitaControl';
import { AuthError } from '../../../src/control/authGuard';
import { getCorsHeaders } from '../auth/cors';

type PolicyCodice = 'P01' | 'P04' | 'P05';

function estraiCodicePolicy(policy: {
  id: string;
  nome: string;
  criteri: string;
}): PolicyCodice | null {
  const matchDefault = DEFAULT_POLICIES.find(
    (dp) => dp.id === policy.id || dp.nome === policy.nome,
  );
  if (matchDefault) {
    return matchDefault.code;
  }

  const prefix = policy.criteri.slice(0, 3).toUpperCase();
  if (prefix === 'P01' || prefix === 'P04' || prefix === 'P05') {
    return prefix;
  }

  return null;
}

export async function OPTIONS(request: NextRequest): Promise<NextResponse> {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(request),
  });
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const corsHeaders = getCorsHeaders(request);
  try {
    const policies = await getCatalogoPolicy();
    const formatted = policies.map((policy) => ({
      ...policy,
      codice: estraiCodicePolicy(policy),
    }));

    return NextResponse.json(formatted, { status: 200, headers: corsHeaders });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Errore imprevisto.';
    const status = error instanceof AuthError ? error.status : 500;
    return NextResponse.json(
      { error: message },
      { status, headers: corsHeaders },
    );
  }
}
