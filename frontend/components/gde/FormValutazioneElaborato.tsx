'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { ReportIndividualePanel } from '../report/ReportIndividualePanel';
import { segnaReportVisualizzato } from '../../lib/api/report';
import {
  fetchValutazione,
  salvaValutazione,
  type RisultatoValutazioneDTO,
} from '../../lib/api/valutazione';

interface FormValutazioneElaboratoProps {
  elaboratoId: string;
  onSuccess?: (risultato: RisultatoValutazioneDTO) => void;
}

export function FormValutazioneElaborato({
  elaboratoId,
  onSuccess,
}: FormValutazioneElaboratoProps) {
  const [activeTab, setActiveTab] = useState<'report' | 'valutazione'>(
    'report',
  );
  const [reportCaricato, setReportCaricato] = useState<boolean>(false);
  const [reportVisualizzato, setReportVisualizzato] = useState<boolean>(false);
  const [isMarkingVisualizzato, setIsMarkingVisualizzato] =
    useState<boolean>(false);
  const [evidenziaAvviso, setEvidenziaAvviso] = useState<boolean>(false);

  const [votoFinale, setVotoFinale] = useState<string>('');
  const [commentoEsplicativo, setCommentoEsplicativo] = useState<string>('');
  const [analisiAI, setAnalisiAI] = useState<string>('');
  const [correzioni, setCorrezioni] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleReportCaricato = useCallback((visualizzato: boolean) => {
    setReportCaricato(true);
    if (visualizzato) {
      setReportVisualizzato(true);
      setEvidenziaAvviso(false);
    }
  }, []);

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

  const handleTabValutazioneClick = () => {
    if (!reportVisualizzato) {
      setActiveTab('report');
      setEvidenziaAvviso(true);
      return;
    }
    setActiveTab('valutazione');
  };

  const handleConfermaLetturaReport = async () => {
    if (!reportCaricato || isMarkingVisualizzato) return;
    try {
      setIsMarkingVisualizzato(true);
      setError(null);
      await segnaReportVisualizzato(elaboratoId);
      setReportVisualizzato(true);
      setEvidenziaAvviso(false);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Errore durante la presa visione del report.',
      );
    } finally {
      setIsMarkingVisualizzato(false);
    }
  };

  const handleSave = async (isBozza: boolean) => {
    setError(null);
    setSuccess(null);

    if (!isBozza && !reportVisualizzato) {
      setError(
        'Attenzione: Presa visione del report AI obbligatoria prima di inviare la valutazione definitiva.',
      );
      setActiveTab('report');
      setEvidenziaAvviso(true);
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
    <div className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
      {/* Header a 2 tab affiancate */}
      <div className="grid grid-cols-2 border-b border-stone-200">
        <button
          type="button"
          onClick={() => setActiveTab('report')}
          className={`py-4 px-4 text-sm font-semibold text-center transition border-b-2 ${
            activeTab === 'report'
              ? 'text-[#C24E00] border-[#C24E00]'
              : 'text-stone-600 border-transparent hover:text-stone-900'
          }`}
        >
          Visualizza report
        </button>

        <button
          type="button"
          onClick={handleTabValutazioneClick}
          aria-disabled={!reportVisualizzato}
          className={`py-4 px-4 text-sm font-semibold flex items-center justify-center gap-2 transition border-b-2 ${
            !reportVisualizzato
              ? 'text-stone-400 border-transparent cursor-not-allowed'
              : activeTab === 'valutazione'
                ? 'text-[#C24E00] border-[#C24E00]'
                : 'text-stone-600 border-transparent hover:text-stone-900'
          }`}
        >
          {!reportVisualizzato && (
            <svg
              className="w-4 h-4 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16 11V7a4 4 0 00-8 0v4M5 11h14a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2z"
              />
            </svg>
          )}
          <span>Rilascia valutazione</span>
        </button>
      </div>

      {/* TAB 1: Visualizza report */}
      <div
        className={activeTab === 'report' ? 'block p-6 space-y-6' : 'hidden'}
      >
        <ReportIndividualePanel
          elaboratoId={elaboratoId}
          embedded
          onReportVisualizzato={handleReportCaricato}
        />

        {!reportVisualizzato && reportCaricato && (
          <div className="pt-2 pb-4 flex justify-center">
            <div
              className={`w-full max-w-sm bg-white rounded-2xl p-6 text-center border shadow-[0_10px_30px_rgba(0,0,0,0.08)] transition ${
                evidenziaAvviso
                  ? 'border-amber-400 ring-2 ring-amber-300/60'
                  : 'border-stone-200'
              }`}
            >
              <div className="flex justify-center mb-3">
                <svg
                  className="w-7 h-7 text-amber-400"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
                  />
                </svg>
              </div>

              <h3 className="text-lg font-bold text-stone-900">
                Report non visualizzato!
              </h3>

              <div className="my-3 border-t border-stone-100" />

              <p className="text-xs text-stone-500 leading-relaxed px-2">
                Per poter rilasciare una valutazione visionare prima il report!
              </p>

              <button
                type="button"
                disabled={isMarkingVisualizzato}
                onClick={handleConfermaLetturaReport}
                className="mt-5 px-9 py-2 rounded-xl border border-[#C24E00]/60 text-sm font-semibold text-[#C24E00] hover:bg-orange-50 transition disabled:opacity-60"
              >
                {isMarkingVisualizzato ? 'Salvataggio...' : 'Okay'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* TAB 2: Rilascia valutazione */}
      <div
        className={
          activeTab === 'valutazione' ? 'block p-6 space-y-5' : 'hidden'
        }
      >
        <div className="border-b border-stone-100 pb-3">
          <h2 className="text-lg font-bold text-stone-900">
            Rilascia valutazione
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
              className="w-full sm:w-1/2 rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-[#C24E00] focus:outline-none focus:ring-2 focus:ring-[#C24E00]/20"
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
              className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-[#C24E00] focus:outline-none focus:ring-2 focus:ring-[#C24E00]/20"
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
              className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-[#C24E00] focus:outline-none focus:ring-2 focus:ring-[#C24E00]/20"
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
              className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-[#C24E00] focus:outline-none focus:ring-2 focus:ring-[#C24E00]/20"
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
            className="flex-1 rounded-lg bg-[#C24E00] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a64200] disabled:opacity-60 shadow-sm"
          >
            Invia Definitiva
          </button>
        </div>
      </div>
    </div>
  );
}
