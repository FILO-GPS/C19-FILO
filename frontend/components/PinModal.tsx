'use client';

import React, { useState } from 'react';
import { PrimoAccessoAlert } from './PrimoAccessoAlert';
import {
  accediAttivita,
  type SvolgimentoSessioneDTO,
  type RiepilogoAttivitaStudenteDTO,
} from '../lib/api/svolgimento';
import { syncElaboratoSession } from '../lib/extension/session-bridge';

interface PinModalProps {
  isOpen: boolean;
  attivita: RiepilogoAttivitaStudenteDTO | null;
  onClose: () => void;
  onSuccesso: (elaboratoId: string) => void;
}

const PIN_REGEX = /^\d{6}$/;

export function PinModal({
  isOpen,
  attivita,
  onClose,
  onSuccesso,
}: PinModalProps): React.JSX.Element | null {
  const [pin, setPin] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  if (!isOpen || !attivita) {
    return null;
  }

  const attivitaId = attivita.attivitaId;
  const attivitaTitolo = attivita.titolo;

  const handleAnnulla = (): void => {
    setPin('');
    setErrorMsg(null);
    setLoading(false);
    onClose();
  };

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    e.preventDefault();
    setErrorMsg(null);

    const pinPulito = pin.trim();
    if (!pinPulito) {
      setErrorMsg('Inserisci il PIN di attivazione.');
      return;
    }

    if (!PIN_REGEX.test(pinPulito)) {
      setPin('');
      setErrorMsg('PIN errato o non valido. Inserire 6 cifre numeriche.');
      return;
    }

    setLoading(true);
    try {
      const sessione: SvolgimentoSessioneDTO = await accediAttivita(
        attivitaId,
        pinPulito,
      );

      if (sessione && sessione.elaboratoId) {
        // Attiva il bridge sessione con elaboratoId (IN_COMPILAZIONE)
        syncElaboratoSession({
          elaboratoId: sessione.elaboratoId,
          stato: sessione.stato || 'IN_COMPILAZIONE',
        });
        onSuccesso(sessione.elaboratoId);
      } else {
        setPin('');
        setErrorMsg('Errore di accesso all’attività. Riprovare.');
      }
    } catch (err: unknown) {
      setPin('');
      const message =
        err instanceof Error
          ? err.message
          : 'PIN non valido o errore di connessione.';
      setErrorMsg(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-xl sm:p-8">
        <div className="mb-5 flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-orange-700">
              Sblocco attività
            </p>
            <h2 className="mt-1 text-xl font-bold text-stone-900">
              Inserisci PIN di accesso
            </h2>
            {attivitaTitolo && (
              <p className="mt-0.5 text-sm font-medium text-stone-700">
                {attivitaTitolo}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={handleAnnulla}
            disabled={loading}
            className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700 disabled:opacity-50"
            aria-label="Chiudi"
          >
            ✕
          </button>
        </div>

        <p className="mb-4 text-sm text-stone-600">
          Inserisci il codice PIN a 6 cifre fornito dal docente per avviare o
          riprendere l’attività.
        </p>

        <PrimoAccessoAlert message={errorMsg} type="error" />

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="pin-modal-input"
              className="block text-sm font-medium text-stone-800"
            >
              PIN a 6 cifre
            </label>
            <input
              id="pin-modal-input"
              name="pin"
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="123456"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              disabled={loading}
              autoFocus
              className="mt-1 w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-center font-mono text-lg tracking-widest text-stone-900 focus:border-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-600/20 disabled:bg-stone-100"
            />
          </div>

          <div className="flex flex-col gap-2.5 pt-2 sm:flex-row-reverse">
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-orange-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-800 disabled:opacity-60 sm:w-auto sm:flex-1"
            >
              {loading ? 'Verifica in corso...' : 'Conferma / Accedi'}
            </button>
            <button
              type="button"
              onClick={handleAnnulla}
              disabled={loading}
              className="w-full rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-stone-50 disabled:opacity-60 sm:w-auto sm:flex-1"
            >
              Annulla
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default PinModal;
