'use client';

import React from 'react';
import type { QuesitoWizard } from './types';

interface Step2QuesitiProps {
  quesiti: QuesitoWizard[];
  isRilasciata: boolean;
  fieldErrors: Record<string, string>;
  clearFieldError: (key: string) => void;
  onAddQuesito: (tipo: 'APERTA' | 'MULTIPLA') => void;
  onUpdateQuesito: (index: number, field: string, value: unknown) => void;
  onQuesitoDeleteClick: (qIndex: number) => void;
  onOpzioneDeleteClick: (qIndex: number, opIndex: number) => void;
}

export function Step2Quesiti({
  quesiti,
  isRilasciata,
  fieldErrors,
  clearFieldError,
  onAddQuesito,
  onUpdateQuesito,
  onQuesitoDeleteClick,
  onOpzioneDeleteClick,
}: Step2QuesitiProps) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-gray-800">
          Step 2: Configurazione Quesiti
        </h2>
        {!isRilasciata && (
          <div className="space-x-2">
            <button
              type="button"
              onClick={() => onAddQuesito('MULTIPLA')}
              className="px-3 py-1.5 border border-[#C24E00] text-[#C24E00] rounded-xl text-sm font-bold hover:bg-orange-50 transition shadow-xs"
            >
              + Multipla
            </button>
            <button
              type="button"
              onClick={() => onAddQuesito('APERTA')}
              className="px-3 py-1.5 border border-[#C24E00] text-[#C24E00] rounded-xl text-sm font-bold hover:bg-orange-50 transition shadow-xs"
            >
              + Aperta
            </button>
          </div>
        )}
      </div>

      {isRilasciata && (
        <p className="text-sm text-red-600 bg-red-50 p-2 rounded">
          Attività rilasciata: i quesiti sono immutabili.
        </p>
      )}

      <div className="space-y-6">
        {quesiti.map((q, qIndex) => (
          <div
            key={q.id}
            className="border border-gray-200 p-4 rounded-md bg-gray-50 space-y-3"
          >
            <div className="flex justify-between items-center">
              <span className="font-semibold text-sm text-gray-700">
                Quesito {qIndex + 1} (
                {q.tipo === 'APERTA' ? 'Aperta' : 'Multipla'})
              </span>
              {!isRilasciata && (
                <button
                  type="button"
                  onClick={() => onQuesitoDeleteClick(qIndex)}
                  className="text-xs font-semibold text-red-600 hover:text-red-700 hover:underline px-2 py-1 rounded"
                >
                  Elimina
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600">
                Traccia *
              </label>
              <textarea
                disabled={isRilasciata}
                className={`mt-1 block w-full rounded p-2 text-sm bg-white disabled:bg-gray-100 focus:outline-none ${
                  fieldErrors[`quesito-${q.id}-traccia`]
                    ? 'border border-red-500 bg-red-50/30 focus:border-red-500 focus:ring-2 focus:ring-red-500/25 transition-colors'
                    : 'border border-gray-300 focus:border-[#C24E00] focus:ring-2 focus:ring-[#C24E00]/25 transition-colors'
                }`}
                rows={2}
                value={q.traccia}
                onChange={(e) => {
                  onUpdateQuesito(qIndex, 'traccia', e.target.value);
                  clearFieldError(`quesito-${q.id}-traccia`);
                }}
                placeholder="Testo del quesito..."
              />
              {fieldErrors[`quesito-${q.id}-traccia`] && (
                <p className="text-xs text-red-600 mt-1">
                  {fieldErrors[`quesito-${q.id}-traccia`]}
                </p>
              )}
            </div>

            {q.tipo === 'MULTIPLA' && (
              <div className="space-y-2 mt-2">
                <label className="block text-xs font-medium text-gray-600">
                  Opzioni di Risposta (almeno 2) *
                </label>
                <div className="space-y-2">
                  {q.opzioni?.map((opt, opIndex) => {
                    const letter = String.fromCharCode(65 + opIndex);
                    return (
                      <div
                        key={opIndex}
                        className="flex items-center space-x-2"
                      >
                        <span className="text-xs font-bold text-gray-700 w-6">
                          {letter}.
                        </span>
                        <input
                          type="radio"
                          name={`corretta-${q.id}`}
                          disabled={isRilasciata}
                          checked={q.indiceRispostaCorretta === opIndex}
                          onChange={() =>
                            onUpdateQuesito(
                              qIndex,
                              'indiceRispostaCorretta',
                              opIndex,
                            )
                          }
                          title="Imposta come corretta"
                        />
                        <input
                          type="text"
                          disabled={isRilasciata}
                          className="flex-1 border border-gray-300 rounded p-1 text-sm bg-white disabled:bg-gray-100 focus:outline-none focus:border-[#C24E00] focus:ring-2 focus:ring-[#C24E00]/25 transition-colors"
                          value={opt}
                          onChange={(e) => {
                            const newOpzioni = [...(q.opzioni ?? [])];
                            newOpzioni[opIndex] = e.target.value;
                            onUpdateQuesito(qIndex, 'opzioni', newOpzioni);
                            clearFieldError(`quesito-${q.id}-opzioni`);
                          }}
                          placeholder={`Opzione ${letter}`}
                        />
                        {!isRilasciata && (
                          <button
                            type="button"
                            onClick={() =>
                              onOpzioneDeleteClick(qIndex, opIndex)
                            }
                            aria-label="Rimuovi opzione"
                            title="Rimuovi opzione"
                            className="text-red-600 hover:text-red-800 p-1 flex items-center justify-center transition"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-4 w-4"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth={2}
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                              />
                            </svg>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
                {fieldErrors[`quesito-${q.id}-opzioni`] && (
                  <p className="text-xs text-red-600 mt-1">
                    {fieldErrors[`quesito-${q.id}-opzioni`]}
                  </p>
                )}
                {!isRilasciata && (
                  <button
                    type="button"
                    onClick={() => {
                      const newOpzioni = [...(q.opzioni ?? []), ''];
                      onUpdateQuesito(qIndex, 'opzioni', newOpzioni);
                    }}
                    className="text-xs text-[#C24E00] hover:text-[#A03F00] font-bold mt-1 inline-block"
                  >
                    + Aggiungi un&apos;opzione di risposta
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
