'use client';

import React from 'react';
import type { AttivitaFormData, AulaOption, PolicyItem } from './types';

interface Step4PreviewProps {
  formData: AttivitaFormData;
  aulaSelezionata?: AulaOption;
  catalogoPolicy: PolicyItem[];
}

export function Step4Preview({
  formData,
  aulaSelezionata,
  catalogoPolicy,
}: Step4PreviewProps) {
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-gray-800">Step 4: Anteprima</h2>
      <div className="bg-[#E8F0FA] border border-blue-200 p-6 rounded-2xl space-y-3 text-sm text-gray-800">
        <h3 className="text-lg font-bold text-gray-900">{formData.titolo}</h3>
        <p className="text-xs text-gray-600">
          Classe{' '}
          {aulaSelezionata
            ? `${aulaSelezionata.classe}°${aulaSelezionata.sezione}`
            : ''}{' '}
          · {formData.tempoLimite} minuti ·{' '}
          {formData.quesiti.length === 1
            ? '1 quesito'
            : `${formData.quesiti.length} quesiti`}
        </p>
        <div className="text-xs text-gray-700 mt-2">
          <span className="font-semibold">Obiettivi:</span> {formData.obiettivi}
        </div>
        {formData.descrizione && (
          <div className="text-xs text-gray-700">
            <span className="font-semibold">Descrizione:</span>{' '}
            {formData.descrizione}
          </div>
        )}
      </div>

      <div className="space-y-4">
        <h4 className="font-bold text-sm text-gray-900">
          Quesiti configurati:
        </h4>
        {formData.quesiti.map((q, idx) => (
          <div
            key={q.id}
            className="bg-white border border-gray-200 p-4 rounded-xl space-y-2"
          >
            <div className="text-xs font-semibold text-gray-500">
              Quesito {idx + 1} (
              {q.tipo === 'APERTA' ? 'Risposta Aperta' : 'Risposta Multipla'})
            </div>
            <div className="text-sm font-medium text-gray-900">
              {q.traccia || '(Traccia non specificata)'}
            </div>
            {q.tipo === 'MULTIPLA' && q.opzioni && (
              <div className="space-y-1 pl-2 pt-1">
                {q.opzioni.map((opt, optIdx) => {
                  const isCorrect = q.indiceRispostaCorretta === optIdx;
                  const letter = String.fromCharCode(65 + optIdx);
                  return (
                    <div
                      key={optIdx}
                      className={`text-xs flex items-center space-x-2 ${isCorrect ? 'font-bold text-green-700' : 'text-gray-600'}`}
                    >
                      <span>{letter}.</span>
                      <span>{opt || `Opzione ${optIdx + 1}`}</span>
                      {isCorrect && (
                        <span className="bg-green-100 text-green-800 text-[10px] px-1.5 py-0.5 rounded">
                          Corretta
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="bg-gray-50 border border-gray-200 p-4 rounded-xl space-y-2">
        <h4 className="font-bold text-sm text-gray-900">
          Policy educative applicate:
        </h4>
        {formData.policyCodici.length === 0 ? (
          <p className="text-xs text-gray-500 italic">
            Nessuna policy educativa selezionata.
          </p>
        ) : (
          <ul className="space-y-1">
            {formData.policyCodici.map((codice) => {
              const matchPolicy = catalogoPolicy.find(
                (p) => p.codice === codice,
              );
              return (
                <li key={codice} className="text-xs text-gray-700">
                  <span className="font-semibold">{codice}</span>
                  {matchPolicy ? ` - ${matchPolicy.nome}` : ''}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
