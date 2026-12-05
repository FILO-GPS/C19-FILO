import React from 'react';
import { ConsultazioneValutazioneElaborato } from '../../../../../../components/gde/ConsultazioneValutazioneElaborato';

interface PageProps {
  params: Promise<{ elaboratoId: string }>;
}

export default async function StudenteValutazioneElaboratoPage({
  params,
}: PageProps) {
  const { elaboratoId } = await params;

  return (
    <main className="min-h-screen bg-stone-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-orange-700">
                FILO · Consultazione Studente
              </p>
              <h1 className="mt-1 text-2xl font-bold text-stone-900">
                Consultazione Esito Valutazione
              </h1>
              <p className="mt-1 text-sm text-stone-600">
                Elaborato ID:{' '}
                <span className="font-mono font-semibold text-stone-800">
                  {elaboratoId}
                </span>
              </p>
            </div>
          </div>
        </div>

        <ConsultazioneValutazioneElaborato elaboratoId={elaboratoId} />
      </div>
    </main>
  );
}
