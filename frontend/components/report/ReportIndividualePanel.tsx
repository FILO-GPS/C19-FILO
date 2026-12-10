'use client';

import React, { useEffect, useState } from 'react';
import type {
  ReportIndividualeDTO,
  DettaglioInterazioneReportDTO,
} from '../../../backend/src/control/report.control';
import {
  fetchReportIndividuale,
  scaricaReportIndividuale,
} from '../../lib/api/report';

interface ReportIndividualePanelProps {
  elaboratoId: string;
  onReportVisualizzato?: (visualizzato: boolean) => void;
  embedded?: boolean;
}

export function ReportIndividualePanel({
  elaboratoId,
  onReportVisualizzato,
  embedded = false,
}: ReportIndividualePanelProps) {
  const [report, setReport] = useState<ReportIndividualeDTO | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    Promise.resolve().then(() => {
      if (isMounted) {
        setLoading(true);
        setError(null);

        fetchReportIndividuale(elaboratoId)
          .then((data: ReportIndividualeDTO) => {
            if (isMounted) {
              setReport(data);
              setLoading(false);
              if (onReportVisualizzato) {
                onReportVisualizzato(data.visualizzatoDalDocente);
              }
            }
          })
          .catch((err: unknown) => {
            if (isMounted) {
              const errMsg =
                err instanceof Error
                  ? err.message
                  : 'Impossibile caricare il report individuale.';
              setError(errMsg);
              setLoading(false);
            }
          });
      }
    });

    return () => {
      isMounted = false;
    };
  }, [elaboratoId, onReportVisualizzato]);

  const handleDownload = async () => {
    if (!report) return;
    try {
      const updated = await scaricaReportIndividuale(elaboratoId);
      setReport(updated);
      const fileContent = `# Report Utilizzo AI - ${report.studente.nome} ${report.studente.cognome}
Attività: ${report.attivita.titolo} (Classe ${report.aula.classe}${report.aula.sezione})
Data Generazione: ${new Date().toLocaleString()}
Indice AI / Anomalia: ${report.metriche.percentualeAI}%
Interazioni Totali: ${report.metriche.totaleInterazioni} (Conformi: ${report.metriche.interazioniConformi}, Non Conformi: ${report.metriche.interazioniNonConformi})

Sintesi:
${report.contenutoReport}
`;
      const blob = new Blob([fileContent], {
        type: 'text/markdown;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `report-ai-${report.studente.cognome}-${report.studente.nome}.md`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err: unknown) {
      const errMsg =
        err instanceof Error
          ? err.message
          : 'Errore durante il download del report.';
      setError(errMsg);
    }
  };

  if (loading) {
    return (
      <div className="p-6 text-center">
        <p className="text-sm text-stone-500">
          Caricamento report utilizzo IA in corso...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 rounded-xl border border-red-200">
        <h3 className="text-sm font-semibold text-red-800">
          Errore di caricamento report
        </h3>
        <p className="text-xs text-red-600 mt-1">{error}</p>
      </div>
    );
  }

  if (!report) {
    return null;
  }

  const isUsoAssente = report.metriche.totaleInterazioni === 0;

  if (embedded) {
    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-stone-900">
            Report sull&apos;uso dell&apos;AI
          </h2>
          <button
            type="button"
            onClick={handleDownload}
            title="Scarica Report"
            aria-label="Scarica Report"
            className="relative p-2 rounded-lg text-stone-600 hover:text-stone-900 hover:bg-stone-100 transition"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5m0 0l5-5m-5 5V3"
              />
            </svg>
            {report.scaricato && (
              <span
                className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500"
                title="Già scaricato"
              />
            )}
          </button>
        </div>

        {isUsoAssente ? (
          <div className="space-y-3">
            <div className="px-4 py-3 bg-[#E3EEFF] rounded-xl">
              <p className="text-sm font-semibold text-[#1E4E8C]">
                Lo studente non ha usato l&apos;AI
              </p>
            </div>
            <p className="text-sm font-semibold text-stone-800">
              {report.attivita.titolo} · {report.studente.nome}{' '}
              {report.studente.cognome}
            </p>
            <p className="text-sm text-stone-600 leading-relaxed">
              {report.contenutoReport ||
                "Nel report non risultano interazioni con strumenti di IA durante l'attività."}
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="p-4 bg-stone-50 rounded-xl border border-stone-200">
              <h4 className="text-xs font-semibold uppercase tracking-wide text-stone-500 mb-1">
                Sintesi Analitica
              </h4>
              <p className="text-sm text-stone-800 leading-relaxed">
                {report.contenutoReport}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-stone-50 p-3 rounded-xl border border-stone-200 text-center">
                <span className="block text-xl font-bold text-stone-900">
                  {report.metriche.totaleInterazioni}
                </span>
                <span className="block text-[11px] font-medium text-stone-500 uppercase mt-0.5">
                  Interazioni Totali
                </span>
              </div>
              <div className="bg-stone-50 p-3 rounded-xl border border-stone-200 text-center">
                <span
                  className={`block text-xl font-bold ${report.metriche.percentualeAI > 30 ? 'text-red-600' : 'text-blue-600'}`}
                >
                  {report.metriche.percentualeAI}%
                </span>
                <span className="block text-[11px] font-medium text-stone-500 uppercase mt-0.5">
                  Tasso di Non Conformità
                </span>
              </div>
              <div className="bg-stone-50 p-3 rounded-xl border border-stone-200 text-center">
                <span className="block text-xl font-bold text-emerald-600">
                  {report.metriche.interazioniConformi}
                </span>
                <span className="block text-[11px] font-medium text-stone-500 uppercase mt-0.5">
                  Conformi
                </span>
              </div>
              <div className="bg-stone-50 p-3 rounded-xl border border-stone-200 text-center">
                <span className="block text-xl font-bold text-amber-600">
                  {report.metriche.interazioniNonConformi}
                </span>
                <span className="block text-[11px] font-medium text-stone-500 uppercase mt-0.5">
                  Non Conformi
                </span>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-stone-900 mb-2">
                Cronologia Prompt e Interazioni AI
              </h3>
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {report.interazioni.map(
                  (interazione: DettaglioInterazioneReportDTO) => (
                    <div
                      key={interazione.id}
                      className="p-3.5 rounded-xl border border-stone-200 bg-stone-50/60 space-y-2"
                    >
                      <div className="flex justify-between items-center text-xs text-stone-500">
                        <span className="font-medium text-stone-700">
                          {interazione.servizioAI}
                        </span>
                        <span>
                          {new Date(interazione.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <span
                          className={`px-2 py-0.5 text-[11px] font-semibold rounded ${interazione.esitoInterazione === 'CONFORME' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}
                        >
                          {interazione.esitoInterazione}
                        </span>
                        {interazione.sceltaSocratica && (
                          <span className="px-2 py-0.5 text-[11px] font-semibold bg-purple-100 text-purple-800 rounded">
                            Scelta: {interazione.sceltaSocratica}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-stone-800">
                        <p className="font-medium text-stone-500">
                          Prompt originale:
                        </p>
                        <p className="bg-white border border-stone-200 p-2 rounded-lg mt-1 font-mono text-stone-700">
                          {interazione.testoOriginale}
                        </p>
                      </div>
                      {interazione.testoRiformulato && (
                        <div className="text-xs text-stone-800">
                          <p className="font-medium text-stone-500">
                            Testo riformulato / suggerito:
                          </p>
                          <p className="bg-blue-50 border border-blue-100 p-2 rounded-lg mt-1 font-mono text-blue-800">
                            {interazione.testoRiformulato}
                          </p>
                        </div>
                      )}
                    </div>
                  ),
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden p-6 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b pb-4 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Report Utilizzo AI Generativa
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Studente:{' '}
            <span className="font-semibold text-gray-800">
              {report.studente.nome} {report.studente.cognome}
            </span>{' '}
            | Attività:{' '}
            <span className="font-semibold text-gray-800">
              {report.attivita.titolo}
            </span>{' '}
            (Classe {report.aula.classe}
            {report.aula.sezione})
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span
            className={`px-3 py-1 text-xs font-semibold rounded-full ${report.visualizzatoDalDocente ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}
          >
            {report.visualizzatoDalDocente
              ? 'Presa visione effettuata'
              : 'Da visionare'}
          </span>
          <span className="px-3 py-1 text-xs font-semibold bg-blue-100 text-blue-800 rounded-full">
            Stato: {report.statoElaborato}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleDownload}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm rounded-lg shadow transition flex items-center gap-2"
        >
          <span>Scarica Report</span>
          {report.scaricato && (
            <span
              className="inline-block w-2 h-2 rounded-full bg-green-400"
              title="Già scaricato"
            />
          )}
        </button>
      </div>

      <div>
        {isUsoAssente ? (
          <div className="p-6 bg-blue-50 border border-blue-200 rounded-lg text-center space-y-2">
            <h4 className="text-lg font-medium text-blue-900">
              Nessun utilizzo di IA rilevato
            </h4>
            <p className="text-sm text-blue-700">{report.contenutoReport}</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
              <h4 className="text-sm font-semibold text-gray-700 mb-1">
                Sintesi Analitica
              </h4>
              <p className="text-sm text-gray-800 leading-relaxed">
                {report.contenutoReport}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 text-center">
                <span className="block text-2xl font-bold text-gray-900">
                  {report.metriche.totaleInterazioni}
                </span>
                <span className="block text-xs font-medium text-gray-500 uppercase mt-1">
                  Interazioni Totali
                </span>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 text-center">
                <span className="block text-2xl font-bold text-green-600">
                  {report.metriche.interazioniConformi}
                </span>
                <span className="block text-xs font-medium text-gray-500 uppercase mt-1">
                  Conformi
                </span>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 text-center">
                <span className="block text-2xl font-bold text-amber-600">
                  {report.metriche.interazioniNonConformi}
                </span>
                <span className="block text-xs font-medium text-gray-500 uppercase mt-1">
                  Non Conformi
                </span>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 text-center">
                <span
                  className={`block text-2xl font-bold ${report.metriche.percentualeAI > 30 ? 'text-red-600' : 'text-blue-600'}`}
                >
                  {report.metriche.percentualeAI}%
                </span>
                <span className="block text-xs font-medium text-gray-500 uppercase mt-1">
                  Indice AI / Anomalia
                </span>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                Cronologia Prompt e Interazioni AI
              </h3>
              <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                {report.interazioni.map(
                  (interazione: DettaglioInterazioneReportDTO) => (
                    <div
                      key={interazione.id}
                      className="p-4 rounded-lg border border-gray-200 bg-white shadow-sm space-y-2"
                    >
                      <div className="flex justify-between items-center text-xs text-gray-500">
                        <span className="font-medium text-gray-700">
                          Servizio: {interazione.servizioAI}
                        </span>
                        <span>
                          {new Date(interazione.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <span
                          className={`px-2 py-0.5 text-xs font-semibold rounded ${interazione.esitoInterazione === 'CONFORME' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}
                        >
                          {interazione.esitoInterazione}
                        </span>
                        {interazione.sceltaSocratica && (
                          <span className="px-2 py-0.5 text-xs font-semibold bg-purple-100 text-purple-800 rounded">
                            Scelta: {interazione.sceltaSocratica}
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-gray-800">
                        <p className="font-medium text-xs text-gray-500">
                          Prompt originale:
                        </p>
                        <p className="bg-gray-50 p-2 rounded mt-1 font-mono text-xs text-gray-700">
                          {interazione.testoOriginale}
                        </p>
                      </div>
                      {interazione.testoRiformulato && (
                        <div className="text-sm text-gray-800">
                          <p className="font-medium text-xs text-gray-500">
                            Testo riformulato / suggerito:
                          </p>
                          <p className="bg-blue-50 p-2 rounded mt-1 font-mono text-xs text-blue-700">
                            {interazione.testoRiformulato}
                          </p>
                        </div>
                      )}
                    </div>
                  ),
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
