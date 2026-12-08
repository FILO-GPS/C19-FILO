'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import AppShell from '../../../components/layout/AppShell';
import {
  fetchListaAttivita,
  accediAttivita,
  type RiepilogoAttivitaStudenteDTO,
} from '../../../lib/api/svolgimento';
import { syncElaboratoSession } from '../../../lib/extension/session-bridge';

const RAW_API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
const API_BASE_URL = RAW_API_URL.replace(/\/api\/?$/, '');

function StudenteDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const aulaIdUrl = searchParams.get('aulaId');

  const [attivitaList, setAttivitaList] = useState<
    RiepilogoAttivitaStudenteDTO[]
  >([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [pinModalAttivita, setPinModalAttivita] =
    useState<RiepilogoAttivitaStudenteDTO | null>(null);
  const [pinInput, setPinInput] = useState<string>('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [submittingPin, setSubmittingPin] = useState<boolean>(false);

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

        if (ruolo !== 'STUDENTE') {
          if (ruolo === 'DOCENTE') router.replace('/docente/dashboard');
          else if (ruolo === 'REFERENTE_ISTITUTO')
            router.replace('/referente/dashboard');
          else if (ruolo === 'GESTORE_FILO')
            router.replace('/gestore/dashboard');
          else router.replace('/login');
          return;
        }

        const raw = (await fetchListaAttivita()) as unknown as
          | RiepilogoAttivitaStudenteDTO[]
          | { attivita?: RiepilogoAttivitaStudenteDTO[] };
        const list = Array.isArray(raw) ? raw : (raw?.attivita ?? []);
        setAttivitaList(list);
      } catch (err: unknown) {
        setError(
          err instanceof Error
            ? err.message
            : 'Errore di connessione nel caricamento delle attività.',
        );
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [router]);

  const handleOpenPinModal = (attivita: RiepilogoAttivitaStudenteDTO) => {
    if (attivita.elaboratoId) {
      if (attivita.statoElaborato === 'IN_COMPILAZIONE') {
        syncElaboratoSession({
          elaboratoId: attivita.elaboratoId,
          stato: 'IN_COMPILAZIONE',
        });
        router.push(`/studente/elaborati/${attivita.elaboratoId}`);
        return;
      }
      if (attivita.statoElaborato === 'VALUTATO') {
        router.push(
          `/gde/studente/elaborati/${attivita.elaboratoId}/valutazione`,
        );
        return;
      }
    }

    setPinModalAttivita(attivita);
    setPinInput('');
    setPinError(null);
  };

  const handleVerifyPin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinModalAttivita) return;
    const trimmed = pinInput.trim();
    if (!/^\d{6}$/.test(trimmed)) {
      setPinError('Inserisci un codice PIN numerico valido di 6 cifre.');
      return;
    }

    setSubmittingPin(true);
    setPinError(null);
    try {
      const sessione = await accediAttivita(
        pinModalAttivita.attivitaId,
        trimmed,
      );
      syncElaboratoSession({
        elaboratoId: sessione.elaboratoId,
        stato: sessione.stato,
      });
      setPinModalAttivita(null);
      setPinInput('');
      router.push(`/studente/elaborati/${sessione.elaboratoId}`);
    } catch (err: unknown) {
      setPinError(
        err instanceof Error ? err.message : 'Codice PIN non valido. Riprova.',
      );
    } finally {
      setSubmittingPin(false);
    }
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#FDF8F2] text-stone-600 font-medium text-sm">
        Caricamento dashboard in corso...
      </div>
    );
  }

  const uniqueAulaIds = Array.from(
    new Set(attivitaList.map((a) => a.aulaId).filter(Boolean)),
  );

  const navItems = [
    {
      label: 'Home',
      href: '/studente/dashboard',
      icon: 'home' as const,
      active: !aulaIdUrl,
    },
    ...uniqueAulaIds.map((id, idx) => ({
      label: uniqueAulaIds.length === 1 ? 'Aula' : `Aula ${idx + 1}`,
      href: `/studente/dashboard?aulaId=${id}`,
      icon: 'classe' as const,
      active: aulaIdUrl === id,
    })),
  ];

  const displayedAttivita = aulaIdUrl
    ? attivitaList.filter((a) => a.aulaId === aulaIdUrl)
    : attivitaList;

  const isCompletedOrClosed = (a: RiepilogoAttivitaStudenteDTO) => {
    const st = a.statoElaborato;
    return st === 'CONSEGNATO' || st === 'ABBANDONATO' || st === 'VALUTATO';
  };

  const attivitaDelGiorno = displayedAttivita.filter(
    (a) => !isCompletedOrClosed(a),
  );
  const attivitaPrecedenti = displayedAttivita.filter(isCompletedOrClosed);

  const renderActionControl = (attivita: RiepilogoAttivitaStudenteDTO) => {
    const { elaboratoId, statoElaborato } = attivita;

    if (!elaboratoId || !statoElaborato) {
      return (
        <button
          type="button"
          onClick={() => handleOpenPinModal(attivita)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C24E00] hover:underline"
        >
          <span>Inserisci PIN e avvia →</span>
        </button>
      );
    }

    if (statoElaborato === 'IN_COMPILAZIONE') {
      return (
        <button
          type="button"
          onClick={() => handleOpenPinModal(attivita)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 hover:underline"
        >
          <span>Riprendi svolgimento →</span>
        </button>
      );
    }

    if (statoElaborato === 'VALUTATO') {
      return (
        <Link
          href={`/gde/studente/elaborati/${elaboratoId}/valutazione`}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8] hover:underline"
        >
          <span>Visualizza valutazione →</span>
        </Link>
      );
    }

    return (
      <span className="inline-flex items-center gap-1.5 bg-[#E3F5EC] text-[#1E7E53] text-xs font-semibold px-3 py-1 rounded-lg">
        {statoElaborato === 'ABBANDONATO'
          ? 'Abbandonata'
          : 'Consegnata · In attesa di valutazione'}
      </span>
    );
  };

  return (
    <AppShell navItems={navItems}>
      {/* Modale Inserisci PIN */}
      {pinModalAttivita && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl border border-stone-200 p-6 max-w-md w-full shadow-xl space-y-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-orange-700">
                Sblocco Attività
              </span>
              <h3 className="text-lg font-bold text-stone-900 mt-1">
                {pinModalAttivita.titolo}
              </h3>
              <p className="text-xs text-stone-600 mt-1">
                Inserisci il codice PIN a 6 cifre comunicato dal docente per
                avviare lo svolgimento.
              </p>
            </div>
            <form onSubmit={handleVerifyPin} className="space-y-3">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pinInput}
                onChange={(e) =>
                  setPinInput(e.target.value.replace(/\D/g, '').slice(0, 6))
                }
                placeholder="Es. 123456"
                className="w-full rounded-xl border border-stone-300 px-4 py-2.5 text-center font-mono text-lg font-bold tracking-widest text-stone-900 focus:border-orange-700 focus:outline-none"
                autoFocus
              />
              {pinError && (
                <p className="text-xs font-medium text-red-600">{pinError}</p>
              )}
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={submittingPin}
                  onClick={() => setPinModalAttivita(null)}
                  className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-700 hover:bg-stone-50 transition"
                >
                  Annulla
                </button>
                <button
                  type="submit"
                  disabled={submittingPin}
                  className="px-4 py-2 rounded-xl bg-orange-700 text-xs font-bold text-white hover:bg-orange-800 transition disabled:opacity-60"
                >
                  {submittingPin ? 'Verifica...' : 'Conferma PIN'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {error && (
        <div className="max-w-6xl mx-auto mb-4 rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {aulaIdUrl ? (
        /* VISTA CLASSE VIRTUALE STUDENTE */
        <div className="space-y-7 max-w-6xl mx-auto">
          <div>
            <h1 className="text-2xl font-bold text-[#C24E00]">
              Attività della Classe Virtuale
            </h1>
            <p className="text-sm text-stone-600 mt-1">
              Le tue attività, lo svolgimento e le valutazioni ricevute.
            </p>
          </div>

          <section className="space-y-4">
            <h2 className="text-base font-bold text-stone-900">
              Attività da svolgere o in corso ({attivitaDelGiorno.length})
            </h2>

            {attivitaDelGiorno.length === 0 ? (
              <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center text-sm text-stone-500">
                Nessuna nuova attività da svolgere in questa classe.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {attivitaDelGiorno.map((attivita, index) => {
                  const requiresPin = !attivita.elaboratoId;
                  return (
                    <div
                      key={attivita.attivitaId}
                      className={`rounded-2xl p-5 flex flex-col justify-between transition ${
                        requiresPin
                          ? 'bg-[#FCECE3] border border-[#E06D3B]'
                          : 'bg-white border border-amber-300'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <span className="text-xs font-semibold text-stone-500">
                          Attività {index + 1}
                        </span>
                        <h3 className="text-base font-bold text-stone-900 leading-snug">
                          {attivita.titolo}
                        </h3>
                        <p className="text-xs text-stone-600 line-clamp-2">
                          {attivita.descrizione || attivita.obiettiviDidattici}
                        </p>
                        <div className="flex items-center gap-1.5 text-xs text-stone-500 pt-1.5">
                          <span>
                            Tempo limite: {attivita.tempoLimiteMinuti} min
                          </span>
                        </div>
                      </div>

                      <div
                        className={`mt-4 pt-3 border-t ${
                          requiresPin ? 'border-[#E9C4B0]' : 'border-stone-100'
                        }`}
                      >
                        {renderActionControl(attivita)}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-bold text-stone-900">
              Attività consegnate e valutazioni ({attivitaPrecedenti.length})
            </h2>

            {attivitaPrecedenti.length === 0 ? (
              <div className="bg-white rounded-xl border border-stone-200/80 px-5 py-4 text-xs text-stone-500">
                Nessuna attività consegnata in precedenza.
              </div>
            ) : (
              <div className="space-y-2.5">
                {attivitaPrecedenti.map((att) => (
                  <div
                    key={att.attivitaId}
                    className="bg-white rounded-xl border border-stone-200/80 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <h3 className="text-sm font-bold text-stone-900">
                        {att.titolo}
                      </h3>
                      <p className="text-xs text-stone-500 mt-0.5">
                        {att.obiettiviDidattici}
                      </p>
                    </div>
                    {renderActionControl(att)}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      ) : (
        /* VISTA HOME STUDENTE */
        <div className="space-y-6 max-w-6xl mx-auto">
          <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs">
            <span className="text-xs font-semibold uppercase tracking-wider text-orange-700">
              FILO · Area Studente
            </span>
            <h1 className="text-2xl font-bold text-stone-900 mt-1">
              Dashboard Studente
            </h1>
            <p className="text-sm text-stone-600 mt-0.5">
              Inserisci il PIN per avviare un&apos;attività, riprendi quelle in
              corso o consulta le valutazioni ricevute.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-200 bg-stone-50/50">
              <h2 className="text-base font-bold text-stone-900">
                Tutte le Attività ({displayedAttivita.length})
              </h2>
            </div>

            {displayedAttivita.length === 0 ? (
              <div className="p-12 text-center">
                <p className="text-sm font-medium text-stone-600">
                  Nessuna attività rilasciata al momento.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-stone-100">
                {displayedAttivita.map((attivita) => (
                  <div
                    key={attivita.attivitaId}
                    className="p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:bg-stone-50/50 transition"
                  >
                    <div className="space-y-1.5 max-w-2xl">
                      <h3 className="text-lg font-bold text-stone-900">
                        {attivita.titolo}
                      </h3>
                      <p className="text-xs text-stone-600 line-clamp-2">
                        {attivita.descrizione || attivita.obiettiviDidattici}
                      </p>
                      <p className="text-xs text-stone-400">
                        Tempo limite: {attivita.tempoLimiteMinuti} minuti
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5 self-end md:self-center">
                      {renderActionControl(attivita)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
}

export default function StudenteDashboardPage() {
  return (
    <Suspense fallback={null}>
      <StudenteDashboardContent />
    </Suspense>
  );
}
