'use client';

import React, { useState, useEffect } from 'react';
import AppShell from '../../../components/layout/AppShell';

interface AttivitaItem {
  id: string;
  titolo: string;
  descrizione?: string;
  obiettiviDidattici: string;
  tempoLimite: number;
  pubblicata: boolean;
  stato: string;
  aula: { id: string; classe: number; sezione: string };
  docente?: { nome: string; cognome: string };
  pinAttivita?: { codice: string };
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export default function StudenteDashboardPage() {
  const [attivitaList, setAttivitaList] = useState<AttivitaItem[]>([]);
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
        });
        let studenteId: string | null = null;
        if (sessRes.ok) {
          const sessData = await sessRes.json();
          studenteId = sessData?.utente?.id || null;
        }

        const url = studenteId
          ? `${API_BASE_URL}/api/studente/attivita?studenteId=${studenteId}`
          : `${API_BASE_URL}/api/studente/attivita`;
        const res = await fetch(url, { headers, credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) {
            // Mostra solo attività rilasciate/pubblicate agli studenti
            setAttivitaList(
              data.filter(
                (a: AttivitaItem) => a.pubblicata || a.stato === 'RILASCIATA',
              ),
            );
          }
        }
      } catch {
        setError('Errore di connessione nel caricamento delle attività.');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const navItems = [
    {
      label: 'Home',
      href: '/studente/dashboard',
      icon: 'home' as const,
      active: true,
    },
    { label: 'Studio', href: '/studente/dashboard', icon: 'classe' as const },
  ];

  return (
    <AppShell navItems={navItems}>
      <div className="space-y-6 max-w-6xl mx-auto">
        <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs">
          <span className="text-xs font-semibold uppercase tracking-wider text-orange-700">
            FILO · Area Studente
          </span>
          <h1 className="text-2xl font-bold text-stone-900 mt-1">
            Dashboard Studente
          </h1>
          <p className="text-sm text-stone-600 mt-0.5">
            Visualizza le attività didattiche rilasciate nella tua aula e
            inserisci il PIN per avviare lo svolgimento.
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
              Attività Disponibili ({attivitaList.length})
            </h2>
          </div>

          {loading ? (
            <div className="p-8 text-center text-sm text-stone-500">
              Caricamento attività in corso...
            </div>
          ) : attivitaList.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-sm font-medium text-stone-600">
                Nessuna attività rilasciata al momento.
              </p>
              <p className="text-xs text-stone-400 mt-1">
                Le attività pubblicate dai docenti appariranno qui.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-stone-100">
              {attivitaList.map((attivita) => (
                <div
                  key={attivita.id}
                  className="p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:bg-stone-50/50 transition"
                >
                  <div className="space-y-1.5 max-w-2xl">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-orange-700 bg-orange-50 px-2.5 py-0.5 rounded-md">
                        {attivita.aula
                          ? `${attivita.aula.classe}°${attivita.aula.sezione}`
                          : 'Aula'}
                      </span>
                      <span className="text-xs text-stone-500">
                        Docente:{' '}
                        {attivita.docente
                          ? `${attivita.docente.nome} ${attivita.docente.cognome}`
                          : 'N/D'}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-stone-900">
                      {attivita.titolo}
                    </h3>
                    <p className="text-xs text-stone-600 line-clamp-2">
                      {attivita.descrizione || attivita.obiettiviDidattici}
                    </p>
                    <p className="text-xs text-stone-400">
                      Tempo limite: {attivita.tempoLimite} minuti
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 self-end md:self-center">
                    <span className="text-xs font-semibold text-green-700 bg-green-50 px-3 py-2 rounded-lg border border-green-200">
                      Rilasciata
                    </span>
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
