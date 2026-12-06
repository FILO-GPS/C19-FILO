'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

interface AttivitaItem {
  id: string;
  titolo: string;
  descrizione?: string;
  obiettiviDidattici: string;
  tempoLimite: number;
  pubblicata: boolean;
  stato: string;
  aula: { id: string; classe: number; sezione: string };
  pinAttivita?: { codice: string };
}

interface AulaItem {
  id: string;
  classe: number;
  sezione: string;
  istituto?: { nome: string };
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export default function DocenteDashboardPage() {
  const [attivitaList, setAttivitaList] = useState<AttivitaItem[]>([]);
  const [auleList, setAuleList] = useState<AulaItem[]>([]);
  const [selectedAulaId, setSelectedAulaId] = useState<string>('tutte');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [docenteId, setDocenteId] = useState<string | null>(null);
  const [releasingId, setReleasingId] = useState<string | null>(null);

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
        let currentDocenteId: string | null = null;
        if (sessRes.ok) {
          const sessData = await sessRes.json();
          currentDocenteId = sessData?.utente?.id || null;
          setDocenteId(currentDocenteId);
        }

        const auleUrl = currentDocenteId
          ? `${API_BASE_URL}/api/gde/aule?docenteId=${currentDocenteId}`
          : `${API_BASE_URL}/api/gde/aule`;
        const auleRes = await fetch(auleUrl, {
          headers,
          credentials: 'include',
        });
        if (auleRes.ok) {
          const auleData = await auleRes.json();
          if (Array.isArray(auleData)) setAuleList(auleData);
        }

        const attUrl = currentDocenteId
          ? `${API_BASE_URL}/api/gde/attivita?docenteId=${currentDocenteId}`
          : `${API_BASE_URL}/api/gde/attivita`;
        const attRes = await fetch(attUrl, { headers, credentials: 'include' });
        if (attRes.ok) {
          const attData = await attRes.json();
          if (Array.isArray(attData)) setAttivitaList(attData);
        }
      } catch {
        setError(
          'Errore di connessione nel caricamento dei dati della dashboard.',
        );
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleRilascia = async (attivitaId: string) => {
    if (!docenteId) {
      setError('Impossibile identificare il docente loggato.');
      return;
    }
    setReleasingId(attivitaId);
    setError(null);
    setSuccessMsg(null);
    try {
      const token = localStorage.getItem('token');
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(
        `${API_BASE_URL}/api/gde/attivita/${attivitaId}/rilascia`,
        {
          method: 'POST',
          headers,
          credentials: 'include',
          body: JSON.stringify({ docenteId }),
        },
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(
          data.error || 'Errore durante il rilascio dell’attività.',
        );
      }

      setAttivitaList((prev) =>
        prev.map((a) =>
          a.id === attivitaId
            ? {
                ...a,
                pubblicata: true,
                stato: 'RILASCIATA',
                pinAttivita: data.pinAttivita || a.pinAttivita,
              }
            : a,
        ),
      );
      setSuccessMsg(
        'Attività rilasciata con successo! PIN di sblocco generato.',
      );
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Errore imprevisto durante il rilascio.',
      );
    } finally {
      setReleasingId(null);
    }
  };

  const filteredAttivita =
    selectedAulaId === 'tutte'
      ? attivitaList
      : attivitaList.filter((a) => a.aula?.id === selectedAulaId);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-stone-200 shadow-xs">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-orange-700">
            FILO · Area Docente
          </span>
          <h1 className="text-2xl font-bold text-stone-900 mt-1">
            Dashboard Docente
          </h1>
          <p className="text-sm text-stone-600 mt-0.5">
            Gestisci le aule virtuali, crea e rilascia le attività didattiche.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href={`/docente/attivita/nuova${selectedAulaId !== 'tutte' ? `?aulaId=${selectedAulaId}` : ''}`}
            className="rounded-lg bg-orange-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-800 shadow-xs"
          >
            + Nuova Attività
          </Link>
        </div>
      </div>
      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {successMsg && (
        <div className="rounded-xl bg-green-50 border border-green-200 p-4 text-sm text-green-700">
          {successMsg}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 bg-white p-4 rounded-xl border border-stone-200">
        <span className="text-sm font-medium text-stone-700">
          Filtra per Aula:
        </span>
        <button
          onClick={() => setSelectedAulaId('tutte')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
            selectedAulaId === 'tutte'
              ? 'bg-orange-700 text-white'
              : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
          }`}
        >
          Tutte le Aule
        </button>
        {auleList.map((aula) => (
          <button
            key={aula.id}
            onClick={() => setSelectedAulaId(aula.id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              selectedAulaId === aula.id
                ? 'bg-orange-700 text-white'
                : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
            }`}
          >
            {aula.classe}°{aula.sezione}{' '}
            {aula.istituto?.nome ? `(${aula.istituto.nome})` : ''}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-stone-200 flex justify-between items-center bg-stone-50/50">
          <h2 className="text-base font-bold text-stone-900">
            Attività Didattiche ({filteredAttivita.length})
          </h2>
          <span className="text-xs text-stone-500">
            Panoramica Bozze e Rilasciate
          </span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-stone-500">
            Caricamento attività in corso...
          </div>
        ) : filteredAttivita.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm font-medium text-stone-600">
              Nessuna attività trovata per i filtri selezionati.
            </p>
            <p className="text-xs text-stone-400 mt-1">
              Crea una nuova attività per iniziare.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {filteredAttivita.map((attivita) => {
              const isRilasciata =
                attivita.pubblicata || attivita.stato === 'RILASCIATA';
              return (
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
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isRilasciata
                            ? 'bg-green-100 text-green-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {isRilasciata ? 'RILASCIATA' : 'BOZZA'}
                      </span>
                      {isRilasciata && attivita.pinAttivita?.codice && (
                        <span className="text-xs font-mono font-bold bg-stone-100 text-stone-800 px-2 py-0.5 rounded border border-stone-200">
                          PIN: {attivita.pinAttivita.codice}
                        </span>
                      )}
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
                    {!isRilasciata && (
                      <>
                        <Link
                          href={`/docente/attivita/${attivita.id}/edit`}
                          className="px-3 py-2 rounded-lg border border-stone-300 bg-white text-xs font-semibold text-stone-700 hover:bg-stone-50 transition"
                        >
                          Modifica
                        </Link>
                        <button
                          onClick={() => handleRilascia(attivita.id)}
                          disabled={releasingId === attivita.id}
                          className="px-4 py-2 rounded-lg bg-orange-700 text-xs font-semibold text-white hover:bg-orange-800 transition disabled:opacity-50"
                        >
                          {releasingId === attivita.id
                            ? 'Rilascio...'
                            : 'Rilascia'}
                        </button>
                      </>
                    )}
                    {isRilasciata && (
                      <span className="text-xs font-semibold text-green-700 bg-green-50 px-3 py-2 rounded-lg border border-green-200">
                        Attiva in aula
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
