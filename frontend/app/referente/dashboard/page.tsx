'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AppShell from '../../../components/layout/AppShell';

interface AulaItem {
  id: string;
  classe: number;
  sezione: string;
  istituto?: { nome: string };
  docenti?: Array<{
    docente: { id: string; nome: string; cognome: string; email: string };
  }>;
  studenti?: Array<{
    studente: { id: string; nome: string; cognome: string; email: string };
  }>;
  attivita?: Array<unknown>;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export default function ReferenteDashboardPage() {
  const router = useRouter();
  const [auleList, setAuleList] = useState<AulaItem[]>([]);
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

        if (ruolo !== 'REFERENTE_ISTITUTO') {
          if (ruolo === 'DOCENTE') router.replace('/docente/dashboard');
          else if (ruolo === 'STUDENTE') router.replace('/studente/dashboard');
          else if (ruolo === 'GESTORE_FILO')
            router.replace('/gestore/dashboard');
          else router.replace('/login');
          return;
        }

        const referenteId: string | null = sessData?.utente?.id || null;
        const istitutoId: string | null = sessData?.utente?.istitutoId || null;

        let url = `${API_BASE_URL}/api/referente/aule`;
        const params = new URLSearchParams();
        if (istitutoId) params.append('istitutoId', istitutoId);
        else if (referenteId) params.append('referenteId', referenteId);
        if (params.toString()) url += `?${params.toString()}`;

        const res = await fetch(url, { headers, credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) setAuleList(data);
        }
      } catch {
        setError(
          'Errore di connessione nel caricamento delle aule dell’istituto.',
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
      href: '/referente/dashboard',
      icon: 'home' as const,
      active: true,
    },
    {
      label: 'Istituto',
      href: '/referente/dashboard',
      icon: 'classe' as const,
    },
  ];

  return (
    <AppShell navItems={navItems}>
      <div className="space-y-6 max-w-6xl mx-auto">
        <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-orange-700">
              FILO · Area Referente Istituto
            </span>
            <h1 className="text-2xl font-bold text-stone-900 mt-1">
              Dashboard Referente Istituto
            </h1>
            <p className="text-sm text-stone-600 mt-0.5">
              Monitora le aule virtuali, i docenti e gli studenti associati al
              tuo istituto.
            </p>
          </div>
          <button
            type="button"
            onClick={() => router.push('/referente/aule/nuova')}
            className="px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold shadow-xs transition cursor-pointer shrink-0"
          >
            + Nuova Classe
          </button>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-stone-200 bg-stone-50/50 flex justify-between items-center">
            <h2 className="text-base font-bold text-stone-900">
              Aule Virtuali dell’Istituto ({auleList.length})
            </h2>
          </div>

          {auleList.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <p className="text-sm font-medium text-stone-600">
                Nessuna aula virtuale trovata per questo istituto.
              </p>
              <button
                type="button"
                onClick={() => router.push('/referente/aule/nuova')}
                className="px-4 py-2 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-700 text-xs font-semibold transition cursor-pointer"
              >
                + Crea la prima classe
              </button>
            </div>
          ) : (
            <div className="divide-y divide-stone-100">
              {auleList.map((aula) => (
                <div
                  key={aula.id}
                  className="p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:bg-stone-50/50 transition"
                >
                  <div className="space-y-1.5 max-w-2xl">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-orange-700 bg-orange-50 px-2.5 py-0.5 rounded-md">
                        {aula.classe}°{aula.sezione}
                      </span>
                      <span className="text-xs text-stone-500">
                        {aula.istituto?.nome || 'Istituto'}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-stone-900">
                      Aula {aula.classe}°{aula.sezione}
                    </h3>
                    <div className="flex items-center gap-4 text-xs text-stone-600 pt-1">
                      <span>
                        Docenti associati: <b>{aula.docenti?.length ?? 0}</b>
                      </span>
                      <span>
                        Studenti iscritti: <b>{aula.studenti?.length ?? 0}</b>
                      </span>
                      <span>
                        Attività: <b>{aula.attivita?.length ?? 0}</b>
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
