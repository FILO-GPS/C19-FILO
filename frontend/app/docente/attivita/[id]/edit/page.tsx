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
    <>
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
    </>
  );
}
