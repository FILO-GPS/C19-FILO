'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import AppShell from '../../../components/layout/AppShell';

interface AttivitaItem {
  id: string;
  titolo: string;
  descrizione?: string;
  obiettiviDidattici: string;
  tempoLimite: number;
  pubblicata: boolean;
  stato: string;
  dataCreazione?: string;
  aula: {
    id: string;
    classe: number;
    sezione: string;
    istituto?: { nome: string };
  };
  docente?: { nome: string; cognome: string };
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

function StudenteDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const aulaIdUrl = searchParams.get('aulaId');

  const [attivitaList, setAttivitaList] = useState<AttivitaItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [unlockedIds, setUnlockedIds] = useState<Record<string, boolean>>({});
  const [pinModalAttivita, setPinModalAttivita] = useState<AttivitaItem | null>(
    null,
  );
  const [pinInput, setPinInput] = useState<string>('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [selectedAttivitaModal, setSelectedAttivitaModal] =
    useState<AttivitaItem | null>(null);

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

        const studenteId: string | null = sessData?.utente?.id || null;

        const url = studenteId
          ? `${API_BASE_URL}/api/studente/attivita?studenteId=${studenteId}`
          : `${API_BASE_URL}/api/studente/attivita`;
        const res = await fetch(url, { headers, credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) {
            setAttivitaList(
              data.filter(
                (a: AttivitaItem) =>
                  a.pubblicata ||
                  a.stato === 'RILASCIATA' ||
                  a.stato === 'COMPLETATA',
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
  }, [router]);

  const handleOpenPinModal = (attivita: AttivitaItem) => {
    setPinModalAttivita(attivita);
    setPinInput('');
    setPinError(null);
  };

  const handleVerifyPin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinModalAttivita) return;
    const trimmed = pinInput.trim();
    if (!trimmed) {
      setPinError('Inserisci il codice PIN fornito dal docente.');
      return;
    }
    try {
      const token = localStorage.getItem('token');
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(
        `${API_BASE_URL}/api/studente/attivita/${pinModalAttivita.id}/verifica-pin`,
        {
          method: 'POST',
          headers,
          credentials: 'include',
          body: JSON.stringify({ pin: trimmed }),
        },
      );

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setPinError(data.error || 'Codice PIN non valido. Riprova.');
        return;
      }

      setUnlockedIds((prev) => ({ ...prev, [pinModalAttivita.id]: true }));
      const unlocked = pinModalAttivita;
      setPinModalAttivita(null);
      setPinInput('');
      setPinError(null);
      setSelectedAttivitaModal(unlocked);
    } catch {
      setPinError('Errore di connessione durante la verifica del PIN.');
    }
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#FDF8F2] text-stone-600 font-medium text-sm">
        Caricamento dashboard in corso...
      </div>
    );
  }

  const uniqueAule = Array.from(
    new Map(
      attivitaList
        .filter((a) => a.aula && a.aula.id)
        .map((a) => [a.aula.id, a.aula]),
    ).values(),
  );

  const navItems = [
    {
      label: 'Home',
      href: '/studente/dashboard',
      icon: 'home' as const,
      active: !aulaIdUrl,
    },
    ...(uniqueAule.length > 0
      ? uniqueAule.map((aula) => ({
          label: `${aula.classe}ª${aula.sezione}`,
          href: `/studente/dashboard?aulaId=${aula.id}`,
          icon: 'classe' as const,
          active: aulaIdUrl === aula.id,
        }))
      : [
          {
            label: '5ªE',
            href: '/studente/dashboard',
            icon: 'classe' as const,
            active: false,
          },
        ]),
  ];

  const selectedAula = uniqueAule.find((a) => a.id === aulaIdUrl);
  const displayedAttivita = aulaIdUrl
    ? attivitaList.filter((a) => a.aula?.id === aulaIdUrl)
    : attivitaList;

  const attivitaDelGiorno = displayedAttivita.filter(
    (a) => a.stato !== 'COMPLETATA',
  );
  const attivitaPrecedenti = displayedAttivita.filter(
    (a) => a.stato === 'COMPLETATA',
  );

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
                Inserisci il codice PIN comunicato dal docente per accedere
                all&apos;attività.
              </p>
            </div>
            <form onSubmit={handleVerifyPin} className="space-y-3">
              <input
                type="text"
                maxLength={10}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Es. 112233"
                className="w-full rounded-xl border border-stone-300 px-4 py-2.5 text-center font-mono text-lg font-bold tracking-widest text-stone-900 focus:border-orange-700 focus:outline-none"
                autoFocus
              />
              {pinError && (
                <p className="text-xs font-medium text-red-600">{pinError}</p>
              )}
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPinModalAttivita(null)}
                  className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-700 hover:bg-stone-50 transition"
                >
                  Annulla
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-orange-700 text-xs font-bold text-white hover:bg-orange-800 transition"
                >
                  Conferma PIN
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modale Riepilogo / Apertura Attività */}
      {selectedAttivitaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl border border-stone-200 p-6 max-w-lg w-full shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-orange-700 bg-orange-50 px-2.5 py-1 rounded-md">
                {selectedAttivitaModal.aula
                  ? `${selectedAttivitaModal.aula.classe}ª${selectedAttivitaModal.aula.sezione}`
                  : 'Aula'}
              </span>
              <span className="text-xs text-stone-500">
                Tempo limite: {selectedAttivitaModal.tempoLimite} min
              </span>
            </div>
            <div>
              <h3 className="text-xl font-bold text-stone-900">
                {selectedAttivitaModal.titolo}
              </h3>
              <p className="text-xs text-stone-500 mt-1">
                Docente:{' '}
                {selectedAttivitaModal.docente
                  ? `${selectedAttivitaModal.docente.nome} ${selectedAttivitaModal.docente.cognome}`
                  : 'N/D'}
              </p>
            </div>
            <p className="text-sm text-stone-700 bg-[#FDF8F2] p-4 rounded-xl border border-stone-200/80">
              {selectedAttivitaModal.descrizione ||
                selectedAttivitaModal.obiettiviDidattici}
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedAttivitaModal(null)}
                className="px-4 py-2 rounded-xl bg-stone-900 text-xs font-bold text-white hover:bg-stone-800 transition"
              >
                Chiudi
              </button>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="max-w-6xl mx-auto mb-4 rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {aulaIdUrl ? (
        /* VISTA CLASSE VIRTUALE (Mockup 09 · Studente — Dashboard attività 5ªE) */
        <div className="space-y-7 max-w-6xl mx-auto">
          <div>
            <h1 className="text-2xl font-bold text-[#C24E00]">
              Classe virtuale{' '}
              {selectedAula
                ? `${selectedAula.classe}ª${selectedAula.sezione}`
                : '5ªE'}
            </h1>
            <p className="text-sm text-stone-600 mt-1">
              Le tue attività, i materiali e i progressi della classe.
            </p>
          </div>

          <div className="border-b border-stone-200">
            <button
              type="button"
              className="pb-2.5 text-sm font-semibold text-[#C24E00] border-b-2 border-[#C24E00]"
            >
              Attività
            </button>
          </div>

          {/* Sezione: Attività del giorno */}
          <section className="space-y-4">
            <h2 className="text-base font-bold text-stone-900">
              Attività del giorno
            </h2>

            {attivitaDelGiorno.length === 0 ? (
              <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center text-sm text-stone-500">
                Nessuna attività del giorno disponibile per questa classe.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {attivitaDelGiorno.map((attivita, index) => {
                  const isUnlocked = Boolean(unlockedIds[attivita.id]);
                  const requiresPin = !isUnlocked;

                  return (
                    <div
                      key={attivita.id}
                      className={`rounded-2xl p-5 flex flex-col justify-between transition ${
                        requiresPin
                          ? 'bg-[#FCECE3] border border-[#E06D3B]'
                          : 'bg-white border border-stone-200/90'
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
                          <svg
                            className="w-3.5 h-3.5 text-stone-400"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2}
                          >
                            <circle cx="12" cy="12" r="9" />
                            <path strokeLinecap="round" d="M12 7v5l3 2" />
                          </svg>
                          <span>{attivita.tempoLimite} min</span>
                        </div>
                      </div>

                      <div
                        className={`mt-4 pt-3 border-t ${
                          requiresPin ? 'border-[#E9C4B0]' : 'border-stone-100'
                        }`}
                      >
                        {requiresPin ? (
                          <button
                            type="button"
                            onClick={() => handleOpenPinModal(attivita)}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C24E00] hover:underline"
                          >
                            <svg
                              className="w-3.5 h-3.5"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth={2}
                            >
                              <rect
                                x="5"
                                y="11"
                                width="14"
                                height="10"
                                rx="2"
                              />
                              <path
                                strokeLinecap="round"
                                d="M8 11V7a4 4 0 018 0v4"
                              />
                            </svg>
                            <span>Inserisci PIN</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setSelectedAttivitaModal(attivita)}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C24E00] hover:underline"
                          >
                            <svg
                              className="w-3.5 h-3.5"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth={2}
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M5 12h14m-6-6l6 6-6 6"
                              />
                            </svg>
                            <span>Apri attività</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Sezione: Attività precedenti */}
          <section className="space-y-3">
            <h2 className="text-base font-bold text-stone-900">
              Attività precedenti (dal più recente al meno recente)
            </h2>

            {attivitaPrecedenti.length === 0 ? (
              <div className="bg-white rounded-xl border border-stone-200/80 px-5 py-4 text-xs text-stone-500">
                Nessuna attività completata in precedenza.
              </div>
            ) : (
              <div className="space-y-2.5">
                {attivitaPrecedenti.map((att) => (
                  <div
                    key={att.id}
                    className="bg-white rounded-xl border border-stone-200/80 px-5 py-4 flex items-center justify-between gap-4"
                  >
                    <div>
                      <h3 className="text-sm font-bold text-stone-900">
                        {att.titolo}
                      </h3>
                      <p className="text-xs text-stone-500 mt-0.5">
                        {att.docente
                          ? `${att.docente.nome} ${att.docente.cognome}`
                          : 'Attività didattica'}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 bg-[#E3F5EC] text-[#1E7E53] text-xs font-semibold px-3 py-1.5 rounded-lg">
                      <svg
                        className="w-3.5 h-3.5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2.5}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      <span>Completata</span>
                    </span>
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
              Visualizza le attività didattiche rilasciate nella tua aula e
              inserisci il PIN per avviare lo svolgimento.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-200 bg-stone-50/50">
              <h2 className="text-base font-bold text-stone-900">
                Attività Disponibili ({displayedAttivita.length})
              </h2>
            </div>

            {displayedAttivita.length === 0 ? (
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
                {displayedAttivita.map((attivita) => {
                  const isUnlocked = Boolean(unlockedIds[attivita.id]);
                  return (
                    <div
                      key={attivita.id}
                      className="p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:bg-stone-50/50 transition"
                    >
                      <div className="space-y-1.5 max-w-2xl">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-orange-700 bg-orange-50 px-2.5 py-0.5 rounded-md">
                            {attivita.aula
                              ? `${attivita.aula.classe}ª${attivita.aula.sezione}`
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
                        {isUnlocked ? (
                          <button
                            type="button"
                            onClick={() => setSelectedAttivitaModal(attivita)}
                            className="text-xs font-semibold text-stone-900 bg-stone-100 hover:bg-stone-200 px-3.5 py-2 rounded-lg border border-stone-200 transition"
                          >
                            Apri attività
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleOpenPinModal(attivita)}
                            className="text-xs font-semibold text-orange-700 bg-orange-50 hover:bg-orange-100 px-3.5 py-2 rounded-lg border border-orange-200 transition"
                          >
                            Inserisci PIN
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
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
