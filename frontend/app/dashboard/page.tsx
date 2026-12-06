'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export default function DashboardSmistamentoPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function checkSessionAndRedirect() {
      try {
        const token = localStorage.getItem('token');
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
        };
        if (token) headers['Authorization'] = `Bearer ${token}`;

        const res = await fetch(`${API_BASE_URL}/api/auth/sessione`, {
          method: 'GET',
          headers,
          credentials: 'include',
        });

        if (!res.ok) {
          router.push('/login');
          return;
        }

        const data = await res.json();
        if (!data.autenticato || !data.utente || !data.utente.ruolo) {
          router.push('/login');
          return;
        }

        const ruolo = data.utente.ruolo;
        switch (ruolo) {
          case 'GESTORE_FILO':
            router.push('/gestore/dashboard');
            break;
          case 'REFERENTE_ISTITUTO':
            router.push('/referente/dashboard');
            break;
          case 'STUDENTE':
            router.push('/studente/dashboard');
            break;
          case 'DOCENTE':
          default:
            router.push('/docente/dashboard');
            break;
        }
      } catch {
        setError('Errore di connessione al server.');
        setTimeout(() => router.push('/login'), 2000);
      } finally {
        setLoading(false);
      }
    }
    checkSessionAndRedirect();
  }, [router]);

  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#FDF8F2] text-stone-800">
      <div className="bg-white p-8 rounded-2xl border border-stone-200 shadow-sm text-center max-w-sm w-full space-y-3">
        <h1 className="text-xl font-bold text-stone-900">
          FILO · Verifico sessione
        </h1>
        {loading && (
          <p className="text-sm text-stone-600">
            Reindirizzamento alla dashboard in corso...
          </p>
        )}
        {error && <p className="text-sm text-red-600 font-medium">{error}</p>}
      </div>
    </div>
  );
}
