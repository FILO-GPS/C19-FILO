'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import WizardConfigurazioneAttivita, {
  type AttivitaFormData,
} from '../../../../../components/docente/WizardConfigurazioneAttivita';

interface AttivitaResponseData {
  id: string;
  titolo: string;
  descrizione?: string;
  obiettiviDidattici: string;
  tempoLimite: number;
  aulaId: string;
  quesiti: Array<{
    id: string;
    tipologia: 'RISPOSTA_APERTA' | 'RISPOSTA_MULTIPLA';
    traccia: string;
    opzioni?: string[];
    indiceRispostaCorretta?: number;
  }>;
  policy?: Array<{ policyId: string }>;
  stato: string;
  pinAttivita?: { codice: string };
  aula?: { classe: number; sezione: string };
}

export default function EditAttivitaPage() {
  const params = useParams();
  const id = params?.id as string;

  const [docenteId] = useState<string>('00000000-0000-4000-8000-000000000003');
  const [attivitaData, setAttivitaData] = useState<AttivitaResponseData | null>(
    null,
  );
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
          obiettiviDidattici: data.obiettiviDidattici,
          tempoLimite: data.tempoLimite,
          aulaId: data.aulaId,
          quesiti: data.quesiti || [],
          policyIds: data.policy?.map((p) => p.policyId) || [],
          stato: data.stato,
          pinAttivita: data.pinAttivita,
          aula: data.aula,
        } as unknown as AttivitaResponseData);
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
    const res = await fetch(`${baseUrl}/attivita/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, docenteId }),
    });
    if (!res.ok) {
      const errJson = await res.json();
      throw new Error(
        errJson.error || 'Errore durante l’aggiornamento dell’attività.',
      );
    }
    const updated = await res.json();
    return updated.id as string;
  };

  const handleRilascia = async (
    attivitaId: string,
  ): Promise<{ pinAttivita?: { codice: string } }> => {
    const baseUrl =
      process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001/api';
    const res = await fetch(`${baseUrl}/attivita/${attivitaId}/rilascia`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ docenteId }),
    });
    if (!res.ok) {
      const errJson = await res.json();
      throw new Error(
        errJson.error || 'Errore durante il rilascio dell’attività.',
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
    <div className="min-h-screen bg-gray-100 py-10 px-4">
      <div className="max-w-4xl mx-auto mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Modifica / Rilascio Attività Didattica (UC_GDE_1)
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          Stato attuale: {attivitaData.stato}
        </p>
      </div>
      <WizardConfigurazioneAttivita
        docenteId={docenteId}
        auleDisponibili={[
          {
            id: attivitaData.aulaId,
            classe: attivitaData.aula?.classe ?? 5,
            sezione: attivitaData.aula?.sezione ?? 'E',
            istituto: { nome: 'Liceo Galileo Galilei' },
          },
        ]}
        initialData={attivitaData}
        onSaveBozza={handleSaveBozza}
        onRilascia={handleRilascia}
      />
    </div>
  );
}
