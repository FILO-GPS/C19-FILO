'use client';

import React from 'react';
import type { AttivitaFormData, AulaOption } from './types';

interface Step1InfoGeneraliProps {
  formData: AttivitaFormData;
  setFormData: React.Dispatch<React.SetStateAction<AttivitaFormData>>;
  auleDisponibili: AulaOption[];
  effectiveAulaVirtualeId: string;
  fieldErrors: Record<string, string>;
  clearFieldError: (key: string) => void;
  isRilasciata: boolean;
}

export function Step1InfoGenerali({
  formData,
  setFormData,
  auleDisponibili,
  effectiveAulaVirtualeId,
  fieldErrors,
  clearFieldError,
  isRilasciata,
}: Step1InfoGeneraliProps) {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-gray-800">
        Step 1: Informazioni Generali e Timer
      </h2>
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Titolo Attività *
        </label>
        <input
          type="text"
          disabled={isRilasciata}
          className={`mt-1 block w-full rounded-md p-2 shadow-[0_1px_2px_rgba(229,221,211,0.75)] focus:outline-none disabled:bg-gray-100 ${
            fieldErrors.titolo
              ? 'border border-red-500 bg-red-50/30 focus:border-red-500 focus:ring-2 focus:ring-red-500/25 transition-colors'
              : 'border border-gray-300 focus:border-[#C24E00] focus:ring-2 focus:ring-[#C24E00]/25 transition-colors'
          }`}
          value={formData.titolo}
          onChange={(e) => {
            setFormData({ ...formData, titolo: e.target.value });
            clearFieldError('titolo');
          }}
          placeholder="Es. Laboratorio di Analisi Critica"
        />
        {fieldErrors.titolo && (
          <p className="text-xs text-red-600 mt-1">{fieldErrors.titolo}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Descrizione
        </label>
        <textarea
          disabled={isRilasciata}
          className="mt-1 block w-full border border-gray-300 rounded-md p-2 shadow-[0_1px_2px_rgba(229,221,211,0.75)] focus:outline-none focus:border-[#C24E00] focus:ring-2 focus:ring-[#C24E00]/25 transition-colors disabled:bg-gray-100"
          rows={3}
          value={formData.descrizione}
          onChange={(e) =>
            setFormData({ ...formData, descrizione: e.target.value })
          }
          placeholder="Breve descrizione dell'attività..."
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Obiettivi Didattici *
        </label>
        <textarea
          disabled={isRilasciata}
          className={`mt-1 block w-full rounded-md p-2 shadow-[0_1px_2px_rgba(229,221,211,0.75)] focus:outline-none disabled:bg-gray-100 ${
            fieldErrors.obiettivi
              ? 'border border-red-500 bg-red-50/30 focus:border-red-500 focus:ring-2 focus:ring-red-500/25 transition-colors'
              : 'border border-gray-300 focus:border-[#C24E00] focus:ring-2 focus:ring-[#C24E00]/25 transition-colors'
          }`}
          rows={2}
          value={formData.obiettivi}
          onChange={(e) => {
            setFormData({ ...formData, obiettivi: e.target.value });
            clearFieldError('obiettivi');
          }}
          placeholder="Competenze e obiettivi attesi..."
        />
        {fieldErrors.obiettivi && (
          <p className="text-xs text-red-600 mt-1">{fieldErrors.obiettivi}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Aula Virtuale *
          </label>
          <div className="relative mt-1">
            <select
              disabled={isRilasciata}
              className={`block w-full h-[42px] rounded-lg p-2 pr-10 appearance-none bg-white shadow-[0_1px_2px_rgba(229,221,211,0.75)] focus:outline-none disabled:bg-gray-100 ${
                fieldErrors.aulaVirtualeId
                  ? 'border border-red-500 bg-red-50/30 focus:border-red-500 focus:ring-2 focus:ring-red-500/25 transition-colors'
                  : 'border border-gray-300 focus:border-[#C24E00] focus:ring-2 focus:ring-[#C24E00]/25 transition-colors'
              }`}
              value={effectiveAulaVirtualeId}
              onChange={(e) => {
                setFormData({
                  ...formData,
                  aulaVirtualeId: e.target.value,
                });
                clearFieldError('aulaVirtualeId');
              }}
            >
              {auleDisponibili.map((a) => (
                <option key={a.id} value={a.id}>
                  Classe {a.classe} {a.sezione}{' '}
                  {a.istituto?.nome ? `(${a.istituto.nome})` : ''}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-500">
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
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </span>
          </div>
          {fieldErrors.aulaVirtualeId && (
            <p className="text-xs text-red-600 mt-1">
              {fieldErrors.aulaVirtualeId}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Tempo timer
          </label>
          <div className="flex items-center space-x-3 mt-1">
            <div className="inline-flex items-center h-[42px] border border-gray-300 rounded-lg bg-white overflow-hidden shrink-0 shadow-[0_1px_2px_rgba(229,221,211,0.75)]">
              <button
                type="button"
                disabled={isRilasciata || formData.tempoLimite <= 1}
                onClick={() =>
                  setFormData({
                    ...formData,
                    tempoLimite: Math.max(1, formData.tempoLimite - 1),
                  })
                }
                className="w-10 h-full flex items-center justify-center text-red-600 border-r border-gray-300 hover:bg-red-50 transition disabled:opacity-50 text-sm font-bold"
              >
                −
              </button>
              <div className="relative inline-flex items-center">
                <input
                  type="number"
                  min={1}
                  disabled={isRilasciata}
                  value={
                    Number.isNaN(formData.tempoLimite)
                      ? ''
                      : formData.tempoLimite
                  }
                  onChange={(e) => {
                    const val = e.target.valueAsNumber;
                    setFormData({
                      ...formData,
                      tempoLimite: Number.isNaN(val) ? NaN : val,
                    });
                    clearFieldError('tempoLimite');
                  }}
                  className="w-20 h-[40px] text-center text-sm font-medium text-gray-800 bg-transparent focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
                <span className="whitespace-nowrap pr-3 text-sm font-medium text-gray-800 select-none pointer-events-none">
                  minuti
                </span>
              </div>
              <button
                type="button"
                disabled={isRilasciata}
                onClick={() =>
                  setFormData({
                    ...formData,
                    tempoLimite:
                      (Number.isNaN(formData.tempoLimite)
                        ? 0
                        : formData.tempoLimite) + 1,
                  })
                }
                className="w-10 h-full flex items-center justify-center text-emerald-600 border-l border-gray-300 hover:bg-emerald-50 transition disabled:opacity-50 text-sm font-bold"
              >
                +
              </button>
            </div>
            <span className="text-xs text-gray-500">
              Il timer parte quando lo studente avvia l&apos;attività.
            </span>
          </div>
          {fieldErrors.tempoLimite && (
            <p className="text-xs text-red-600 mt-1">
              {fieldErrors.tempoLimite}
            </p>
          )}
          {isRilasciata && (
            <span className="text-xs text-red-500 block mt-1">
              Immutabile per attività rilasciata.
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
