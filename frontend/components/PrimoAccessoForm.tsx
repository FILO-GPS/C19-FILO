'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PrimoAccessoAlert } from './PrimoAccessoAlert';

type StepPrimoAccesso = 1 | 2 | 3;

interface AlertState {
  type: 'error' | 'success' | 'info';
  message: string;
}

interface ApiResponse {
  success?: boolean;
  message?: string;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

const EMAIL_ISTITUZIONALE_REGEX =
  /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const PIN_REGEX = /^\d{6}$/;

function validaPasswordPolicy(password: string): string | null {
  if (password.length < 8 || password.length > 64) {
    return 'Lunghezza password non valida';
  }
  if (/\s/.test(password)) {
    return 'La password non deve contenere spazi';
  }
  if (
    !/[A-Z]/.test(password) ||
    !/[a-z]/.test(password) ||
    !/[0-9]/.test(password) ||
    !/[^A-Za-z0-9]/.test(password)
  ) {
    return 'La password non rispetta i requisiti di complessità';
  }
  return null;
}

export function PrimoAccessoForm(): React.JSX.Element {
  const router = useRouter();

  const [step, setStep] = useState<StepPrimoAccesso>(1);
  const [email, setEmail] = useState<string>('');
  const [pin, setPin] = useState<string>('');
  const [nuovaPassword, setNuovaPassword] = useState<string>('');
  const [confermaPassword, setConfermaPassword] = useState<string>('');

  const [fieldError, setFieldError] = useState<string | null>(null);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [alert, setAlert] = useState<AlertState | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [attivazioneCompletata, setAttivazioneCompletata] =
    useState<boolean>(false);

  const resetMessaggi = (): void => {
    setFieldError(null);
    setConfirmError(null);
    setAlert(null);
  };

  const handleAnnulla = (): void => {
    setEmail('');
    setPin('');
    setNuovaPassword('');
    setConfermaPassword('');
    resetMessaggi();
    router.push('/');
  };

  const handleRichiediPin = async (
    e: React.FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    e.preventDefault();
    resetMessaggi();

    const emailPulita = email.trim();
    if (!emailPulita) {
      setFieldError('Compila questo campo');
      return;
    }

    if (
      /\s/.test(emailPulita) ||
      !EMAIL_ISTITUZIONALE_REGEX.test(emailPulita)
    ) {
      setAlert({
        type: 'error',
        message: 'E-mail non riconosciuta o account già attivo',
      });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/auth/primo-accesso/richiedi-pin`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: emailPulita }),
        },
      );

      const data = (await response.json()) as ApiResponse;

      if (!response.ok || !data.success) {
        const msg =
          data.message ?? 'E-mail non riconosciuta o account già attivo';
        if (msg === 'Compila questo campo') {
          setFieldError(msg);
        } else {
          setAlert({ type: 'error', message: msg });
        }
        return;
      }

      setEmail(emailPulita);
      setStep(2);
    } catch {
      setAlert({
        type: 'error',
        message: 'Errore di connessione al server. Riprova.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleReinviaPin = async (): Promise<void> => {
    resetMessaggi();
    setPin('');
    setLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/auth/primo-accesso/richiedi-pin`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        },
      );

      const data = (await response.json()) as ApiResponse;

      if (!response.ok || !data.success) {
        setAlert({
          type: 'error',
          message:
            data.message ?? 'Impossibile inviare un nuovo PIN al momento.',
        });
        return;
      }

      setAlert({
        type: 'success',
        message: 'Nuovo PIN temporaneo inviato al tuo indirizzo e-mail.',
      });
    } catch {
      setAlert({
        type: 'error',
        message: 'Errore di connessione al server. Riprova.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerificaPin = async (
    e: React.FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    e.preventDefault();
    resetMessaggi();

    const pinPulito = pin.trim();
    if (!pinPulito) {
      setFieldError('Compila questo campo');
      return;
    }

    if (!PIN_REGEX.test(pinPulito)) {
      setPin('');
      setAlert({
        type: 'error',
        message: 'PIN errato o scaduto',
      });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/auth/primo-accesso/verifica-pin`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, pin: pinPulito }),
        },
      );

      const data = (await response.json()) as ApiResponse;

      if (!response.ok || !data.success) {
        setPin('');
        const msg = data.message ?? 'PIN errato o scaduto';
        if (msg === 'Compila questo campo') {
          setFieldError(msg);
        } else {
          setAlert({ type: 'error', message: msg });
        }
        return;
      }

      setPin(pinPulito);
      setStep(3);
    } catch {
      setAlert({
        type: 'error',
        message: 'Errore di connessione al server. Riprova.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleImpostaPassword = async (
    e: React.FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    e.preventDefault();
    resetMessaggi();

    let hasError = false;
    if (!nuovaPassword) {
      setFieldError('Compila questo campo');
      hasError = true;
    }
    if (!confermaPassword) {
      setConfirmError('Compila questo campo');
      hasError = true;
    }
    if (hasError) {
      return;
    }

    const policyError = validaPasswordPolicy(nuovaPassword);
    if (policyError) {
      setFieldError(policyError);
      return;
    }

    if (nuovaPassword !== confermaPassword) {
      setConfirmError('Le password non coincidono');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/auth/primo-accesso/imposta-password`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email,
            pin,
            nuovaPassword,
            confermaPassword,
          }),
        },
      );

