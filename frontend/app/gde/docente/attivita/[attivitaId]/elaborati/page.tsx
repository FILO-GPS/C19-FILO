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
    <main className="min-h-screen bg-gray-100 py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-white p-6 rounded-xl shadow border border-gray-200">
          <h1 className="text-2xl font-bold text-gray-900">
            Valutazione Elaborati Attivit&agrave; Didattica (RF_GDE_005)
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Attivit&agrave; ID:{' '}
            <span className="font-mono font-semibold">{attivitaId}</span>
          </p>
        </div>

        {elaboratoId ? (
          <FormValutazioneElaborato elaboratoId={elaboratoId} />
        ) : (
          <div className="bg-white p-8 rounded-xl shadow border border-gray-200 text-center space-y-4">
            <h2 className="text-lg font-semibold text-gray-800">
              Seleziona un elaborato da valutare
            </h2>
            <p className="text-sm text-gray-600 max-w-md mx-auto">
              Per procedere alla valutazione, specificare l&apos;identificativo
              dell&apos;elaborato consegnato tramite il parametro URL{' '}
              <code className="bg-gray-100 px-1 py-0.5 rounded font-mono text-xs">
                ?elaboratoId=&lt;id&gt;
              </code>
              .
            </p>
            <div className="pt-2">
              <a
                href="?elaboratoId=00000000-0000-4000-8000-000000000001"
                className="inline-block px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow hover:bg-blue-700 transition text-sm"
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
