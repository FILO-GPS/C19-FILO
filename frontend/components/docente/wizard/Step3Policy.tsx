'use client';

import React from 'react';
import type { PolicyItem } from './types';

interface Step3PolicyProps {
  catalogoPolicy: PolicyItem[];
  selectedCodici: string[];
  loadingPolicy: boolean;
  policyError: string | null;
  isRilasciata: boolean;
  onTogglePolicy: (codice: string, checked: boolean) => void;
}

export function Step3Policy({
  catalogoPolicy,
  selectedCodici,
  loadingPolicy,
  policyError,
  isRilasciata,
  onTogglePolicy,
}: Step3PolicyProps) {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-gray-800">
        Step 3: Selezione Policy Educative dal Catalogo
      </h2>
      <p className="text-sm text-gray-600">
        Seleziona una o più policy educative da applicare all&apos;esercitazione
        per guidare l&apos;interazione maieutica con l&apos;AI.
      </p>

      {isRilasciata && (
        <p className="text-sm text-red-600 bg-red-50 p-2 rounded">
          Attività rilasciata: le policy educative sono immutabili.
        </p>
      )}

      {loadingPolicy ? (
        <div className="p-6 text-center text-sm text-gray-500">
          Caricamento policy educative in corso...
        </div>
      ) : policyError ? (
        <div className="p-4 bg-red-50 text-red-700 rounded-xl text-sm font-medium">
          {policyError}
        </div>
      ) : catalogoPolicy.length === 0 ? (
        <div className="p-6 text-center text-sm text-gray-500 italic bg-gray-50 rounded-xl border border-gray-200">
          Nessuna policy disponibile nel catalogo.
        </div>
      ) : (
        <div className="space-y-3">
          {catalogoPolicy.map((p) => {
            const checked = selectedCodici.includes(p.codice);
            return (
              <label
                key={p.id}
                className={`flex items-start p-4 border rounded-lg transition ${
                  isRilasciata
                    ? 'cursor-not-allowed opacity-70 bg-gray-50 border-gray-200'
                    : checked
                      ? 'cursor-pointer border-indigo-600 bg-indigo-50'
                      : 'cursor-pointer border-gray-200 bg-white hover:bg-gray-50'
                }`}
              >
                <input
                  type="checkbox"
                  className="sr-only"
                  disabled={isRilasciata}
                  checked={checked}
                  onChange={(e) => {
                    if (isRilasciata) return;
                    onTogglePolicy(p.codice, e.target.checked);
                  }}
                />
                <span
                  aria-hidden="true"
                  className={`mt-0.5 h-5 w-5 shrink-0 rounded-md border flex items-center justify-center transition-colors ${
                    checked
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'bg-white border-gray-300'
                  }`}
                >
                  {checked && (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-3.5 w-3.5"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </span>
                <div className="ml-3">
                  <span className="block text-sm font-medium text-gray-900">
                    {p.codice} - {p.nome}
                  </span>
                  <span className="block text-xs text-gray-500 mt-1">
                    {p.descrizione}
                  </span>
                </div>
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}
