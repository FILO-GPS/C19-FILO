'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import WizardConfigurazioneAttivita, {
  type AttivitaFormData,
  type QuesitoWizard,
} from '../../../../../components/docente/WizardConfigurazioneAttivita';

interface AttivitaResponseData {
  id: string;
  titolo: string;
  descrizione?: string;
  obiettivi?: string;
  obiettiviDidattici?: string;
  tempoLimite: number;
  aulaVirtualeId?: string;
  aulaId?: string;
  quesiti: Array<{
    id: string;
    tipo?: 'APERTA' | 'MULTIPLA';
    tipologia?: 'RISPOSTA_APERTA' | 'RISPOSTA_MULTIPLA';
    traccia: string;
    opzioni?: string[];
    indiceRispostaCorretta?: number;
    ordine?: number;
  }>;
  policyCodici?: string[];
  policy?: Array<{ policyId: string }>;
  pubblicata?: boolean;
  stato: string;
  pinSblocco?: string;
  pinAttivita?: { codice: string };
  aula?: { id?: string; classe: number; sezione: string };
}

export default function EditAttivitaPage() {
  const params = useParams();
  const id = params?.id as string;

  const [docenteId] = useState<string>('00000000-0000-4000-8000-000000000003');
  const [attivitaData, setAttivitaData] = useState<
    | (AttivitaFormData & {
        id?: string;
        pubblicata?: boolean;
        stato?: string;
        pinSblocco?: string;
        pinAttivita?: { codice: string };
        aula?: { id?: string; classe: number; sezione: string };
      })
    | null
  >(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadAttivita() {
      try {
        const baseUrl =
          process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001/api';
        const res = await fetch(`${baseUrl}/attivita/${id}`);
        if (!res.ok) {
          throw new Error('Attività non trovata.');
        }
        const data = (await res.json()) as AttivitaResponseData;
        setAttivitaData({
          id: data.id,
          titolo: data.titolo,
          descrizione: data.descrizione || '',
          obiettivi: data.obiettivi || data.obiettiviDidattici || '',
          tempoLimite: data.tempoLimite,
          aulaVirtualeId:
            data.aulaVirtualeId || data.aulaId || data.aula?.id || '',
          quesiti: (data.quesiti || []).map((q, i) => ({
            id: q.id,
            tipo: (q.tipo ||
              (q.tipologia === 'RISPOSTA_MULTIPLA' ? 'MULTIPLA' : 'APERTA')) as
              'APERTA' | 'MULTIPLA',
            traccia: q.traccia,
            opzioni: q.opzioni,
            indiceRispostaCorretta: q.indiceRispostaCorretta,
            ordine: q.ordine ?? i + 1,
          })) as QuesitoWizard[],
          policyCodici:
            data.policyCodici || data.policy?.map((p) => p.policyId) || [],
          pubblicata: data.pubblicata || data.stato === 'RILASCIATA',
          stato: data.stato,
          pinSblocco: data.pinSblocco || data.pinAttivita?.codice,
          aula: data.aula,
        });
      } catch (err: unknown) {
        setError(
          err instanceof Error ? err.message : 'Errore caricamento attività.',
        );
      } finally {
        setLoading(false);
      }
    }
    if (id) {
      loadAttivita();
    }
  }, [id]);

  const handleSaveBozza = async (data: AttivitaFormData): Promise<string> => {
    const baseUrl =
      process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001/api';
    const token =
      typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    const res = await fetch(`${baseUrl}/gde/attivita/${id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ ...data, docenteId }),
    });
    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(
        errJson.message ||
          errJson.error ||
          'Errore durante l’aggiornamento dell’attività.',
      );
    }
    const updated = await res.json();
    return updated.id as string;
  };

  const handleRilascia = async (
    attivitaId: string,
  ): Promise<{ id: string; pubblicata: boolean; pinSblocco: string }> => {
    const baseUrl =
      process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001/api';
    const token =
      typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    const res = await fetch(`${baseUrl}/gde/attivita/${attivitaId}/rilascia`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ docenteId }),
    });
    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(
        errJson.message ||
          errJson.error ||
          'Errore durante il rilascio dell’attività.',
      );
    }
    return await res.json();
  };

  if (loading) {
    return <div className="p-10 text-center">Caricamento attività...</div>;
  }

  if (error || !attivitaData) {
    return (
      <div className="p-10 text-center text-red-600">
        {error || 'Attività non trovata.'}
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-[#FDF8F2] font-sans">
      <header className="shrink-0 bg-white border-b border-orange-100 px-6 py-4 flex justify-between items-center shadow-xs">
        <div className="flex items-center space-x-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/filo-logo.png"
            alt="Filo"
            className="h-9 w-auto object-contain"
          />
        </div>
        <div className="text-right">
          <div className="text-sm font-bold text-gray-900">
            Docente · Classe 5°E
          </div>
          <div className="text-xs text-gray-500">I.C. Giovanni Pascoli</div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-24 shrink-0 h-full bg-white border-r border-[#E5DDD3] flex flex-col justify-between items-center py-4 hidden md:flex">
          <div>
            <span className="px-2.5 py-1 rounded-full bg-[#FCECE3] text-[#C24E00] text-[10px] font-bold tracking-wider uppercase">
              DOCENTE
            </span>
          </div>

          <nav className="flex flex-col items-center space-y-4 w-full px-2">
            <a
              href="/docente/dashboard"
              className="w-16 py-2.5 rounded-2xl flex flex-col items-center justify-center gap-1 text-gray-500 hover:text-[#C24E00] hover:bg-[#FCECE3]/70 transition-colors text-xs font-medium"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                />
              </svg>
              <span>Home</span>
            </a>

            <div className="w-16 py-2.5 rounded-2xl bg-[#FCECE3] text-[#C24E00] flex flex-col items-center justify-center gap-1 font-semibold text-xs shadow-xs">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 14l9-5-9-5-9 5 9 5z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"
                />
              </svg>
              <span>5°E</span>
            </div>
          </nav>

          <div className="w-full px-2 flex flex-col items-center">
            <a
              href="/docente/profilo"
              className="w-16 h-16 rounded-full flex flex-col items-center justify-center gap-1 text-gray-500 hover:text-[#C24E00] hover:bg-[#FCECE3]/70 transition-colors text-xs font-medium"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
              <span>Profilo</span>
            </a>
          </div>
        </aside>

        <main className="flex-1 overflow-y-auto p-8">
          <div className="max-w-4xl mx-auto mb-6">
            <div className="text-xs font-medium text-amber-800 mb-1">
              Dashboard docente · Attività
            </div>
            <h1 className="text-2xl font-black text-gray-900">
              Classe virtuale 5°E
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              Stato attuale: {attivitaData.stato}
            </p>
          </div>
          <WizardConfigurazioneAttivita
            docenteId={docenteId}
            auleDisponibili={[
              {
                id: attivitaData.aulaVirtualeId || attivitaData.aula?.id || '',
                classe: attivitaData.aula?.classe ?? 5,
                sezione: attivitaData.aula?.sezione ?? 'E',
                istituto: { nome: 'Liceo Galileo Galilei' },
              },
            ]}
            initialData={attivitaData}
            onSaveBozza={handleSaveBozza}
            onRilascia={handleRilascia}
          />
        </main>
      </div>
    </div>
  );
}
