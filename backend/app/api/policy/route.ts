export const runtime = 'nodejs';

import {
  DEFAULT_POLICIES,
  getCatalogoPolicy,
} from '../../../src/control/AttivitaControl';
import { AuthError } from '../../../src/control/authGuard';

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

export async function OPTIONS() {
  return new Response(null, {
    status: 204,
  });
}

export async function GET() {
  try {
    const policies = await getCatalogoPolicy();
    const formatted = policies.map((policy) => ({
      ...policy,
      codice: estraiCodicePolicy(policy),
    }));

    return Response.json(formatted, { status: 200 });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Errore imprevisto.';
    const status = error instanceof AuthError ? error.status : 500;
    return Response.json({ error: message }, { status });
  }
}
