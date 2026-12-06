'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import {
  fetchSessioneElaborato,
  salvaProgressoElaborato,
  type SvolgimentoSessioneDTO,
  type RispostaQuesito,
} from '../../../../lib/api/svolgimento';
import { syncElaboratoSession } from '../../../../lib/extension/session-bridge';
import { QuesitoCard } from '../../../../components/QuesitoCard';

type StatoSalvataggio = 'saved' | 'unsaved' | 'saving' | 'error';

function formattaTimerMMSS(secondiTotali: number): string {
  const safeSeconds = Math.max(0, Math.floor(secondiTotali));
  const minuti = Math.floor(safeSeconds / 60);
  const secondi = safeSeconds % 60;
  return `${String(minuti).padStart(2, '0')}:${String(secondi).padStart(2, '0')}`;
}

function costruisciMappaRisposte(
  risposte: RispostaQuesito[],
): Record<string, string | number> {
  const mappa: Record<string, string | number> = {};
  for (const r of risposte) {
    mappa[r.quesitoId] = r.valore;
  }
  return mappa;
}

export default function SvolgimentoElaboratoPage(): React.JSX.Element {
  const params = useParams<{ elaboratoId: string }>();
  const router = useRouter();
  const elaboratoId =
    typeof params?.elaboratoId === 'string' ? params.elaboratoId : '';

  const [sessione, setSessione] = useState<SvolgimentoSessioneDTO | null>(null);
  const [risposteMap, setRisposteMap] = useState<
    Record<string, string | number>
  >({});
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [saveStatus, setSaveStatus] = useState<StatoSalvataggio>('saved');
  const [saveErrorMsg, setSaveErrorMsg] = useState<string | null>(null);
  const [ultimoSalvataggioOra, setUltimoSalvataggioOra] = useState<
    string | null
  >(null);

  const [isBloccatoScadenza, setIsBloccatoScadenza] = useState<boolean>(false);
  const [infoAzioneChiusura, setInfoAzioneChiusura] = useState<
    'CONSEGNA' | 'ABBANDONO' | null
  >(null);

  // Caricamento iniziale / ripresa sessione post-refresh
  useEffect(() => {
    if (!elaboratoId) {
      return;
    }

    let active = true;

    fetchSessioneElaborato(elaboratoId)
      .then((data) => {
        if (!active) {
          return;
        }
        setSessione(data);
        setRisposteMap(costruisciMappaRisposte(data.risposte));
        setSaveStatus('saved');

        if (data.stato === 'IN_COMPILAZIONE') {
          syncElaboratoSession({
            elaboratoId: data.elaboratoId,
            stato: 'IN_COMPILAZIONE',
          });
        } else {
          syncElaboratoSession({
            elaboratoId: null,
            stato: null,
          });
        }
      })
      .catch((err: unknown) => {
        if (!active) {
          return;
        }
        const message =
          err instanceof Error
            ? err.message
            : 'Errore durante il caricamento della sessione di svolgimento.';
        setLoadError(message);
        syncElaboratoSession({
          elaboratoId: null,
          stato: null,
        });
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [elaboratoId]);

  // Pulizia del bridge estensione all'uscita dal workspace
  useEffect(() => {
    return () => {
      syncElaboratoSession({
        elaboratoId: null,
        stato: null,
      });
    };
  }, []);

  const isEditable =
    sessione !== null &&
    sessione.stato === 'IN_COMPILAZIONE' &&
    !isBloccatoScadenza;

  const eseguiSalvataggio = useCallback(
    async (mappaCorrente: Record<string, string | number>): Promise<void> => {
      if (!elaboratoId || !isEditable) {
        return;
      }

      setSaveStatus('saving');
      setSaveErrorMsg(null);

      const payloadRisposte: RispostaQuesito[] = Object.entries(
        mappaCorrente,
      ).map(([quesitoId, valore]) => ({
        quesitoId,
        valore,
      }));

      try {
        const res = await salvaProgressoElaborato(elaboratoId, payloadRisposte);
        setSaveStatus('saved');
        const ora = new Date(res.salvatoAt).toLocaleTimeString('it-IT', {
          hour: '2-digit',
          minute: '2-digit',
        });
        setUltimoSalvataggioOra(ora);
      } catch (err: unknown) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Impossibile salvare le risposte.';

        const isConflictOrExpired =
          msg.includes('409') ||
          msg.includes('GDEStateTransitionError') ||
          msg.toLowerCase().includes('scadut') ||
          msg.toLowerCase().includes('consegnat') ||
          msg.toLowerCase().includes('compilazione');

        if (isConflictOrExpired) {
          setIsBloccatoScadenza(true);
          setSaveStatus('error');
          syncElaboratoSession({
            elaboratoId: null,
            stato: null,
          });
        } else {
          setSaveStatus('error');
          setSaveErrorMsg(msg);
        }
      }
    },
    [elaboratoId, isEditable],
  );

  // Salvataggio progressivo automatico con debounce (1.8s)
  useEffect(() => {
    if (saveStatus !== 'unsaved' || !isEditable || !elaboratoId) {
      return;
    }

    const timerId = window.setTimeout(() => {
      void eseguiSalvataggio(risposteMap);
    }, 1800);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [saveStatus, isEditable, elaboratoId, risposteMap, eseguiSalvataggio]);

  const handleRispostaChange = (
    quesitoId: string,
    nuovoValore: string | number,
  ): void => {
    if (!isEditable) {
      return;
    }

    setRisposteMap((prev) => ({
      ...prev,
      [quesitoId]: nuovoValore,
    }));
    setSaveStatus('unsaved');
  };

  const quesitiCompilatiCount = useMemo(() => {
    if (!sessione) {
      return 0;
    }
    return sessione.quesiti.filter((q) => {
      const val = risposteMap[q.id];
      if (q.tipologia === 'RISPOSTA_MULTIPLA') {
        return typeof val === 'number';
      }
      return typeof val === 'string' && val.trim().length > 0;
    }).length;
  }, [sessione, risposteMap]);

  return (
    <div className="min-h-screen bg-[#FAF9F5] text-stone-900 flex flex-col font-sans">
      <header className="sticky top-0 z-40 flex h-20 items-center justify-between border-b border-stone-200/80 bg-[#FAF9F5]/95 px-6 backdrop-blur-md">
        <div className="flex items-center gap-6">
          <Link
            href="/studente/attivita"
            className="flex items-center gap-2 group transition hover:opacity-90"
            aria-label="Home Studente"
          >
            <Image
              src="/logo-filo.png"
              alt="Logo FILO"
              width={110}
              height={36}
              priority
              className="object-contain h-9 w-auto"
            />
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-sm font-semibold text-stone-900">
              Studente · Classe 5ªE
            </p>
            <p className="text-xs text-stone-500">I.C. Giovanni Pascoli</p>
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        <aside className="w-20 md:w-24 shrink-0 border-r border-stone-200/80 bg-[#FAF9F5] flex flex-col items-center py-6 gap-8">
          <Link
            href="/studente"
            className="flex flex-col items-center gap-1.5 p-2 rounded-xl text-stone-500 hover:bg-stone-200/50 hover:text-stone-900 transition"
            title="Home"
          >
            <svg
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
              />
            </svg>
            <span className="text-[11px] font-medium">Home</span>
          </Link>

          <Link
            href="/studente/attivita"
            className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-orange-100/80 text-orange-800 shadow-xs border border-orange-200/60 transition"
            title="Attività Aula Virtuale"
          >
            <svg
              className="h-6 w-6 text-orange-700"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
              />
            </svg>
            <span className="text-[11px] font-bold">5ªE</span>
          </Link>

          <div className="mt-auto">
            <Link
              href="/profilo"
              className="flex flex-col items-center gap-1.5 p-2 rounded-xl text-stone-500 hover:bg-stone-200/50 hover:text-stone-900 transition"
              title="Profilo"
            >
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
              <span className="text-[11px] font-medium">Profilo</span>
            </Link>
          </div>
        </aside>

        <main className="flex-1 px-8 py-8 md:px-12 max-w-5xl mx-auto w-full">
          <nav className="mb-6 flex items-center gap-2 text-sm font-medium text-stone-500">
            <Link href="/studente" className="hover:text-stone-800 transition">
              Classe 5ªE
            </Link>
            <span>/</span>
            <Link
              href="/studente/attivita"
              className="hover:text-stone-800 transition"
            >
              Attività Aula Virtuale
            </Link>
            {sessione ? (
              <>
                <span>/</span>
                <span className="text-stone-900 font-semibold">
                  {sessione.titoloAttivita}
                </span>
              </>
            ) : null}
          </nav>

          {loading ? (
            <div className="space-y-6">
              <div className="h-24 animate-pulse rounded-2xl border border-stone-200 bg-white/70 p-6" />
              <div className="h-64 animate-pulse rounded-2xl border border-stone-200 bg-white/70 p-6" />
              <div className="h-64 animate-pulse rounded-2xl border border-stone-200 bg-white/70 p-6" />
            </div>
          ) : loadError || !sessione ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-900">
              <p className="font-semibold">
                Impossibile caricare la sessione dell&apos;elaborato
              </p>
              <p className="mt-1 text-sm text-red-700">
                {loadError || 'Sessione non trovata.'}
              </p>
              <button
                type="button"
                onClick={() => router.push('/studente/attivita')}
                className="mt-4 rounded-xl bg-stone-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-stone-800"
              >
                Torna alle attività
              </button>
            </div>
          ) : (
            <>
              {/* Intestazione Attività + Slot Timer Countdown (ST-4D) */}
              <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h1 className="text-3xl font-extrabold text-stone-900 tracking-tight">
                    {sessione.titoloAttivita}
                  </h1>
                  <p className="mt-1 text-sm text-stone-600">
                    {sessione.descrizione
                      ? `${sessione.descrizione} · Classe 5ªE`
                      : 'Classe 5ªE'}
                  </p>
                </div>

                <div
                  className="inline-flex items-center gap-2.5 self-start rounded-2xl border border-stone-200 bg-white px-4 py-2.5 shadow-xs"
                  title="Tempo residuo (countdown attivo in ST-4D)"
                >
                  <svg
                    className="h-5 w-5 text-orange-600"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <span className="font-mono text-base font-bold text-stone-900">
                    {formattaTimerMMSS(sessione.tempoResiduoSecondi)}
                  </span>
                </div>
              </div>

              {/* Banner Informativo / Stato Sola Lettura */}
              {isEditable ? (
                <div className="mb-6 flex items-center gap-3 rounded-2xl border border-sky-200/80 bg-sky-50/90 px-5 py-3.5 text-sm text-sky-900">
                  <svg
                    className="h-5 w-5 shrink-0 text-sky-600"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <span>
                    Rispondi ai quesiti. Al termine, seleziona{' '}
                    <strong className="font-semibold">
                      &quot;Invia Elaborato&quot;
                    </strong>{' '}
                    per consegnare le tue risposte.
                  </span>
                </div>
              ) : (
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-950">
                  <div>
                    <p className="font-bold">
                      Elaborato in sola lettura ({sessione.stato})
                    </p>
                    <p className="mt-0.5 text-amber-800">
                      Questa sessione non è più modificabile.
                    </p>
                  </div>
                  <Link
                    href="/studente/attivita"
                    className="rounded-xl bg-stone-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-stone-800"
                  >
                    Torna all&apos;elenco attività
                  </Link>
                </div>
              )}

              {/* Barra Stato Salvataggio Progressivo + Salvataggio Manuale */}
              {isEditable ? (
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200/80 bg-white px-5 py-3 shadow-xs">
                  <div className="flex items-center gap-2 text-xs font-medium">
                    {saveStatus === 'saving' ? (
                      <span className="text-orange-700">
                        Salvataggio in corso...
                      </span>
                    ) : saveStatus === 'unsaved' ? (
                      <span className="text-amber-700">
                        Modifiche non salvate (autosalvataggio attivo)
                      </span>
                    ) : saveStatus === 'error' ? (
                      <span className="text-red-700">
                        {saveErrorMsg || 'Errore durante il salvataggio'}
                      </span>
                    ) : (
                      <span className="text-emerald-700">
                        Tutte le modifiche salvate
                        {ultimoSalvataggioOra
                          ? ` alle ${ultimoSalvataggioOra}`
                          : ''}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={saveStatus === 'saving'}
                    onClick={() => {
                      void eseguiSalvataggio(risposteMap);
                    }}
                    className="rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-1.5 text-xs font-semibold text-stone-800 transition hover:bg-stone-100 disabled:opacity-50"
                  >
                    Salva bozza
                  </button>
                </div>
              ) : null}

              {/* Elenco Card Quesiti */}
              <div className="space-y-6">
                {sessione.quesiti.map((quesito, idx) => (
                  <QuesitoCard
                    key={quesito.id}
                    quesito={quesito}
                    indice={idx}
                    totale={sessione.quesiti.length}
                    valore={risposteMap[quesito.id]}
                    disabled={!isEditable}
                    onChange={(nuovoValore) =>
                      handleRispostaChange(quesito.id, nuovoValore)
                    }
                  />
                ))}
              </div>

              {/* Barra Inferiore Azioni (Slot Predisposti per ST-4D) */}
              {isEditable ? (
                <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="button"
                    onClick={() => setInfoAzioneChiusura('ABBANDONO')}
                    className="rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-50 hover:text-red-700"
                  >
                    Abbandona
                  </button>

                  <span className="text-center text-sm font-medium text-stone-600">
                    {quesitiCompilatiCount} quesiti compilati su{' '}
                    {sessione.quesiti.length}
                  </span>

                  <button
                    type="button"
                    onClick={() => setInfoAzioneChiusura('CONSEGNA')}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-6 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-orange-700"
                  >
                    <span>Invia elaborato</span>
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M13 7l5 5m0 0l-5 5m5-5H6"
                      />
                    </svg>
                  </button>
                </div>
              ) : null}
            </>
          )}
        </main>
      </div>

      {/* Modale Blocco 409 Conflict / Tempo Scaduto */}
      {isBloccatoScadenza ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-xl">
            <h2 className="text-xl font-extrabold text-stone-900">
              Tempo scaduto!
            </h2>
            <p className="mt-2 text-sm text-stone-600">
              Il tempo limite per l&apos;attività è terminato oppure
              l&apos;elaborato risulta già chiuso. Le risposte salvate in
              precedenza sono state acquisite dal Docente.
            </p>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => router.push('/studente/attivita')}
                className="rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-orange-700"
              >
                Ho capito
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Placeholder Modali Consegna / Abbandono (completate in ST-4D) */}
      {infoAzioneChiusura ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-xl">
            <h2 className="text-lg font-extrabold text-stone-900">
              {infoAzioneChiusura === 'CONSEGNA'
                ? 'Conferma invio elaborato'
                : 'Vuoi veramente abbandonare?'}
            </h2>
            <p className="mt-2 text-sm text-stone-600">
              {infoAzioneChiusura === 'CONSEGNA'
                ? `Hai compilato ${quesitiCompilatiCount} quesiti su ${sessione?.quesiti.length ?? 0}. La chiamata effettiva di consegna verrà collegata in ST-4D.`
                : "L'abbandono chiuderà definitivamente il tentativo. La chiamata effettiva di abbandono verrà collegata in ST-4D."}
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setInfoAzioneChiusura(null)}
                className="rounded-xl border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-50"
              >
                Chiudi
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
