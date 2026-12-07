'use client';

import React from 'react';
import type { QuesitoStudenteDTO } from '../lib/api/svolgimento';

interface QuesitoCardProps {
  quesito: QuesitoStudenteDTO;
  indice: number;
  totale: number;
  valore: string | number | undefined;
  disabled?: boolean;
  onChange: (nuovoValore: string | number) => void;
}

export function QuesitoCard({
  quesito,
  indice,
  totale,
  valore,
  disabled = false,
  onChange,
}: QuesitoCardProps): React.JSX.Element {
  const { tipologia, traccia, opzioni } = quesito;

  const tipologiaLabel =
    tipologia === 'RISPOSTA_MULTIPLA' ? 'SCELTA SINGOLA' : 'RISPOSTA APERTA';

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs transition hover:shadow-md">
      <div className="flex items-center justify-between border-b border-stone-100 pb-3">
        <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
          QUESITO {indice + 1} DI {totale} · {tipologiaLabel}
        </span>
      </div>

      <div className="mt-4">
        <h3 className="text-base font-bold text-stone-900 leading-snug">
          {traccia}
        </h3>
      </div>

      <div className="mt-6">
        {tipologia === 'RISPOSTA_MULTIPLA' && opzioni ? (
          <div className="space-y-3">
            {opzioni.map((opzione, idx) => {
              const isSelected = valore === idx || valore === opzione;
              return (
                <label
                  key={idx}
                  className={`flex items-center gap-3 rounded-xl border p-4 transition cursor-pointer ${
                    isSelected
                      ? 'border-orange-300 bg-orange-50/80 text-stone-900 shadow-xs'
                      : 'border-stone-200 bg-white text-stone-800 hover:border-stone-300 hover:bg-stone-50/50'
                  } ${disabled ? 'opacity-70 cursor-not-allowed' : ''}`}
                >
                  <input
                    type="radio"
                    name={`quesito-${quesito.id}`}
                    checked={isSelected}
                    disabled={disabled}
                    onChange={() => {
                      if (!disabled) {
                        onChange(idx);
                      }
                    }}
                    className="h-4 w-4 cursor-pointer accent-orange-600 border-stone-300 text-orange-600 focus:ring-orange-600/20 disabled:cursor-not-allowed"
                  />
                  <span className="text-sm font-medium">{opzione}</span>
                </label>
              );
            })}
          </div>
        ) : (
          <div>
            <textarea
              value={typeof valore === 'string' ? valore : ''}
              disabled={disabled}
              onChange={(e) => {
                if (!disabled) {
                  onChange(e.target.value);
                }
              }}
              rows={6}
              placeholder="Scrivi qui la tua risposta..."
              className="w-full border-stone-300 rounded-xl p-4 text-stone-900 focus:ring-2 focus:ring-orange-600/20 focus:border-orange-600/40 outline-none transition disabled:opacity-70 disabled:bg-stone-50"
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default QuesitoCard;