      const data = (await response.json()) as ApiResponse;

      if (!response.ok || !data.success) {
        setAlert({
          type: 'error',
          message:
            data.message ??
            "Impossibile attivare l'account. Verifica i dati inseriti.",
        });
        return;
      }

      setAttivazioneCompletata(true);
      setAlert({
        type: 'success',
        message:
          'Account attivato con successo! Reindirizzamento alla schermata di login...',
      });

      setTimeout(() => {
        router.push('/');
      }, 1500);
    } catch {
      setAlert({
        type: 'error',
        message: 'Errore di connessione al server. Riprova.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-orange-700">
          Primo accesso · Passaggio {step} di 3
        </p>
        <h1 className="mt-1 text-2xl font-bold text-stone-900">
          {step === 1 && 'Attiva il tuo account'}
          {step === 2 && 'Verifica il tuo PIN'}
          {step === 3 && 'Scegli la tua password'}
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          {step === 1 &&
            'Inserisci la tua e-mail istituzionale per ricevere il PIN di attivazione.'}
          {step === 2 && `Inserisci il codice a 6 cifre inviato a ${email}.`}
          {step === 3 &&
            "Imposta una password personale per completare l'attivazione."}
        </p>
      </div>

      <PrimoAccessoAlert message={alert?.message ?? null} type={alert?.type} />

      {step === 1 && (
        <form onSubmit={handleRichiediPin} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-stone-800"
            >
              E-mail istituzionale
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="nomeutente@dominio"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              className="mt-1 w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-600/20 disabled:bg-stone-100"
            />
            {fieldError && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {fieldError}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2.5 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-orange-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-800 disabled:opacity-60"
            >
              {loading ? 'Invio in corso...' : 'Invia PIN'}
            </button>
            <button
              type="button"
              onClick={handleAnnulla}
              disabled={loading}
              className="w-full rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-stone-50 disabled:opacity-60"
            >
              Annulla
            </button>
          </div>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={handleVerificaPin} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="pin"
              className="block text-sm font-medium text-stone-800"
            >
              PIN a 6 cifre
            </label>
            <input
              id="pin"
              name="pin"
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="123456"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              disabled={loading}
              className="mt-1 w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-center font-mono text-lg tracking-widest text-stone-900 focus:border-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-600/20 disabled:bg-stone-100"
            />
            {fieldError && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {fieldError}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-stone-500">Non hai ricevuto il codice?</span>
            <button
              type="button"
              onClick={handleReinviaPin}
              disabled={loading}
              className="font-semibold text-orange-700 hover:underline disabled:opacity-60"
            >
              Invia di nuovo il PIN
            </button>
          </div>

          <div className="flex flex-col gap-2.5 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-orange-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-800 disabled:opacity-60"
            >
              {loading ? 'Verifica in corso...' : 'Conferma PIN'}
            </button>
            <button
              type="button"
              onClick={handleAnnulla}
              disabled={loading}
              className="w-full rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-stone-50 disabled:opacity-60"
            >
              Annulla
            </button>
          </div>
        </form>
      )}

      {step === 3 && (
        <form onSubmit={handleImpostaPassword} noValidate className="space-y-4">
          <div className="rounded-lg bg-stone-50 p-3 text-xs text-stone-600">
            La password deve avere tra <strong>8 e 64 caratteri</strong>,{' '}
            <strong>nessuno spazio</strong>, almeno una{' '}
            <strong>maiuscola</strong>, una <strong>minuscola</strong>, un{' '}
            <strong>numero</strong> e un <strong>carattere speciale</strong>.
          </div>

          <div>
            <label
              htmlFor="nuovaPassword"
              className="block text-sm font-medium text-stone-800"
            >
              Nuova password
            </label>
            <input
              id="nuovaPassword"
              name="nuovaPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Inserisci la nuova password"
              value={nuovaPassword}
              onChange={(e) => setNuovaPassword(e.target.value)}
              disabled={loading || attivazioneCompletata}
              className="mt-1 w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-600/20 disabled:bg-stone-100"
            />
            {fieldError && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {fieldError}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="confermaPassword"
              className="block text-sm font-medium text-stone-800"
            >
              Conferma password
            </label>
            <input
              id="confermaPassword"
              name="confermaPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Ripeti la nuova password"
              value={confermaPassword}
              onChange={(e) => setConfermaPassword(e.target.value)}
              disabled={loading || attivazioneCompletata}
              className="mt-1 w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-600/20 disabled:bg-stone-100"
            />
            {confirmError && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {confirmError}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2.5 pt-2">
            <button
              type="submit"
              disabled={loading || attivazioneCompletata}
              className="w-full rounded-lg bg-orange-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-800 disabled:opacity-60"
            >
              {loading ? 'Attivazione in corso...' : 'Attiva Account'}
            </button>
            <button
              type="button"
              onClick={handleAnnulla}
              disabled={loading || attivazioneCompletata}
              className="w-full rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-stone-50 disabled:opacity-60"
            >
              Annulla
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export default PrimoAccessoForm;
