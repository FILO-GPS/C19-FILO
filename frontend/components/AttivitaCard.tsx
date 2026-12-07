'use client';

import React from 'react';
import type { RiepilogoAttivitaStudenteDTO } from '../lib/api/svolgimento';

interface AttivitaCardProps {
  attivita: RiepilogoAttivitaStudenteDTO;
  onApriPin: (attivita: RiepilogoAttivitaStudenteDTO) => void;
  onRiprendi: (elaboratoId: string) => void;
}

export function AttivitaCard({
  attivita,
  onApriPin,
  onRiprendi,
}: AttivitaCardProps): React.JSX.Element {
  const {
    titolo,
    descrizione,
    tempoLimiteMinuti,
    statoElaborato,
    elaboratoId,
    statoAttivita,
  } = attivita;

  // Determina il badge e lo stato visivo in base a statoElaborato o statoAttivita
  const renderBadge = (): React.JSX.Element => {
    if (
      statoElaborato === 'CONSEGNATO' ||
      statoAttivita === 'CONSEGNATA' ||
      statoAttivita === 'CHIUSA'
    ) {
      return (
        <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
          Consegnato
        </span>
      );
    }
    if (statoElaborato === 'ABBANDONATO' || statoAttivita === 'ABBANDONATA') {
      return (
        <span className="inline-flex items-center rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-600 border border-stone-200">
          Abbandonato
        </span>
      );
    }
    if (statoElaborato === 'IN_COMPILAZIONE') {
      return (
        <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 border border-amber-200">
          In compilazione
        </span>
      );
    }
    if (statoElaborato === 'VALUTATO') {
      return (
        <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 border border-blue-200">
          Valutato
        </span>
      );
    }
    return (
      <span className="inline-flex items-center rounded-full bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-700 border border-orange-200">
        Da iniziare
      </span>
    );
  };

  const renderAzioneButton = (): React.JSX.Element | null => {
    if (
      statoElaborato === 'CONSEGNATO' ||
      statoAttivita === 'CONSEGNATA' ||
      statoAttivita === 'CHIUSA'
    ) {
      return (
        <span className="text-xs font-medium text-stone-500 italic">
          Attività completata
        </span>
      );
    }

    if (statoElaborato === 'ABBANDONATO' || statoAttivita === 'ABBANDONATA') {
      return (
        <span className="text-xs font-medium text-stone-500 italic">
          Attività abbandonata
        </span>
      );
    }

    if (statoElaborato === 'IN_COMPILAZIONE' && elaboratoId) {
      return (
        <button
          type="button"
          onClick={() => onRiprendi(elaboratoId)}
          className="rounded-lg bg-orange-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-800 shadow-sm"
        >
          Riprendi
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={() => onApriPin(attivita)}
        className="rounded-lg bg-orange-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-800 shadow-sm"
      >
        Inizia con PIN
      </button>
    );
  };

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-6 shadow-xs transition hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-bold text-stone-900 leading-snug">
            {titolo}
          </h3>
          {renderBadge()}
        </div>

        {descrizione && (
          <p className="mt-2 text-sm text-stone-600 line-clamp-2">
            {descrizione}
          </p>
        )}

        <div className="mt-4 flex items-center gap-4 text-xs font-medium text-stone-500">
          <div className="flex items-center gap-1.5">
            <svg
              className="h-4 w-4 text-stone-400"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <circle cx="12" cy="12" r="10" />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 6v6l4 2"
              />
            </svg>
            <span>{tempoLimiteMinuti} minuti</span>
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-stone-100 pt-4">
        <span className="text-xs text-stone-400">
          {statoElaborato === 'IN_COMPILAZIONE'
            ? 'Sessione attiva'
            : 'Disponibile in aula'}
        </span>
        {renderAzioneButton()}
      </div>
    </div>
  );
}

export default AttivitaCard;
