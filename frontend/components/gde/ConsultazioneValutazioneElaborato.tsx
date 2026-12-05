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
      <div className="p-8 text-center text-stone-600 bg-white rounded-2xl shadow-sm border border-stone-200">
        Caricamento esito valutazione in corso...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 text-red-800 rounded-2xl shadow-sm border border-red-200">
        <h3 className="text-lg font-semibold mb-1">
          Accesso alla valutazione non disponibile
        </h3>
        <p className="text-sm text-red-700">{error}</p>
      </div>
    );
  }

  if (!valutazione) {
    return null;
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-6 space-y-6">
      <div className="border-b border-stone-100 pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-xl font-bold text-stone-900">
            Esito Valutazione Elaborato
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Consultazione ufficiale della valutazione rilasciata dal docente
          </p>
        </div>
        <span
          className={`px-3 py-1 text-xs font-semibold rounded-full ${
            valutazione.bozza
              ? 'bg-amber-100 text-amber-800 border border-amber-200'
              : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
          }`}
        >
          {valutazione.bozza ? 'Bozza' : 'Definitivo'}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-stone-50 p-4 rounded-xl border border-stone-200">
          <span className="block text-xs font-medium text-stone-500 uppercase tracking-wider">
            Voto Finale
          </span>
          <span className="block text-3xl font-bold text-orange-700 mt-1">
            {valutazione.votoFinale !== null &&
            valutazione.votoFinale !== undefined
              ? valutazione.votoFinale.toFixed(2)
              : 'N.D.'}
            <span className="text-lg text-stone-400 font-normal"> / 10</span>
          </span>
        </div>

        <div className="bg-stone-50 p-4 rounded-xl border border-stone-200">
          <span className="block text-xs font-medium text-stone-500 uppercase tracking-wider">
            Stato Elaborato
          </span>
          <span className="block text-lg font-semibold text-stone-800 mt-1">
            {valutazione.statoElaborato}
          </span>
        </div>
      </div>

      {valutazione.commentoEsplicativo && (
        <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 space-y-1.5">
          <h4 className="text-sm font-semibold text-stone-800">
            Commento Esplicativo del Docente
          </h4>
          <p className="text-sm text-stone-700 leading-relaxed">
            {valutazione.commentoEsplicativo}
          </p>
        </div>
      )}

      {valutazione.analisiAI && (
        <div className="p-4 bg-blue-50/70 rounded-xl border border-blue-200 space-y-1.5">
          <h4 className="text-sm font-semibold text-blue-900">
            Analisi sull&apos;uso dell&apos;Intelligenza Artificiale
          </h4>
          <p className="text-sm text-blue-800 leading-relaxed">
            {valutazione.analisiAI}
          </p>
        </div>
      )}

      {valutazione.correzioni && (
        <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 space-y-1.5">
          <h4 className="text-sm font-semibold text-stone-800">
            Correzioni Puntuali
          </h4>
          <p className="text-sm text-stone-700 leading-relaxed whitespace-pre-wrap font-mono text-xs bg-white p-3 rounded-lg border border-stone-200">
            {valutazione.correzioni}
          </p>
        </div>
      )}
    </div>
  );
}
