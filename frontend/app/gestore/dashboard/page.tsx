'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AppShell from '../../../components/layout/AppShell';

interface IstitutoItem {
  id: string;
  nome: string;
  codiceScuola: string;
  indirizzo: string;
  email: string;
  utenti?: Array<{
    id: string;
    nome: string;
    cognome: string;
    email: string;
    ruolo: string;
    statoAttivazione: boolean;
  }>;
  aule?: Array<unknown>;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export default function GestoreDashboardPage() {
  const router = useRouter();
  const [istitutiList, setIstitutiList] = useState<IstitutoItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const token = localStorage.getItem('token');
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
        };
        if (token) headers['Authorization'] = `Bearer ${token}`;

        const sessRes = await fetch(`${API_BASE_URL}/api/auth/sessione`, {
          headers,
          credentials: 'include',
        }).catch(() => null);

        if (!sessRes || !sessRes.ok) {
          router.replace('/login');
          return;
        }

        const sessData = await sessRes.json();
        const ruolo = sessData?.utente?.ruolo;
        if (!ruolo) {
          router.replace('/login');
          return;
        }

        if (ruolo !== 'GESTORE_FILO') {
          if (ruolo === 'DOCENTE') router.replace('/docente/dashboard');
          else if (ruolo === 'STUDENTE') router.replace('/studente/dashboard');
          else if (ruolo === 'REFERENTE_ISTITUTO')
            router.replace('/referente/dashboard');
          else router.replace('/login');
          return;
        }

        const res = await fetch(`${API_BASE_URL}/api/gestore/istituti`, {
          headers,
          credentials: 'include',
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) setIstitutiList(data);
        }
      } catch {
        setError(
          'Errore di connessione nel caricamento degli istituti di sistema.',
        );
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [router]);

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#FDF8F2] text-stone-600 font-medium text-sm">
        Caricamento dashboard in corso...
      </div>
    );
  }

  const navItems = [
    {
      label: 'Home',
      href: '/gestore/dashboard',
      icon: 'home' as const,
      active: true,
    },
    { label: 'Sistema', href: '/gestore/dashboard', icon: 'classe' as const },
  ];

  return (
    <AppShell navItems={navItems}>
      <div className="space-y-6 max-w-6xl mx-auto">
        <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs">
          <span className="text-xs font-semibold uppercase tracking-wider text-orange-700">
            FILO · Area Gestore Sistema
          </span>
          <h1 className="text-2xl font-bold text-stone-900 mt-1">
            Dashboard Gestore FILO
          </h1>
          <p className="text-sm text-stone-600 mt-0.5">
            Panoramica globale degli istituti scolastici, degli utenti
            registrati e delle aule di sistema.
          </p>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-stone-200 bg-stone-50/50">
            <h2 className="text-base font-bold text-stone-900">
              Istituti Registrati ({istitutiList.length})
            </h2>
          </div>

          {loading ? (
            <div className="p-8 text-center text-sm text-stone-500">
              Caricamento istituti in corso...
            </div>
          ) : istitutiList.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-sm font-medium text-stone-600">
                Nessun istituto registrato nel sistema.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-stone-100">
              {istitutiList.map((istituto) => (
                <div
                  key={istituto.id}
                  className="p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:bg-stone-50/50 transition"
                >
                  <div className="space-y-1.5 max-w-2xl">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-orange-700 bg-orange-50 px-2.5 py-0.5 rounded-md">
                        Codice: {istituto.codiceScuola}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-stone-900">
                      {istituto.nome}
                    </h3>
                    <p className="text-xs text-stone-600">
                      {istituto.indirizzo} · {istituto.email}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-stone-500 pt-1">
                      <span>
                        Utenti: <b>{istituto.utenti?.length ?? 0}</b>
                      </span>
                      <span>
                        Aule: <b>{istituto.aule?.length ?? 0}</b>
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
