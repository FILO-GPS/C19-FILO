'use client';

import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { FormValutazioneElaborato } from '../../../../../../components/gde/FormValutazioneElaborato';
import { DettaglioElaboratoView } from '../../../../../../components/gde/DettaglioElaboratoView';
import {
  fetchDettaglioElaborato,
  type DettaglioElaboratoCompletoDTO,
} from '../../../../../../lib/api/valutazione';

interface ElaboratoListItem {
  id: string;
  stato: string;
  consegnatoAt?: string | null;
  updatedAt?: string;
  studente: {
    id: string;
    nome: string;
    cognome: string;
    email: string;
  };
  valutazione?: {
    votoFinale?: number | null;
    stato?: string;
  } | null;
  reportAI?: {
    id: string;
    visualizzatoDalDocente: boolean;
    percentualeAI: number;
  } | null;
}

const RAW_API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
const API_BASE_URL = RAW_API_URL.replace(/\/api\/?$/, '');

export default function DocenteAttivitaElaboratiPage() {
  const params = useParams<{ attivitaId: string }>();
  const searchParams = useSearchParams();
  const attivitaId = params?.attivitaId ?? '';
  const initialElaboratoId = searchParams.get('elaboratoId');
  const initialStudenteId = searchParams.get('studenteId');

  const [elaborati, setElaborati] = useState<ElaboratoListItem[]>([]);
  const [selectedElaboratoId, setSelectedElaboratoId] = useState<string | null>(
    initialElaboratoId,
  );
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [dettaglioElaborato, setDettaglioElaborato] =
    useState<DettaglioElaboratoCompletoDTO | null>(null);
  const [loadingDettaglio, setLoadingDettaglio] = useState<boolean>(false);
  const [dettaglioError, setDettaglioError] = useState<string | null>(null);

  useEffect(() => {
    if (!attivitaId) return;
    let isMounted = true;

    async function loadElaborati() {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem('token');
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
        };
        if (token) headers['Authorization'] = `Bearer ${token}`;

        const res = await fetch(
          `${API_BASE_URL}/api/gde/attivita/${attivitaId}/elaborati`,
          {
            method: 'GET',
            headers,
            credentials: 'include',
          },
        );

        const data = await res.json();
        if (!res.ok) {
          throw new Error(
            data.message || data.error || 'Errore caricamento elaborati.',
          );
        }

        if (isMounted) {
          const list: ElaboratoListItem[] = Array.isArray(data.elaborati)
            ? data.elaborati
            : [];
          setElaborati(list);

          const matchByStudente = initialStudenteId
            ? list.find((e) => e.studente.id === initialStudenteId)
            : undefined;

          if (initialElaboratoId) {
            setSelectedElaboratoId(initialElaboratoId);
          } else if (matchByStudente) {
            setSelectedElaboratoId(matchByStudente.id);
          } else if (list.length > 0) {
            setSelectedElaboratoId(list[0].id);
          }
        }
      } catch (err: unknown) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : 'Errore nel recupero degli elaborati.',
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadElaborati();
    return () => {
      isMounted = false;
    };
  }, [attivitaId, initialElaboratoId, initialStudenteId]);

  useEffect(() => {
    if (!selectedElaboratoId) return;

    let isMounted = true;
    const currentId = selectedElaboratoId;

    async function loadDettaglio() {
      setLoadingDettaglio(true);
      setDettaglioError(null);
      try {
        const data = await fetchDettaglioElaborato(currentId);
        if (isMounted) {
          setDettaglioElaborato(data);
        }
      } catch (err: unknown) {
        if (isMounted) {
          setDettaglioElaborato(null);
          setDettaglioError(
            err instanceof Error
              ? err.message
              : "Errore nel recupero dei dettagli dell'elaborato.",
          );
        }
      } finally {
        if (isMounted) setLoadingDettaglio(false);
      }
    }

    loadDettaglio();
    return () => {
      isMounted = false;
    };
  }, [selectedElaboratoId]);

  return (
    <main className="min-h-screen bg-[#FDF8F2] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="bg-white p-6 rounded-2xl shadow-xs border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C24E00]">
              FILO · Elaborati, Report AI e Valutazione
            </p>
            <h1 className="mt-1 text-2xl font-bold text-stone-900">
              Consegne e Report Studenti
            </h1>
            <p className="mt-1 text-xs text-stone-500">
              Attività ID:{' '}
              <span className="font-mono font-semibold text-stone-700">
                {attivitaId}
              </span>
            </p>
          </div>
          <Link
            href="/docente/dashboard"
            className="px-4 py-2 rounded-xl border border-stone-300 bg-white text-xs font-semibold text-stone-700 hover:bg-stone-50 transition self-start sm:self-auto"
          >
            ← Torna alla Dashboard
          </Link>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm">
            {error}
          </div>
        )}

        <div className="bg-white p-6 rounded-2xl shadow-xs border border-stone-200 space-y-4">
          <h2 className="text-base font-bold text-stone-900">
            Elaborati degli studenti ({elaborati.length})
          </h2>

          {loading ? (
            <p className="text-sm text-stone-500">
              Caricamento elaborati in corso...
            </p>
          ) : elaborati.length === 0 ? (
            <p className="text-sm text-stone-600">
              Nessuno studente ha ancora avviato o consegnato questa attività.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {elaborati.map((elab) => {
                const isSelected = elab.id === selectedElaboratoId;
                return (
                  <button
                    key={elab.id}
                    type="button"
                    onClick={() => setSelectedElaboratoId(elab.id)}
                    className={`text-left p-4 rounded-xl border transition ${
                      isSelected
                        ? 'border-[#C24E00] bg-orange-50/40 ring-1 ring-[#C24E00]'
                        : 'border-stone-200 hover:border-stone-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm text-stone-900">
                        {elab.studente.nome} {elab.studente.cognome}
                      </span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-stone-100 text-stone-700">
                        {elab.stato}
                      </span>
                    </div>
                    <p className="text-xs text-stone-500 mt-0.5">
                      {elab.studente.email}
                    </p>
                    <div className="flex items-center gap-3 mt-2 text-xs">
                      {elab.reportAI && (
                        <span className="text-blue-700 font-medium">
                          AI: {elab.reportAI.percentualeAI}%
                        </span>
                      )}
                      {elab.valutazione?.votoFinale != null && (
                        <span className="text-green-700 font-semibold">
                          Voto: {elab.valutazione.votoFinale}/10
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {selectedElaboratoId && (
          <>
            {dettaglioError ? (
              <div
                role="alert"
                className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm flex items-center justify-between gap-4"
              >
                <span>{dettaglioError}</span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedElaboratoId(null);
                    setDettaglioElaborato(null);
                    setDettaglioError(null);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-white border border-red-300 text-xs font-semibold text-red-700 hover:bg-red-100 transition shrink-0"
                >
                  Chiudi selezione
                </button>
              </div>
            ) : loadingDettaglio ? (
              <div className="bg-white p-6 rounded-2xl shadow-xs border border-stone-200 text-sm text-stone-500">
                Caricamento elaborato dello studente in corso...
              </div>
            ) : dettaglioElaborato ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                <DettaglioElaboratoView dettaglio={dettaglioElaborato} />
                <FormValutazioneElaborato
                  key={selectedElaboratoId}
                  elaboratoId={selectedElaboratoId}
                  onSuccess={(res) => {
                    setDettaglioElaborato((prev) =>
                      prev ? { ...prev, stato: res.statoElaborato } : prev,
                    );
                    setElaborati((prev) =>
                      prev.map((item) =>
                        item.id === selectedElaboratoId
                          ? {
                              ...item,
                              stato: res.statoElaborato,
                              valutazione: {
                                votoFinale: res.votoFinale,
                                stato: res.statoElaborato,
                              },
                            }
                          : item,
                      ),
                    );
                  }}
                />
              </div>
            ) : null}
          </>
        )}
      </div>
    </main>
  );
}
