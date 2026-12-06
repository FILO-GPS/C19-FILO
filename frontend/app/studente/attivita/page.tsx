'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  fetchListaAttivita,
  type RiepilogoAttivitaStudenteDTO,
} from '../../../lib/api/svolgimento';
import { syncElaboratoSession } from '../../../lib/extension/session-bridge';
import { AttivitaCard } from '../../../components/AttivitaCard';
import { PinModal } from '../../../components/PinModal';

export default function AttivitaStudentePage(): React.JSX.Element {
  const router = useRouter();

  const [attivitaList, setAttivitaList] = useState<
    RiepilogoAttivitaStudenteDTO[]
  >([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [isPinModalOpen, setIsPinModalOpen] = useState<boolean>(false);
  const [selezionataAttivita, setSelezionataAttivita] =
    useState<RiepilogoAttivitaStudenteDTO | null>(null);

  const caricaAttivita = useCallback(async (): Promise<void> => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = (await fetchListaAttivita()) as unknown as
        | RiepilogoAttivitaStudenteDTO[]
        | { attivita?: RiepilogoAttivitaStudenteDTO[] };
      const list = Array.isArray(data) ? data : (data?.attivita ?? []);
      setAttivitaList(list);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Errore durante il caricamento delle attività didattiche.';
      setErrorMsg(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    fetchListaAttivita()
      .then((data: unknown) => {
        if (active) {
          const raw = data as
            | RiepilogoAttivitaStudenteDTO[]
            | { attivita?: RiepilogoAttivitaStudenteDTO[] };
          const list = Array.isArray(raw) ? raw : (raw?.attivita ?? []);
          setAttivitaList(list);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          const message =
            err instanceof Error
              ? err.message
              : 'Errore durante il caricamento delle attività didattiche.';
          setErrorMsg(message);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const handleApriPin = (attivita: RiepilogoAttivitaStudenteDTO): void => {
    setSelezionataAttivita(attivita);
    setIsPinModalOpen(true);
  };

  const handleChiudiPin = (): void => {
    setIsPinModalOpen(false);
    setSelezionataAttivita(null);
  };

  const handleSuccessoPin = (elaboratoId: string): void => {
    setIsPinModalOpen(false);
    setSelezionataAttivita(null);
    router.push(`/studente/elaborati/${elaboratoId}`);
  };

  const handleRiprendi = (elaboratoId: string): void => {
    syncElaboratoSession({
      elaboratoId,
      stato: 'IN_COMPILAZIONE',
    });
    router.push(`/studente/elaborati/${elaboratoId}`);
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

        <main className="flex-1 px-8 py-8 md:px-12 max-w-7xl mx-auto">
          <nav className="mb-6 flex items-center gap-2 text-sm font-medium text-stone-500">
            <Link href="/studente" className="hover:text-stone-800 transition">
              Classe 5ªE
            </Link>
            <span>/</span>
            <span className="text-stone-900 font-semibold">
              Attività Aula Virtuale
            </span>
          </nav>

          <div className="mb-8">
            <h1 className="text-3xl font-extrabold text-stone-900 tracking-tight">
              Attività d&apos;Aula Virtuale
            </h1>
            <p className="mt-1 text-sm text-stone-600">
              Seleziona un&apos;attività e inserisci il PIN fornito dal docente
              per iniziare o riprendere lo svolgimento.
            </p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-52 animate-pulse rounded-2xl border border-stone-200/80 bg-white/70 p-6"
                />
              ))}
            </div>
          ) : errorMsg ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-900">
              <p className="font-semibold">Impossibile caricare le attività</p>
              <p className="mt-1 text-sm text-red-700">{errorMsg}</p>
              <button
                type="button"
                onClick={() => {
                  void caricaAttivita();
                }}
                className="mt-4 rounded-xl bg-red-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-800"
              >
                Riprova
              </button>
            </div>
          ) : attivitaList.length === 0 ? (
            <div className="rounded-2xl border border-stone-200/80 bg-white p-10 text-center">
              <p className="text-base font-semibold text-stone-800">
                Nessuna attività disponibile al momento
              </p>
              <p className="mt-1 text-sm text-stone-500">
                Quando il docente rilascerà una nuova attività, la troverai qui.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {attivitaList.map((attivita) => (
                <AttivitaCard
                  key={attivita.attivitaId}
                  attivita={attivita}
                  onApriPin={handleApriPin}
                  onRiprendi={handleRiprendi}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      <PinModal
        isOpen={isPinModalOpen}
        attivita={selezionataAttivita}
        onClose={handleChiudiPin}
        onSuccesso={handleSuccessoPin}
      />
    </div>
  );
}
