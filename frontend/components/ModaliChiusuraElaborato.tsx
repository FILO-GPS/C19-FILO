'use client';

import React from 'react';

export type TipoModaleChiusura =
  | 'CONFERMA_CONSEGNA'
  | 'CONFERMA_ABBANDONO'
  | 'ESITO_CONSEGNA_VOLONTARIA'
  | 'ESITO_TEMPO_SCADUTO'
  | 'ESITO_ABBANDONO'
  | null;

export interface ModaliChiusuraElaboratoProps {
  modaleAttiva: TipoModaleChiusura;
  quesitiCompilati: number;
  totaleQuesiti: number;
  isSubmitting: boolean;
  erroreAzione: string | null;
  onAnnulla: () => void;
  onConfermaConsegna: () => void;
  onConfermaAbbandono: () => void;
  onTornaAlleAttivita: () => void;
}

export function ModaliChiusuraElaborato({
  modaleAttiva,
  quesitiCompilati,
  totaleQuesiti,
  isSubmitting,
  erroreAzione,
  onAnnulla,
  onConfermaConsegna,
  onConfermaAbbandono,
  onTornaAlleAttivita,
}: ModaliChiusuraElaboratoProps): React.JSX.Element | null {
  if (!modaleAttiva) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-xl sm:p-8">
        {modaleAttiva === 'CONFERMA_CONSEGNA' && (
          <div>
            <h2 className="text-xl font-bold text-stone-900">
              Conferma invio elaborato
            </h2>
            <p className="mt-2 text-sm text-stone-600">
              Hai compilato {quesitiCompilati} quesiti su {totaleQuesiti}
            </p>
            {erroreAzione && (
              <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-900">
                {erroreAzione}
              </div>
            )}
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={onAnnulla}
                disabled={isSubmitting}
                className="flex-1 rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-50"
              >
                Annulla
              </button>
              <button
                type="button"
                onClick={onConfermaConsegna}
                disabled={isSubmitting}
                className="flex-1 rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-50"
              >
                {isSubmitting ? 'Invio...' : 'Conferma e Invia'}
              </button>
            </div>
          </div>
        )}

        {modaleAttiva === 'CONFERMA_ABBANDONO' && (
          <div>
            <h2 className="text-xl font-bold text-stone-900">
              Vuoi veramente abbandonare?
            </h2>
            <p className="mt-2 text-sm text-stone-600">
              L&apos;azione è permanente e chiuderà definitivamente il
              tentativo.
            </p>
            {erroreAzione && (
              <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-900">
                {erroreAzione}
              </div>
            )}
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={onAnnulla}
                disabled={isSubmitting}
                className="flex-1 rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-50"
              >
                Resta
              </button>
              <button
                type="button"
                onClick={onConfermaAbbandono}
                disabled={isSubmitting}
                className="flex-1 rounded-lg bg-red-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-50"
              >
                {isSubmitting ? 'Chiusura...' : 'Abbandona'}
              </button>
            </div>
          </div>
        )}

        {modaleAttiva === 'ESITO_TEMPO_SCADUTO' && (
          <div>
            <h2 className="text-xl font-bold text-stone-900">Tempo scaduto!</h2>
            <p className="mt-2 text-sm text-stone-600">
              Risposte completate inviate al Docente!
            </p>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={onTornaAlleAttivita}
                className="rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
              >
                Ho capito
              </button>
            </div>
          </div>
        )}

        {modaleAttiva === 'ESITO_CONSEGNA_VOLONTARIA' && (
          <div>
            <h2 className="text-xl font-bold text-stone-900">
              Elaborato consegnato con successo
            </h2>
            <p className="mt-2 text-sm text-stone-600">
              Risposte completate inviate al Docente!
            </p>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={onTornaAlleAttivita}
                className="rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
              >
                Torna alle attività
              </button>
            </div>
          </div>
        )}

        {modaleAttiva === 'ESITO_ABBANDONO' && (
          <div>
            <h2 className="text-xl font-bold text-stone-900">
              Attività abbandonata
            </h2>
            <p className="mt-2 text-sm text-stone-600">
              Il tentativo è stato chiuso definitivamente.
            </p>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={onTornaAlleAttivita}
                className="rounded-lg bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-stone-800"
              >
                Torna alle attività
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ModaliChiusuraElaborato;
