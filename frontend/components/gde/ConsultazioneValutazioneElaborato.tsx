'use client';

import React, { useEffect, useState } from 'react';
import { fetchValutazione } from '../../lib/api/valutazione';
import type { RisultatoValutazioneDTO } from '../../../backend/src/control/valutazione.control';

interface ConsultazioneValutazioneElaboratoProps {
  elaboratoId: string;
}

export function ConsultazioneValutazioneElaborato({
  elaboratoId,
}: ConsultazioneValutazioneElaboratoProps) {
  const [valutazione, setValutazione] =
    useState<RisultatoValutazioneDTO | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    fetchValutazione(elaboratoId)
      .then((data) => {
        if (isMounted) {
          setValutazione(data);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : 'Impossibile recuperare la valutazione.',
          );
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [elaboratoId]);

  if (loading) {
    return (
      <div className="p-8 text-center text-gray-600 bg-white rounded-xl shadow border border-gray-200">
        Caricamento esito valutazione in corso...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 text-red-700 rounded-xl shadow border border-red-200">
        <h3 className="text-lg font-semibold mb-1">
          Accesso alla valutazione non disponibile
        </h3>
        <p className="text-sm">{error}</p>
      </div>
    );
  }

  if (!valutazione) {
    return null;
  }

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white rounded-xl shadow-md border border-gray-200 space-y-6">
      <div className="border-b pb-4 flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">
          Esito Valutazione Elaborato (RF_GDE_008)
        </h2>
        <span
          className={`px-3 py-1 text-xs font-semibold rounded-full ${
            valutazione.bozza
              ? 'bg-amber-100 text-amber-800'
              : 'bg-green-100 text-green-800'
          }`}
        >
          {valutazione.bozza ? 'Bozza' : 'Definitivo'}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
          <span className="block text-xs font-medium text-gray-500 uppercase">
            Voto Finale
          </span>
          <span className="block text-3xl font-bold text-blue-600 mt-1">
            {valutazione.votoFinale !== null &&
            valutazione.votoFinale !== undefined
              ? valutazione.votoFinale.toFixed(2)
              : 'N.D.'}
            <span className="text-lg text-gray-400 font-normal"> / 10</span>
          </span>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
          <span className="block text-xs font-medium text-gray-500 uppercase">
            Stato Elaborato
          </span>
          <span className="block text-lg font-semibold text-gray-800 mt-1">
            {valutazione.statoElaborato}
          </span>
        </div>
      </div>

      {valutazione.commentoEsplicativo && (
        <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 space-y-1">
          <h4 className="text-sm font-semibold text-gray-700">
            Commento Esplicativo del Docente
          </h4>
          <p className="text-sm text-gray-800 leading-relaxed">
            {valutazione.commentoEsplicativo}
          </p>
        </div>
      )}

      {valutazione.analisiAI && (
        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200 space-y-1">
          <h4 className="text-sm font-semibold text-blue-900">
            Analisi sull&apos;uso dell&apos;Intelligenza Artificiale
          </h4>
          <p className="text-sm text-blue-800 leading-relaxed">
            {valutazione.analisiAI}
          </p>
        </div>
      )}

      {valutazione.correzioni && (
        <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 space-y-1">
          <h4 className="text-sm font-semibold text-gray-700">
            Correzioni Puntuali
          </h4>
          <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
            {valutazione.correzioni}
          </p>
        </div>
      )}
    </div>
  );
}
