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
    <main className="min-h-screen bg-gray-100 py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-white p-6 rounded-xl shadow border border-gray-200">
          <h1 className="text-2xl font-bold text-gray-900">
            Consultazione Valutazione Studente (RF_GDE_008)
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Elaborato ID:{' '}
            <span className="font-mono font-semibold">{elaboratoId}</span>
          </p>
        </div>

        <ConsultazioneValutazioneElaborato elaboratoId={elaboratoId} />
      </div>
    </main>
  );
}
