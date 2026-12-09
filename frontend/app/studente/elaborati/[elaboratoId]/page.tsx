'use client';

import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import {
  fetchSessioneElaborato,
  salvaProgressoElaborato,
  consegnaElaborato,
  abbandonaElaborato,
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
  const risposteMapRef = useRef<Record<string, string | number>>({});
  useEffect(() => {
    risposteMapRef.current = risposteMap;
  }, [risposteMap]);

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
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [actionErrorMsg, setActionErrorMsg] = useState<string | null>(null);

  const [tempoResiduo, setTempoResiduo] = useState<number>(0);

  useEffect(() => {
    if (
      !sessione ||
      sessione.stato !== 'IN_COMPILAZIONE' ||
      isBloccatoScadenza
    ) {
      return;
    }

    const scadenzaMs = new Date(sessione.scadenzaAt).getTime();
    if (isNaN(scadenzaMs)) {
      return;
    }

    const calcolaEaggiorna = () => {
      const adesso = Date.now();
      const diffSecondi = Math.floor((scadenzaMs - adesso) / 1000);
      const residuo = Math.max(0, diffSecondi);
      setTempoResiduo(residuo);

      if (residuo <= 0) {
        setIsBloccatoScadenza(true);
        syncElaboratoSession({
          elaboratoId: null,
          stato: null,
        });
        const payloadRisposte: RispostaQuesito[] = Object.entries(
          risposteMapRef.current,
        ).map(([quesitoId, valore]) => ({
          quesitoId,
          valore,
        }));
        salvaProgressoElaborato(elaboratoId, payloadRisposte)
          .then(() => consegnaElaborato(elaboratoId, true, payloadRisposte))
          .catch(() => {});
        return true;
      }
      return false;
    };

    if (calcolaEaggiorna()) {
      return;
    }

    const intervalId = window.setInterval(() => {
      if (calcolaEaggiorna()) {
        window.clearInterval(intervalId);
      }
    }, 1000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        calcolaEaggiorna();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [sessione, isBloccatoScadenza, elaboratoId]);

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
        setTempoResiduo(data.tempoResiduoSecondi);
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

  const handleConfermaAzioneChiusura = async (): Promise<void> => {
    if (!elaboratoId || !infoAzioneChiusura) {
      return;
    }

    setActionLoading(true);
    setActionErrorMsg(null);

    try {
      if (infoAzioneChiusura === 'CONSEGNA') {
        const payloadRisposte: RispostaQuesito[] = Object.entries(
          risposteMap,
        ).map(([quesitoId, valore]) => ({
          quesitoId,
          valore,
        }));
        await salvaProgressoElaborato(elaboratoId, payloadRisposte);
        await consegnaElaborato(elaboratoId, false, payloadRisposte);
      } else if (infoAzioneChiusura === 'ABBANDONO') {
        await abbandonaElaborato(elaboratoId);
      }

      syncElaboratoSession({
        elaboratoId: null,
        stato: null,
      });

      setInfoAzioneChiusura(null);
      router.push('/studente/attivita');
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Errore durante l'esecuzione dell'operazione.";
      setActionErrorMsg(msg);
    } finally {
      setActionLoading(false);
    }
  };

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
                    {formattaTimerMMSS(tempoResiduo)}
                  </span>
                </div>
              </div>

              {/* Banner Informativo / Stato Sola Lettura */}
              {isEditable ? (
                <div className="mb-6 rounded-2xl border border-orange-200/80 bg-orange-50/70 p-5 text-stone-900 shadow-xs space-y-4">
                  <div className="flex items-start gap-3">
                    <svg
                      className="h-5 w-5 shrink-0 text-orange-600 mt-0.5"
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
                    <div className="space-y-1 text-sm">
                      <p className="font-bold text-stone-900">
                        Istruzioni per lo svolgimento
                      </p>
                      <p className="text-stone-700">
                        Rispondi ai quesiti. Al termine, seleziona{' '}
                        <strong className="font-semibold text-stone-900">
                          &quot;Invia Elaborato&quot;
                        </strong>{' '}
                        per consegnare le tue risposte.
                      </p>
                    </div>
                  </div>

                  {/* Sezione Policy Educative */}
                  <div className="border-t border-orange-200/60 pt-3.5 mt-3.5 space-y-2.5">
                    <div className="flex items-center gap-2">
                      <svg
                        className="h-4 w-4 text-orange-600"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                        />
                      </svg>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-orange-900">
                        Policy Educative e Regole AI Attive (
                        {sessione.policy?.length ?? 0})
                      </h3>
                    </div>

                    {sessione.policy && sessione.policy.length > 0 ? (
                      <div className="grid gap-2.5 sm:grid-cols-1">
                        {sessione.policy.map((p) => (
                          <div
                            key={p.id}
                            className="rounded-xl bg-white border border-orange-200/70 p-3 shadow-2xs space-y-1"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-stone-900">
                                {p.nome}
                              </span>
                            </div>
                            <p className="text-xs text-stone-700 leading-relaxed">
                              {p.descrizione}
                            </p>
                            {p.criteri ? (
                              <p className="text-[11px] text-stone-500 italic pt-0.5">
                                Criterio verifica: {p.criteri}
                              </p>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-stone-600 italic">
                        Nessuna policy educativa specifica associata a questa
                        attività. Utilizza l&apos;assistente AI secondo le linee
                        guida generali di correttezza e trasparenza.
                      </p>
                    )}

                    <div className="rounded-xl bg-orange-100/60 border border-orange-200/90 p-2.5 text-[11px] text-stone-800">
                      <strong className="font-semibold text-orange-950">
                        Nota pratica per i prompt:
                      </strong>{' '}
                      Quando interagisci con l&apos;assistente AI durante
                      l&apos;attività, formula prompt chiari e coerenti con le
                      policy sopra indicate. Evita richieste di soluzioni
                      preconfezionate ove vietato e valorizza il tuo apporto
                      critico personale.
                    </div>
                  </div>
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

              {/* Log Autosalvataggio Discreto in Fondo alla Pagina */}
              {isEditable && (
                <div className="mt-4 flex items-center justify-end text-xs text-stone-500 gap-2">
                  <span
                    className="inline-block h-2 w-2 rounded-full transition-colors duration-300"
                    style={{
                      backgroundColor:
                        saveStatus === 'saving'
                          ? '#d97706'
                          : saveStatus === 'unsaved'
                            ? '#b45309'
                            : saveStatus === 'error'
                              ? '#dc2626'
                              : '#059669',
                    }}
                  />
                  <span>
                    {saveStatus === 'saving'
                      ? 'Salvataggio automatico in corso...'
                      : saveStatus === 'unsaved'
                        ? 'Modifiche non ancora salvate...'
                        : saveStatus === 'error'
                          ? saveErrorMsg || 'Errore di salvataggio'
                          : ultimoSalvataggioOra
                            ? `Ultimo salvataggio automatico alle ${ultimoSalvataggioOra}`
                            : 'Tutte le modifiche salvate'}
                  </span>
                </div>
              )}

              {/* Barra Inferiore Azioni (Slot Predisposti per ST-4D) */}
              {isEditable ? (
                <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      setActionErrorMsg(null);
                      setInfoAzioneChiusura('ABBANDONO');
                    }}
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
                    onClick={() => {
                      setActionErrorMsg(null);
                      setInfoAzioneChiusura('CONSEGNA');
                    }}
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

      {/* Modale Conferma Consegna / Abbandono */}
      {infoAzioneChiusura ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-xl space-y-4">
            <div>
              <h2 className="text-lg font-extrabold text-stone-900">
                {infoAzioneChiusura === 'CONSEGNA'
                  ? 'Conferma invio elaborato'
                  : 'Vuoi veramente abbandonare?'}
              </h2>
              <div className="mt-2 text-sm text-stone-600 space-y-2 leading-relaxed">
                {infoAzioneChiusura === 'CONSEGNA' ? (
                  <>
                    <p>
                      Hai compilato{' '}
                      <strong className="font-semibold text-stone-900">
                        {quesitiCompilatiCount}
                      </strong>{' '}
                      quesiti su{' '}
                      <strong className="font-semibold text-stone-900">
                        {sessione?.quesiti.length ?? 0}
                      </strong>
                      .
                    </p>
                    {sessione &&
                    quesitiCompilatiCount < sessione.quesiti.length ? (
                      <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
                        <strong className="font-semibold">Attenzione:</strong>{' '}
                        Ci sono quesiti lasciati in bianco. Una volta inviato
                        l&apos;elaborato, non potrai più modificarne le
                        risposte.
                      </div>
                    ) : (
                      <p className="text-stone-700">
                        Una volta inviato l&apos;elaborato, non potrai più
                        modificarne le risposte.
                      </p>
                    )}
                  </>
                ) : (
                  <p>
                    L&apos;abbandono chiuderà definitivamente il tentativo e
                    l&apos;attività risulterà abbandonata. Questa azione non può
                    essere annullata.
                  </p>
                )}
              </div>
            </div>

            {actionErrorMsg ? (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-900">
                {actionErrorMsg}
              </div>
            ) : null}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => {
                  if (!actionLoading) {
                    setInfoAzioneChiusura(null);
                    setActionErrorMsg(null);
                  }
                }}
                className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-50 transition"
              >
                Annulla
              </button>

              <button
                type="button"
                disabled={actionLoading}
                onClick={() => void handleConfermaAzioneChiusura()}
                className={`rounded-xl px-5 py-2 text-sm font-bold text-white shadow-xs transition disabled:opacity-50 ${
                  infoAzioneChiusura === 'ABBANDONO'
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-orange-600 hover:bg-orange-700'
                }`}
              >
                {actionLoading
                  ? infoAzioneChiusura === 'ABBANDONO'
                    ? 'Abbandono in corso...'
                    : 'Invio in corso...'
                  : infoAzioneChiusura === 'ABBANDONO'
                    ? 'Conferma abbandono'
                    : 'Conferma invio'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
