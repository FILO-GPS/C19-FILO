'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

interface AulaAttivitaItem {
  id: string;
  titolo: string;
  descrizione?: string;
  obiettiviDidattici?: string;
  tempoLimite: number;
  stato: string;
  pubblicata: boolean;
  dataCreazione?: string;
  createdAt?: string;
  dataRilascio?: string;
  updatedAt?: string;
  aula?: { id: string; classe: number; sezione: string };
  pinAttivita?: { codice: string };
}

interface AulaStudenteRel {
  studente: { id: string; nome: string; cognome: string; email: string };
}

interface AulaItem {
  id: string;
  classe: number;
  sezione: string;
  istituto?: { nome: string };
  docenti?: Array<{
    docente: { id: string; nome: string; cognome: string; email: string };
  }>;
  studenti?: AulaStudenteRel[];
  attivita?: AulaAttivitaItem[];
}

interface AttivitaItem extends AulaAttivitaItem {
  aulaId?: string;
}

interface ReportCardItem {
  key: string;
  attivitaIndex: number;
  attivitaId: string;
  attivitaTitolo: string;
  attivitaStato: string;
  studenteId: string;
  studenteNomeCompleto: string;
  studenteEmail: string;
}

const RAW_API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  'http://localhost:3001';
const API_BASE_URL = RAW_API_URL.replace(/\/api\/?$/, '');

function isSameLocalDay(dateInput?: string): boolean {
  if (!dateInput) return false;
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return false;
  const now = new Date();
  return (
    parsed.getFullYear() === now.getFullYear() &&
    parsed.getMonth() === now.getMonth() &&
    parsed.getDate() === now.getDate()
  );
}

function isAttivitaDiOggi(att: AttivitaItem): boolean {
  const candidateDates = [
    att.dataRilascio,
    att.dataCreazione,
    att.createdAt,
    att.updatedAt,
  ].filter(Boolean);

  if (candidateDates.length === 0) return true;
  return candidateDates.some((d) => isSameLocalDay(d));
}

function DocenteDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const aulaIdUrl = searchParams.get('aulaId');

  const [loadingSession, setLoadingSession] = useState<boolean>(true);
  const [docenteId, setDocenteId] = useState<string | null>(null);
  const [auleList, setAuleList] = useState<AulaItem[]>([]);
  const [attivitaList, setAttivitaList] = useState<AttivitaItem[]>([]);
  const [aulaDettaglio, setAulaDettaglio] = useState<AulaItem | null>(null);
  const [selectedAulaFilter, setSelectedAulaFilter] = useState<string>('TUTTE');
  const [activeTab, setActiveTab] = useState<'attivita' | 'report'>('attivita');

  // Filtri tab Report
  const [reportAttivitaFilter, setReportAttivitaFilter] =
    useState<string>('TUTTE');
  const [reportStudenteFilter, setReportStudenteFilter] =
    useState<string>('TUTTI');
  const [reportPeriodoFilter, setReportPeriodoFilter] =
    useState<string>('TUTTI');
  const [selectedReportModal, setSelectedReportModal] = useState<{
    titolo: string;
    sottotitolo: string;
    dettagli: string;
  } | null>(null);

  // Modale Visualizza Consegna (attività rilasciata in sola lettura)
  const [viewAttivitaModal, setViewAttivitaModal] =
    useState<AulaAttivitaItem | null>(null);
  const [copiedPin, setCopiedPin] = useState<boolean>(false);

  // Modale Conferma Rilascio
  const [confirmRilascioAttivita, setConfirmRilascioAttivita] =
    useState<AulaAttivitaItem | null>(null);

  const [loadingData, setLoadingData] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [successModalData, setSuccessModalData] = useState<{
    open: boolean;
    pin?: string;
  } | null>(null);

  useEffect(() => {
    async function checkSessionAndLoad() {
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
        const currentUserId = sessData?.utente?.id;

        if (!ruolo) {
          router.replace('/login');
          return;
        }

        if (ruolo !== 'DOCENTE') {
          if (ruolo === 'STUDENTE') router.replace('/studente/dashboard');
          else if (ruolo === 'REFERENTE_ISTITUTO')
            router.replace('/referente/dashboard');
          else if (ruolo === 'GESTORE_FILO')
            router.replace('/gestore/dashboard');
          else router.replace('/login');
          return;
        }

        setDocenteId(currentUserId);
        setLoadingSession(false);

        const auleRes = await fetch(
          `${API_BASE_URL}/api/gde/aule${currentUserId ? `?docenteId=${currentUserId}` : ''}`,
          { headers, credentials: 'include' },
        ).catch(() => null);

        if (auleRes && auleRes.ok) {
          const loadedAule = await auleRes.json();
          const auleArray = Array.isArray(loadedAule)
            ? loadedAule
            : Array.isArray(loadedAule?.aule)
              ? loadedAule.aule
              : [];
          setAuleList(auleArray);
        }

        if (currentUserId) {
          const attRes = await fetch(
            `${API_BASE_URL}/api/gde/attivita?docenteId=${currentUserId}`,
            { headers, credentials: 'include' },
          ).catch(() => null);
          if (attRes && attRes.ok) {
            const attData = await attRes.json();
            const attArray = Array.isArray(attData)
              ? attData
              : Array.isArray(attData?.attivita)
                ? attData.attivita
                : [];
            setAttivitaList(attArray);
          }
        }

        if (aulaIdUrl) {
          const detailRes = await fetch(
            `${API_BASE_URL}/api/gde/aule/${aulaIdUrl}`,
            { headers, credentials: 'include' },
          ).catch(() => null);
          if (detailRes && detailRes.ok) {
            const detailData = await detailRes.json();
            setAulaDettaglio(detailData);
          }
        } else {
          setAulaDettaglio(null);
        }
      } catch {
        setError('Errore di connessione nel caricamento della dashboard.');
      } finally {
        setLoadingData(false);
      }
    }

    checkSessionAndLoad();
  }, [router, aulaIdUrl]);

  const handleRilascia = async (attivitaId: string) => {
    if (!docenteId) return;
    setActionLoadingId(attivitaId);
    setError(null);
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

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(
          errJson.error || "Errore durante il rilascio dell'attività.",
        );
      }

      const updated = await res.json();
      setSuccessModalData({ open: true, pin: updated.pinSblocco });

      const attRes = await fetch(
        `${API_BASE_URL}/api/gde/attivita?docenteId=${docenteId}`,
        { headers, credentials: 'include' },
      ).catch(() => null);
      if (attRes && attRes.ok) {
        const attData = await attRes.json();
        const attArray = Array.isArray(attData)
          ? attData
          : Array.isArray(attData?.attivita)
            ? attData.attivita
            : [];
        setAttivitaList(attArray);
      }

      if (aulaIdUrl) {
        const detailRes = await fetch(
          `${API_BASE_URL}/api/gde/aule/${aulaIdUrl}`,
          { headers, credentials: 'include' },
        ).catch(() => null);
        if (detailRes && detailRes.ok) {
          const detailData = await detailRes.json();
          setAulaDettaglio(detailData);
        }
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Errore durante il rilascio.',
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  if (loadingSession) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#FDF8F2] text-stone-600 font-medium text-sm">
        Verifica sessione docente in corso...
      </div>
    );
  }

  const attivitaOggi = attivitaList.filter(isAttivitaDiOggi);

  const filteredAttivita =
    selectedAulaFilter === 'TUTTE'
      ? attivitaOggi
      : attivitaOggi.filter(
          (a) => (a.aula?.id || a.aulaId) === selectedAulaFilter,
        );

  const classeLabel = aulaDettaglio
    ? `${aulaDettaglio.classe}°${aulaDettaglio.sezione}`
    : '5°E';

  const aulaAttivita = aulaDettaglio?.attivita ?? [];
  const aulaStudenti = aulaDettaglio?.studenti ?? [];

  const allReportCards: ReportCardItem[] = aulaAttivita.flatMap((att, idx) =>
    aulaStudenti.map((sRel) => ({
      key: `${att.id}-${sRel.studente.id}`,
      attivitaIndex: idx + 1,
      attivitaId: att.id,
      attivitaTitolo: att.titolo,
      attivitaStato:
        att.pubblicata || att.stato === 'RILASCIATA' ? 'RILASCIATA' : 'BOZZA',
      studenteId: sRel.studente.id,
      studenteNomeCompleto: `${sRel.studente.nome} ${sRel.studente.cognome}`,
      studenteEmail: sRel.studente.email,
    })),
  );

  const filteredReportCards = allReportCards.filter((item) => {
    if (
      reportAttivitaFilter !== 'TUTTE' &&
      item.attivitaId !== reportAttivitaFilter
    ) {
      return false;
    }
    if (
      reportStudenteFilter !== 'TUTTI' &&
      item.studenteId !== reportStudenteFilter
    ) {
      return false;
    }
    if (
      reportPeriodoFilter === 'RILASCIATE' &&
      item.attivitaStato !== 'RILASCIATA'
    ) {
      return false;
    }
    return true;
  });

  const renderVisualizzaButton = (att: AulaAttivitaItem) => (
    <button
      type="button"
      title="Visualizza consegna"
      aria-label="Visualizza consegna"
      onClick={() => {
        setCopiedPin(false);
        setViewAttivitaModal(att);
      }}
      className="p-2 bg-blue-50 hover:bg-blue-100 text-[#1D4ED8] rounded-lg transition inline-flex items-center justify-center shrink-0"
    >
      <svg
        className="w-4 h-4"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
        />
        <circle cx="12" cy="12" r="3" />
      </svg>
    </button>
  );

  const renderModificaButton = (attivitaId: string) => (
    <Link
      href={`/docente/attivita/${attivitaId}/edit`}
      title="Modifica attività"
      aria-label="Modifica attività"
      className="p-2 bg-blue-50 hover:bg-blue-100 text-[#1D4ED8] rounded-lg transition inline-flex items-center justify-center shrink-0"
    >
      <svg
        className="w-4 h-4"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125"
        />
      </svg>
    </Link>
  );

  const renderAttivitaCard = (att: AulaAttivitaItem) => {
    const isRilasciata = att.pubblicata || att.stato === 'RILASCIATA';
    const pinCode = att.pinAttivita?.codice;

    return (
      <div
        key={att.id}
        className="bg-white rounded-2xl border border-stone-200/90 p-5 flex flex-col justify-between hover:border-stone-300 transition"
      >
        <div className="space-y-2.5">
          {/* Riga superiore: Stato + PIN a sinistra | Penna o Occhio in alto a destra */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md ${
                  isRilasciata
                    ? 'bg-green-50 text-green-700'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >
                {isRilasciata ? 'RILASCIATA' : 'BOZZA'}
              </span>
              {isRilasciata && pinCode && (
                <span className="text-[11px] font-mono font-bold bg-stone-100 text-stone-800 px-2 py-0.5 rounded-md border border-stone-200">
                  PIN: {pinCode}
                </span>
              )}
              {!aulaIdUrl && att.aula && (
                <span className="text-[11px] font-semibold text-orange-700 bg-orange-50 px-2 py-0.5 rounded-md">
                  {att.aula.classe}°{att.aula.sezione}
                </span>
              )}
            </div>

            {!isRilasciata
              ? renderModificaButton(att.id)
              : renderVisualizzaButton(att)}
          </div>

          {/* Corpo card: Titolo, descrizione e tempo limite */}
          <div className="space-y-1">
            <h3 className="text-base font-bold text-stone-900 leading-snug break-words">
              {att.titolo}
            </h3>
            <p className="text-xs text-stone-600 line-clamp-2 break-words">
              {att.descrizione ||
                att.obiettiviDidattici ||
                'Nessuna descrizione specificata.'}
            </p>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-stone-500 pt-0.5">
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
            <span>Tempo limite: {att.tempoLimite} min</span>
          </div>
        </div>

        {/* Footer uniforme: "Rilascia attività →" in arancione se in bozza */}
        <div className="mt-4 pt-3 border-t border-stone-100">
          {!isRilasciata ? (
            <button
              type="button"
              disabled={actionLoadingId === att.id}
              onClick={() => setConfirmRilascioAttivita(att)}
              className="w-full flex items-center justify-between text-xs font-bold text-[#C24E00] hover:underline disabled:opacity-50"
            >
              <span>
                {actionLoadingId === att.id
                  ? 'Rilascio in corso...'
                  : 'Rilascia attività'}
              </span>
              <span aria-hidden="true">→</span>
            </button>
          ) : (
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-green-700">Pubblicata</span>
              <span className="text-stone-500">Disponibile agli studenti</span>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Modale Conferma Rilascio Attività */}
      {confirmRilascioAttivita && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl border border-stone-200 p-6 max-w-md w-full shadow-xl space-y-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#C24E00]">
                Conferma Rilascio
              </span>
              <h3 className="text-lg font-bold text-stone-900 mt-1">
                Vuoi rilasciare questa attività?
              </h3>
              <p className="text-sm font-semibold text-stone-800 mt-2">
                &ldquo;{confirmRilascioAttivita.titolo}&rdquo;
              </p>
              <p className="text-xs text-stone-600 mt-1.5 leading-relaxed">
                Una volta rilasciata, l&apos;attività sarà visibile agli
                studenti con un codice PIN dedicato e{' '}
                <strong className="font-semibold text-stone-800">
                  non potrà più essere modificata
                </strong>
                .
              </p>
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                disabled={actionLoadingId === confirmRilascioAttivita.id}
                onClick={() => setConfirmRilascioAttivita(null)}
                className="px-4 py-2 rounded-xl border border-red-600 bg-white text-red-600 hover:bg-red-50 text-xs font-semibold transition disabled:opacity-50"
              >
                Annulla
              </button>
              <button
                type="button"
                disabled={actionLoadingId === confirmRilascioAttivita.id}
                onClick={async () => {
                  const targetId = confirmRilascioAttivita.id;
                  await handleRilascia(targetId);
                  setConfirmRilascioAttivita(null);
                }}
                className="px-4 py-2 rounded-xl bg-[#C24E00] hover:bg-orange-800 text-white text-xs font-bold transition shadow-xs disabled:opacity-50"
              >
                {actionLoadingId === confirmRilascioAttivita.id
                  ? 'Rilascio in corso...'
                  : 'Conferma rilascio'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modale PIN dopo rilascio */}
      {successModalData?.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl space-y-4">
            <h3 className="text-lg font-bold text-green-800">
              Attività Rilasciata!
            </h3>
            <p className="text-sm text-stone-600">
              Codice PIN di sblocco generato per gli studenti:
            </p>
            <div className="flex items-center justify-between bg-stone-50 border border-stone-200 rounded-xl p-3">
              <span className="text-2xl font-mono font-black tracking-widest text-stone-900">
                {successModalData.pin}
              </span>
              <button
                type="button"
                onClick={() => {
                  if (successModalData.pin) {
                    navigator.clipboard.writeText(successModalData.pin);
                    alert('PIN copiato negli appunti!');
                  }
                }}
                className="px-3 py-1.5 bg-[#C24E00] text-white text-xs font-semibold rounded-lg hover:bg-orange-800 transition"
              >
                Copia codice
              </button>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setSuccessModalData(null)}
                className="w-full py-2.5 px-4 bg-stone-900 text-white rounded-xl font-bold hover:bg-stone-800 transition text-sm shadow-xs"
              >
                Chiudi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modale Visualizza Consegna (Sola Lettura) */}
      {viewAttivitaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl border border-stone-200 p-6 max-w-lg w-full shadow-xl space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-green-50 text-green-700">
                  RILASCIATA
                </span>
                <span className="text-xs text-stone-500">
                  Tempo limite: {viewAttivitaModal.tempoLimite} min
                </span>
              </div>
              <span className="text-[11px] font-medium text-stone-400">
                Sola lettura
              </span>
            </div>

            <div>
              <h3 className="text-xl font-bold text-stone-900">
                {viewAttivitaModal.titolo}
              </h3>
            </div>

            {viewAttivitaModal.pinAttivita?.codice && (
              <div className="flex items-center justify-between bg-stone-50 border border-stone-200 rounded-xl px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-stone-500">
                    PIN di sblocco:
                  </span>
                  <span className="text-base font-mono font-black tracking-widest text-stone-900">
                    {viewAttivitaModal.pinAttivita.codice}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (viewAttivitaModal.pinAttivita?.codice) {
                      navigator.clipboard.writeText(
                        viewAttivitaModal.pinAttivita.codice,
                      );
                      setCopiedPin(true);
                    }
                  }}
                  className="px-3 py-1 bg-[#C24E00] text-white text-xs font-semibold rounded-lg hover:bg-orange-800 transition"
                >
                  {copiedPin ? 'Copiato!' : 'Copia PIN'}
                </button>
              </div>
            )}

            <div className="space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Consegna / Descrizione
              </span>
              <div className="bg-[#FDF8F2] border border-stone-200/80 rounded-xl p-4 text-sm text-stone-700 leading-relaxed whitespace-pre-line">
                {viewAttivitaModal.descrizione ||
                  'Nessuna consegna specificata.'}
              </div>
            </div>

            {viewAttivitaModal.obiettiviDidattici && (
              <div className="space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
                  Obiettivi Didattici
                </span>
                <div className="bg-stone-50 border border-stone-200/80 rounded-xl p-3.5 text-xs text-stone-700 leading-relaxed whitespace-pre-line">
                  {viewAttivitaModal.obiettiviDidattici}
                </div>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setViewAttivitaModal(null)}
                className="px-4 py-2 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-stone-800 transition"
              >
                Chiudi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modale Anteprima Report */}
      {selectedReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl border border-stone-200 p-6 max-w-lg w-full shadow-xl space-y-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#C24E00]">
                Riepilogo Analitico · Classe {classeLabel}
              </span>
              <h3 className="text-xl font-bold text-stone-900 mt-1">
                {selectedReportModal.titolo}
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                {selectedReportModal.sottotitolo}
              </p>
            </div>
            <div className="bg-[#FDF8F2] border border-stone-200/80 rounded-xl p-4 text-sm text-stone-700 leading-relaxed">
              {selectedReportModal.dettagli}
            </div>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setSelectedReportModal(null)}
                className="px-4 py-2 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-stone-800 transition"
              >
                Chiudi
              </button>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {!aulaIdUrl ? (
        /* VISTA HOME DOCENTE (Solo attività del giorno) */
        <>
          <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#C24E00]">
                FILO · AREA DOCENTE
              </span>
              <h1 className="text-2xl font-bold text-stone-900 mt-1">
                Dashboard Docente
              </h1>
              <p className="text-sm text-stone-600 mt-0.5">
                Gestisci le tue classi virtuali, crea e rilascia nuove attività
                didattiche.
              </p>
            </div>
            <Link
              href="/docente/attivita/nuova"
              className="px-4 py-2.5 bg-[#C24E00] text-white text-sm font-bold rounded-xl hover:bg-orange-800 transition shadow-xs flex items-center gap-2"
            >
              <span>+ Nuova Attività</span>
            </Link>
          </div>

          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-stone-200 px-6 py-4 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <h2 className="text-base font-bold text-stone-900">
                Attività di Oggi ({filteredAttivita.length})
              </h2>
              <div className="flex items-center gap-2">
                <label className="text-xs font-medium text-stone-600">
                  Filtra aula:
                </label>
                <select
                  className="border border-stone-300 rounded-lg px-3 py-1.5 text-xs bg-white text-stone-800 focus:outline-none focus:border-[#C24E00]"
                  value={selectedAulaFilter}
                  onChange={(e) => setSelectedAulaFilter(e.target.value)}
                >
                  <option value="TUTTE">Tutte le Aule</option>
                  {auleList.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.classe}°{a.sezione}{' '}
                      {a.istituto?.nome ? `(${a.istituto.nome})` : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {loadingData ? (
              <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center text-sm text-stone-500">
                Caricamento attività in corso...
              </div>
            ) : filteredAttivita.length === 0 ? (
              <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center">
                <p className="text-sm font-medium text-stone-600">
                  Nessuna attività di oggi trovata per i filtri selezionati.
                </p>
                <Link
                  href="/docente/attivita/nuova"
                  className="inline-block mt-3 text-xs font-bold text-[#C24E00] hover:underline"
                >
                  + Crea una nuova attività
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {filteredAttivita.map((att) => renderAttivitaCard(att))}
              </div>
            )}
          </div>
        </>
      ) : (
        /* VISTA CLASSE VIRTUALE DOCENTE (2 Tab uniformi a card: Attività e Report) */
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold text-[#C24E00]">
                Classe virtuale {classeLabel}
              </h1>
              <p className="text-sm text-stone-600 mt-1">
                Report, progressi e attività degli studenti.
              </p>
            </div>
            <Link
              href={`/docente/attivita/nuova?aulaId=${aulaIdUrl}`}
              className="px-4 py-2.5 bg-[#C24E00] text-white text-sm font-bold rounded-xl hover:bg-orange-800 transition shadow-xs flex items-center gap-2"
            >
              <span>+ Nuova Attività</span>
            </Link>
          </div>

          {/* Barra 2 Tab: Attività | Report */}
          <div className="flex border-b border-stone-200 gap-8">
            <button
              type="button"
              onClick={() => setActiveTab('attivita')}
              className={`pb-3 text-sm font-semibold border-b-2 transition ${
                activeTab === 'attivita'
                  ? 'border-[#C24E00] text-[#C24E00]'
                  : 'border-transparent text-stone-600 hover:text-stone-900'
              }`}
            >
              Attività
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('report')}
              className={`pb-3 text-sm font-semibold border-b-2 transition ${
                activeTab === 'report'
                  ? 'border-[#C24E00] text-[#C24E00]'
                  : 'border-transparent text-stone-600 hover:text-stone-900'
              }`}
            >
              Report
            </button>
          </div>

          {activeTab === 'attivita' ? (
            /* TAB 1: ATTIVITÀ DELLA CLASSE (Griglia Card Uniforme) */
            <div className="space-y-4">
              {aulaAttivita.length === 0 ? (
                <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center text-sm text-stone-500">
                  Nessuna attività associata a questa classe.
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {aulaAttivita.map((att) => renderAttivitaCard(att))}
                  </div>
                  <p className="text-xs text-stone-500">
                    {aulaAttivita.length}{' '}
                    {aulaAttivita.length === 1
                      ? 'attività mostrata'
                      : 'attività mostrate'}
                  </p>
                </>
              )}
            </div>
          ) : (
            /* TAB 2: REPORT CLASSE */
            <div className="space-y-5">
              {/* Banner Report Quadrimestre */}
              <div className="bg-[#FCECE3] border border-[#E9C4B0] rounded-2xl p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 text-[#C24E00]">
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-stone-900">
                      Report Quadrimestre
                    </h2>
                    <p className="text-xs text-stone-600 mt-0.5">
                      Classe {classeLabel} · {aulaStudenti.length}{' '}
                      {aulaStudenti.length === 1 ? 'studente' : 'studenti'} ·{' '}
                      {aulaAttivita.length}{' '}
                      {aulaAttivita.length === 1
                        ? 'attività analizzata'
                        : 'attività analizzate'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedReportModal({
                      titolo: `Report Quadrimestre — Classe ${classeLabel}`,
                      sottotitolo: `${aulaDettaglio?.istituto?.nome || 'Istituto'} · ${aulaStudenti.length} studenti`,
                      dettagli: `Panoramica aggregata su ${aulaAttivita.length} attività didattiche della classe ${classeLabel}. I dati analitici completi sull'uso intenzionale dell'IA verranno aggiornati al completamento delle sessioni degli studenti.`,
                    })
                  }
                  className="px-5 py-2.5 bg-[#C24E00] hover:bg-orange-800 text-white text-xs font-bold rounded-xl transition shadow-xs"
                >
                  Apri report
                </button>
              </div>

              {/* Barra Filtri */}
              <div className="bg-white rounded-2xl border border-stone-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs font-bold text-stone-800">
                    Filtri
                  </span>

                  <select
                    value={reportAttivitaFilter}
                    onChange={(e) => setReportAttivitaFilter(e.target.value)}
                    className="border border-stone-200 rounded-xl px-3.5 py-2 text-xs text-stone-700 bg-white focus:outline-none focus:border-[#C24E00]"
                  >
                    <option value="TUTTE">Attività: Tutte</option>
                    {aulaAttivita.map((att, idx) => (
                      <option key={att.id} value={att.id}>
                        Attività {idx + 1}: {att.titolo}
                      </option>
                    ))}
                  </select>

                  <select
                    value={reportStudenteFilter}
                    onChange={(e) => setReportStudenteFilter(e.target.value)}
                    className="border border-stone-200 rounded-xl px-3.5 py-2 text-xs text-stone-700 bg-white focus:outline-none focus:border-[#C24E00]"
                  >
                    <option value="TUTTI">Studente: Tutti</option>
                    {aulaStudenti.map((sRel) => (
                      <option key={sRel.studente.id} value={sRel.studente.id}>
                        {sRel.studente.nome} {sRel.studente.cognome}
                      </option>
                    ))}
                  </select>

                  <select
                    value={reportPeriodoFilter}
                    onChange={(e) => setReportPeriodoFilter(e.target.value)}
                    className="border border-stone-200 rounded-xl px-3.5 py-2 text-xs text-stone-700 bg-white focus:outline-none focus:border-[#C24E00]"
                  >
                    <option value="TUTTI">
                      Periodo: Quadrimestre corrente
                    </option>
                    <option value="RILASCIATE">
                      Periodo: Solo attività rilasciate
                    </option>
                  </select>
                </div>

                <span className="text-xs text-stone-500">
                  {filteredReportCards.length} report
                </span>
              </div>

              {/* Griglia Card Report Studenti */}
              {filteredReportCards.length === 0 ? (
                <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center text-sm text-stone-500">
                  Nessun report disponibile per i filtri selezionati.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {filteredReportCards.map((rep) => (
                    <div
                      key={rep.key}
                      className="bg-white rounded-2xl border border-stone-200/90 p-5 flex flex-col justify-between hover:border-stone-300 transition"
                    >
                      <div className="space-y-1">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                          ATTIVITÀ {rep.attivitaIndex}
                        </span>
                        <h3 className="text-base font-bold text-stone-900">
                          Report · {rep.studenteNomeCompleto}
                        </h3>
                        <p className="text-xs text-stone-500">
                          Studente · Classe {classeLabel}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-stone-100">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedReportModal({
                              titolo: `Report · ${rep.studenteNomeCompleto}`,
                              sottotitolo: `Attività ${rep.attivitaIndex}: ${rep.attivitaTitolo} (${rep.attivitaStato})`,
                              dettagli: `Report individuale per ${rep.studenteNomeCompleto} (${rep.studenteEmail}) nella classe ${classeLabel}. Stato attività: ${rep.attivitaStato}.`,
                            })
                          }
                          className="w-full flex items-center justify-between text-xs font-bold text-[#1D4ED8] hover:underline"
                        >
                          <span>Visualizza report</span>
                          <span aria-hidden="true">→</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <p className="text-xs text-stone-500">
                {filteredReportCards.length} report mostrati · Ordine: attività
                più recente
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function DocenteDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="h-screen flex items-center justify-center bg-[#FDF8F2] text-stone-600 font-medium text-sm">
          Caricamento dashboard in corso...
        </div>
      }
    >
      <DocenteDashboardContent />
    </Suspense>
  );
}
