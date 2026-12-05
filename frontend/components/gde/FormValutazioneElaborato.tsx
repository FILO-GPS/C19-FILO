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
        'Attenzione (RF_GRP_004): Presa visione del report AI obbligatoria prima di inviare la valutazione definitiva.',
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
          ? 'Salvato in bozza (RF_GDE_010).'
          : 'Valutazione inviata (RF_GDE_007).',
      );
      if (onSuccess) onSuccess(res);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Errore salvataggio.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto p-6">
      <div className="bg-white p-6 rounded-xl shadow border border-gray-200 space-y-4">
        <h2 className="text-xl font-bold">
          Report AI (Obbligatorio RF_GRP_004)
        </h2>
        <ReportIndividualePanel
          elaboratoId={elaboratoId}
          onReportVisualizzato={() => setReportVisualizzato(true)}
        />
        <label className="flex items-center gap-2 pt-2 border-t text-sm text-gray-700 cursor-pointer">
          <input
            type="checkbox"
            checked={reportVisualizzato}
            onChange={(e) => setReportVisualizzato(e.target.checked)}
            className="h-4 w-4 rounded border-gray-300"
          />
          <span>
            Confermo di aver preso visione del Report AI dello studente
            (RF_GRP_004)
          </span>
        </label>
      </div>

      <div className="bg-white p-6 rounded-xl shadow border border-gray-200 space-y-4">
        <h2 className="text-xl font-bold">Valutazione Elaborato (GDE)</h2>
        {error && (
          <div className="p-3 bg-red-50 text-red-700 text-sm rounded">
            {error}
          </div>
        )}
        {success && (
          <div className="p-3 bg-green-50 text-green-700 text-sm rounded">
            {success}
          </div>
        )}

        <div>
          <label className="block text-sm font-semibold mb-1">
            Voto Finale (0-10)
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            max="10"
            value={votoFinale}
            onChange={(e) => setVotoFinale(e.target.value)}
            className="w-full md:w-1/3 px-3 py-2 border rounded"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1">
            Commento Esplicativo (max 500)
          </label>
          <textarea
            rows={3}
            maxLength={500}
            value={commentoEsplicativo}
            onChange={(e) => setCommentoEsplicativo(e.target.value)}
            className="w-full px-3 py-2 border rounded"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1">
            Analisi AI (max 1000)
          </label>
          <textarea
            rows={4}
            maxLength={1000}
            value={analisiAI}
            onChange={(e) => setAnalisiAI(e.target.value)}
            className="w-full px-3 py-2 border rounded"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1">
            Correzioni (max 2000)
          </label>
          <textarea
            rows={4}
            maxLength={2000}
            value={correzioni}
            onChange={(e) => setCorrezioni(e.target.value)}
            className="w-full px-3 py-2 border rounded"
          />
        </div>

        <div className="flex gap-4 pt-4 border-t">
          <button
            type="button"
            disabled={loading}
            onClick={() => handleSave(true)}
            className="px-4 py-2 bg-gray-600 text-white font-semibold rounded"
          >
            Salva in Bozza (RF_GDE_010)
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => handleSave(false)}
            className="px-4 py-2 bg-blue-600 text-white font-semibold rounded"
          >
            Invia Definitiva (RF_GDE_007)
          </button>
        </div>
      </div>
    </div>
  );
}
