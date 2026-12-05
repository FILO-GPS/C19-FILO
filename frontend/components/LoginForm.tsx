'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PrimoAccessoAlert } from '../components/PrimoAccessoAlert';

interface AlertState {
  type: 'error' | 'success' | 'info';
  message: string;
}

interface LoginApiResponse {
  success?: boolean;
  message?: string;
  redirectUrl?: string;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

const EMAIL_ISTITUZIONALE_REGEX =
  /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export function LoginForm(): React.JSX.Element {
  const router = useRouter();

  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');

  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [alert, setAlert] = useState<AlertState | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const resetMessaggi = (): void => {
    setEmailError(null);
    setPasswordError(null);
    setAlert(null);
  };

  const handleAnnulla = (): void => {
    setEmail('');
    setPassword('');
    resetMessaggi();
    router.push('/');
  };

  const handleLogin = async (
    e: React.FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    e.preventDefault();
    resetMessaggi();

    const emailPulita = email.trim();
    let hasError = false;

    if (!emailPulita) {
      setEmailError('Compila questo campo');
      hasError = true;
    } else if (
      /\s/.test(emailPulita) ||
      !EMAIL_ISTITUZIONALE_REGEX.test(emailPulita)
    ) {
      setEmailError('Formato e-mail non valido');
      hasError = true;
    }

    if (!password) {
      setPasswordError('Compila questo campo');
      hasError = true;
    } else if (password.length < 8) {
      setPasswordError('La password deve contenere almeno 8 caratteri');
      hasError = true;
    } else if (password.length > 64) {
      setPasswordError('La password non può superare i 64 caratteri');
      hasError = true;
    }

    if (hasError) {
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: emailPulita, password }),
      });

      const data = (await response.json()) as LoginApiResponse;

      if (!response.ok || !data.success) {
        const msg = data.message ?? 'Credenziali non valide';
        setAlert({ type: 'error', message: msg });
        return;
      }

      setAlert({
        type: 'success',
        message: 'Autenticazione riuscita. Reindirizzamento...',
      });

      setTimeout(() => {
        router.push(data.redirectUrl ?? '/dashboard');
      }, 1000);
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
          FILO · Accesso Area Riservata
        </p>
        <h1 className="mt-1 text-2xl font-bold text-stone-900">
          Effettua Login
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Inserisci le tue credenziali istituzionali per accedere alla
          piattaforma.
        </p>
      </div>

      <PrimoAccessoAlert message={alert?.message ?? null} type={alert?.type} />

      <form onSubmit={handleLogin} noValidate className="space-y-4 mt-4">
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
            placeholder="nome.cognome@dominio"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
            className="mt-1 w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-600/20 disabled:bg-stone-100"
          />
          {emailError && (
            <p className="mt-1.5 text-xs font-medium text-red-600">
              {emailError}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-sm font-medium text-stone-800"
          >
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="La tua password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
            className="mt-1 w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-600/20 disabled:bg-stone-100"
          />
          {passwordError && (
            <p className="mt-1.5 text-xs font-medium text-red-600">
              {passwordError}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2.5 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-orange-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-800 disabled:opacity-60"
          >
            {loading ? 'Accesso in corso...' : 'Accedi'}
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
    </div>
  );
}

export default LoginForm;
