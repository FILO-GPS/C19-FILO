import React from 'react';
import { FormValutazioneElaborato } from '../../../../../../components/gde/FormValutazioneElaborato';

interface PageProps {
  params: Promise<{ attivitaId: string }>;
  searchParams: Promise<{ elaboratoId?: string }>;
}

export default async function DocenteAttivitaElaboratiPage({
  params,
  searchParams,
}: PageProps) {
  const { attivitaId } = await params;
  const { elaboratoId } = await searchParams;

  return (
    <main className="min-h-screen bg-stone-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-orange-700">
                FILO · Gestione Attività e Valutazione
              </p>
              <h1 className="mt-1 text-2xl font-bold text-stone-900">
                Valutazione Elaborato
              </h1>
              <p className="mt-1 text-sm text-stone-600">
                Attività ID:{' '}
                <span className="font-mono font-semibold text-stone-800">
                  {attivitaId}
                </span>
              </p>
            </div>
          </div>
        </div>

        {elaboratoId ? (
          <FormValutazioneElaborato elaboratoId={elaboratoId} />
        ) : (
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-stone-200 text-center space-y-4">
            <h2 className="text-lg font-semibold text-stone-900">
              Seleziona un elaborato da valutare
            </h2>
            <p className="text-sm text-stone-600 max-w-md mx-auto">
              Per procedere alla valutazione, specificare l&apos;identificativo
              dell&apos;elaborato consegnato tramite il parametro URL{' '}
              <code className="bg-stone-100 px-1.5 py-0.5 rounded font-mono text-xs text-stone-800">
                ?elaboratoId=&lt;id&gt;
              </code>
              .
            </p>
            <div className="pt-2">
              <a
                href="?elaboratoId=00000000-0000-4000-8000-000000000001"
                className="inline-block px-4 py-2.5 bg-orange-700 text-white font-semibold rounded-lg shadow-sm hover:bg-orange-800 transition text-sm"
              >
                Carica Elaborato di Esempio (Test ID)
              </a>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
