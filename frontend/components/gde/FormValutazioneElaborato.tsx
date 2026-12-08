'use client';

import React, { useEffect, useState } from 'react';
import { ReportIndividualePanel } from '../report/ReportIndividualePanel';
import { fetchValutazione, salvaValutazione } from '../../lib/api/valutazione';
import type { RisultatoValutazioneDTO } from '../../../backend/src/control/valutazione.control';

interface FormValutazioneElaboratoProps {
  elaboratoId: string;
  onSuccess?: (risultato: RisultatoValutazioneDTO) => void;
}

export function FormValutazioneElaborato({
  elaboratoId,
  onSuccess,
}: FormValutazioneElaboratoProps) {
  const [reportVisualizzato, setReportVisualizzato] = useState<boolean>(false);
  const [votoFinale, setVotoFinale] = useState<string>('');
  const [commentoEsplicativo, setCommentoEsplicativo] = useState<string>('');
  const [analisiAI, setAnalisiAI] = useState<string>('');
  const [correzioni, setCorrezioni] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    fetchValutazione(elaboratoId)
      .then((data) => {
        if (!isMounted || !data) return;
        if (data.votoFinale !== null && data.votoFinale !== undefined) {
          setVotoFinale(String(data.votoFinale));
        }
        if (data.commentoEsplicativo) {
          setCommentoEsplicativo(data.commentoEsplicativo);
        }
        if (data.analisiAI) {
          setAnalisiAI(data.analisiAI);
        }
        if (data.correzioni) {
          setCorrezioni(data.correzioni);
        }
      })
      .catch(() => {
        // Nessuna valutazione o bozza precedente presente
      });

    return () => {
      isMounted = false;
    };
  }, [elaboratoId]);

  const handleSave = async (isBozza: boolean) => {
    setError(null);
    setSuccess(null);

    if (!isBozza && !reportVisualizzato) {
      setError(
        'Attenzione: Presa visione del report AI obbligatoria prima di inviare la valutazione definitiva.',
      );
      return;
    }

    try {
      setLoading(true);
      const payload = {
        votoFinale: votoFinale !== '' ? Number(votoFinale) : null,
        commentoEsplicativo: commentoEsplicativo || null,
        analisiAI: analisiAI || null,
        correzioni: correzioni || null,
        isBozza,
      };

      const res = await salvaValutazione(elaboratoId, payload);
      setSuccess(
        isBozza
          ? 'Salvato in bozza con successo.'
          : 'Valutazione inviata in modo definitivo.',
      );
      if (onSuccess) onSuccess(res);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Errore salvataggio.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200 space-y-4">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div>
            <h2 className="text-lg font-bold text-stone-900">
              Report Utilizzo AI Generativa
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Esame obbligatorio del report AI prima dell&apos;invio definitivo
            </p>
          </div>
          <span className="px-2.5 py-1 text-xs font-semibold bg-blue-50 text-blue-700 rounded-md border border-blue-200">
            Obbligatorio
          </span>
        </div>

        <ReportIndividualePanel
          elaboratoId={elaboratoId}
          onReportVisualizzato={() => setReportVisualizzato(true)}
        />

        <div className="pt-3 border-t border-stone-100">
          <label className="flex items-center gap-3 p-3 bg-stone-50 rounded-xl border border-stone-200 cursor-pointer hover:bg-stone-100/80 transition">
            <input
              type="checkbox"
              checked={reportVisualizzato}
              onChange={(e) => setReportVisualizzato(e.target.checked)}
              className="h-4 w-4 rounded border-stone-300 text-orange-600 focus:ring-orange-600"
            />
            <span className="text-sm font-medium text-stone-800">
              Confermo di aver preso visione del Report AI dello studente
            </span>
          </label>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200 space-y-5">
        <div className="border-b border-stone-100 pb-3">
          <h2 className="text-lg font-bold text-stone-900">
            Form di Valutazione Elaborato
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Assegna il voto finale, inserisci il commento esplicativo,
            l&apos;analisi sull&apos;uso dell&apos;AI e le eventuali correzioni
          </p>
        </div>

        {error && (
          <div className="p-4 bg-red-50 text-red-800 text-sm rounded-xl border border-red-200 flex items-start gap-3">
            <span className="font-bold">⚠️</span>
            <div>
              <p className="font-semibold">
                Impossibile completare l&apos;operazione
              </p>
              <p className="text-xs mt-0.5 text-red-700">{error}</p>
            </div>
          </div>
        )}

        {success && (
          <div className="p-4 bg-emerald-50 text-emerald-800 text-sm rounded-xl border border-emerald-200 flex items-start gap-3">
            <span className="font-bold">✓</span>
            <div>
              <p className="font-semibold">Operazione riuscita</p>
              <p className="text-xs mt-0.5 text-emerald-700">{success}</p>
            </div>
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label
              htmlFor="votoFinale"
              className="block text-sm font-medium text-stone-800 mb-1.5"
            >
              Voto Finale{' '}
              <span className="text-stone-400 font-normal">(0 - 10)</span>
            </label>
            <input
              id="votoFinale"
              type="number"
              step="0.01"
              min="0"
              max="10"
              placeholder="Es. 8.50"
              value={votoFinale}
              onChange={(e) => setVotoFinale(e.target.value)}
              className="w-full sm:w-1/3 rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-600/20"
            />
          </div>

          <div>
            <label
              htmlFor="commentoEsplicativo"
              className="block text-sm font-medium text-stone-800 mb-1.5"
            >
              Commento Esplicativo{' '}
              <span className="text-stone-400 font-normal">
                (max 500 caratteri)
              </span>
            </label>
            <textarea
              id="commentoEsplicativo"
              rows={3}
              maxLength={500}
              placeholder="Inserisci un commento sintetico sull'elaborato consegnato..."
              value={commentoEsplicativo}
              onChange={(e) => setCommentoEsplicativo(e.target.value)}
              className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-600/20"
            />
          </div>

          <div>
            <label
              htmlFor="analisiAI"
              className="block text-sm font-medium text-stone-800 mb-1.5"
            >
              Analisi sull&apos;uso dell&apos;AI{' '}
              <span className="text-stone-400 font-normal">
                (max 1000 caratteri)
              </span>
            </label>
            <textarea
              id="analisiAI"
              rows={4}
              maxLength={1000}
              placeholder="Valutazione critica sull'interazione dello studente con l'assistente AI..."
              value={analisiAI}
              onChange={(e) => setAnalisiAI(e.target.value)}
              className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-600/20"
            />
          </div>

          <div>
            <label
              htmlFor="correzioni"
              className="block text-sm font-medium text-stone-800 mb-1.5"
            >
              Correzioni Puntuali{' '}
              <span className="text-stone-400 font-normal">
                (max 2000 caratteri, opzionale)
              </span>
            </label>
            <textarea
              id="correzioni"
              rows={4}
              maxLength={2000}
              placeholder="Eventuali annotazioni o correzioni puntuali sul testo..."
              value={correzioni}
              onChange={(e) => setCorrezioni(e.target.value)}
              className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-600/20"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-stone-100">
          <button
            type="button"
            disabled={loading}
            onClick={() => handleSave(true)}
            className="flex-1 rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-50 disabled:opacity-60 shadow-sm"
          >
            Salva in Bozza
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => handleSave(false)}
            className="flex-1 rounded-lg bg-orange-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-800 disabled:opacity-60 shadow-sm"
          >
            Invia Definitiva
          </button>
        </div>
      </div>
    </div>
  );
}
